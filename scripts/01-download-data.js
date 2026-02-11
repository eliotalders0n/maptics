
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import unzipper from 'unzipper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * ZambiaLens 3D — Data Acquisition Script
 *
 * Downloads authoritative geospatial datasets for Zambia from open sources:
 * - OCHA/ZamStats: Administrative boundaries (national + provincial)
 * - HOT/OSM: Road network
 * - Natural Earth: Rivers and lakes
 *
 * All datasets are WGS84 compatible and will be normalized to EPSG:4326.
 */

const dataSources = [
  {
    name: 'zambia-boundaries',
    url: 'https://geodata.ucdavis.edu/gadm/gadm4.1/shp/gadm41_ZMB_shp.zip',
    type: 'vector',
    description: 'Administrative boundaries (ADM0=national, ADM1=provincial, ADM2=district)',
    source: 'GADM v4.1',
  },
  {
    name: 'zambia-roads',
    url: 'https://download.geofabrik.de/africa/zambia-latest-free.shp.zip',
    type: 'vector',
    description: 'Road network extracted from OpenStreetMap',
    source: 'GeoFabrik / OpenStreetMap',
  },
  {
    name: 'ne-rivers',
    url: 'https://naciscdn.org/naturalearth/10m/physical/ne_10m_rivers_lake_centerlines.zip',
    type: 'vector',
    description: 'River and lake centerlines (1:10m scale)',
    source: 'Natural Earth CDN',
  },
  {
    name: 'ne-lakes',
    url: 'https://naciscdn.org/naturalearth/10m/physical/ne_10m_lakes.zip',
    type: 'vector',
    description: 'Lake polygons (1:10m scale)',
    source: 'Natural Earth CDN',
  },
];

const rawDataPath = path.join(__dirname, '../data/raw');

async function downloadAndUnzip(source) {
  const downloadPath = path.join(rawDataPath, `${source.name}.zip`);
  const extractPath = path.join(rawDataPath, source.name);

  if (fs.existsSync(extractPath)) {
    console.log(`✓ [${source.name}] Data already exists. Skipping.`);
    return { name: source.name, status: 'cached' };
  }

  console.log(`↓ [${source.name}] Downloading from ${source.source}...`);
  console.log(`  URL: ${source.url}`);

  try {
    const response = await axios({
      method: 'get',
      url: source.url,
      responseType: 'stream',
      timeout: 300000, // 5 minute timeout for large files
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/zip,application/octet-stream,*/*',
      },
      maxRedirects: 5,
    });

    const totalSize = parseInt(response.headers['content-length'], 10);
    let downloadedSize = 0;

    const writer = fs.createWriteStream(downloadPath);

    response.data.on('data', (chunk) => {
      downloadedSize += chunk.length;
      if (totalSize) {
        const percent = ((downloadedSize / totalSize) * 100).toFixed(1);
        process.stdout.write(`\r  Progress: ${percent}%`);
      }
    });

    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    console.log('\n✓ Download complete. Extracting...');

    await fs.createReadStream(downloadPath)
      .pipe(unzipper.Extract({ path: extractPath }))
      .promise();

    fs.unlinkSync(downloadPath);

    // Validate extraction
    const files = fs.readdirSync(extractPath, { recursive: true });
    const shpFiles = files.filter(f => f.endsWith('.shp'));

    console.log(`✓ [${source.name}] Extraction complete.`);
    console.log(`  Found ${shpFiles.length} shapefile(s): ${shpFiles.join(', ')}\n`);

    return { name: source.name, status: 'downloaded', shapefiles: shpFiles.length };
  } catch (error) {
    console.error(`✗ [${source.name}] Error:`, error.message);
    throw error;
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('ZambiaLens 3D — Data Acquisition');
  console.log('='.repeat(70));
  console.log(`Output directory: ${rawDataPath}\n`);

  if (!fs.existsSync(rawDataPath)) {
    fs.mkdirSync(rawDataPath, { recursive: true });
    console.log('Created raw data directory.\n');
  }

  const results = [];

  for (const source of dataSources) {
    console.log(`[${source.name}] ${source.description}`);
    const result = await downloadAndUnzip(source);
    results.push(result);
  }

  console.log('='.repeat(70));
  console.log('✓ Data acquisition complete');
  console.log('='.repeat(70));
  console.log('\nSummary:');
  results.forEach(r => {
    const status = r.status === 'cached' ? '(cached)' : `(downloaded, ${r.shapefiles} shapefiles)`;
    console.log(`  ${r.name}: ${status}`);
  });
  console.log('\nNext step: Run 02-process-data.sh to normalize and convert to GeoJSON\n');
}

main().catch(error => {
  console.error('\n✗ Fatal error during data download:', error.message);
  console.error('Stack trace:', error.stack);
  process.exit(1);
});
