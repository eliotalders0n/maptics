# ZambiaLens 3D — Setup Guide

> **Important:** Large geospatial data files (heightmaps, processed GeoJSON) are not included in the repository. You **must** run the data processing pipeline (Steps 1-5 below) to generate these files before running the app.

## Prerequisites

Install required system dependencies:

```bash
# macOS
brew install gdal

# Ubuntu/Debian
sudo apt-get install gdal-bin

# Verify installation
gdalinfo --version
```

Python requirements for DEM download:

```bash
pip install elevation
```

## Data Acquisition Pipeline

Run these scripts in order from the `scripts/` directory:

### Step 1: Download Vector Data (Boundaries, Roads, Rivers, Lakes)

```bash
cd scripts
node 01-download-data.js
```

**What it does:**
- Downloads Zambia administrative boundaries from OCHA/ZamStats
- Downloads road network from Humanitarian OpenStreetMap Team
- Downloads rivers and lakes from Natural Earth
- Extracts all shapefiles to `data/raw/`

**Output:** `data/raw/{zambia-boundaries, zambia-roads, ne-rivers, ne-lakes}/`

---

### Step 2: Process Vector Data (Convert to GeoJSON)

```bash
./02-process-data.sh
```

**What it does:**
- Converts all shapefiles to GeoJSON format
- Reprojects everything to EPSG:4326 (WGS84)
- Simplifies geometry for web performance
- Clips global datasets (rivers, lakes) to Zambia boundary
- Filters roads to primary/secondary/tertiary only

**Output:** `data/processed/{national_boundary, provincial_boundaries, roads, rivers, lakes}.geojson`

**GDAL Commands Used:**
- `ogr2ogr -f GeoJSON -t_srs EPSG:4326` - Format conversion + reprojection
- `-simplify 0.001` - Geometry simplification (0.001° ≈ 111m)
- `-clipsrc` - Clip to boundary extent
- `-where "fclass IN (...)"` - SQL filtering

---

### Step 3: Download DEM (Digital Elevation Model)

```bash
python 03-download-dem.py
```

**What it does:**
- Downloads NASA SRTM 30m elevation data for Zambia
- Uses accurate bounding box: (21.999°E, -18.079°S) to (33.706°E, -8.224°S)
- Stitches multiple SRTM tiles automatically
- Outputs GeoTIFF raster

**Output:** `data/raw/dem/zambia_dem.tif`

**Data Source:** NASA SRTM v3.0 (Shuttle Radar Topography Mission)
- Horizontal resolution: ~30m (1 arc-second)
- Vertical accuracy: ~16m (90% confidence)
- Coverage: 60°N to 56°S globally

---

### Step 4: Generate Heightmap (Convert DEM to PNG)

```bash
./04-generate-heightmap.sh
```

**What it does:**
- Extracts min/max elevation from DEM using `gdalinfo -mm`
- Normalizes elevation values to 0-255 grayscale range
- Converts GeoTIFF to PNG for Three.js displacement mapping
- Preserves geographic extent and aspect ratio

**Output:** `data/heightmap/zambia_heightmap.png`

**GDAL Command:**
```bash
gdal_translate -of PNG -ot Byte \
  -scale <min_elev> <max_elev> 0 255 \
  zambia_dem.tif zambia_heightmap.png
```

---

### Step 5: Copy Data to Public Folder

```bash
./05-copy-data.sh
```

**What it does:**
- Copies all processed GeoJSON files to `public/`
- Copies heightmap PNG to `public/`
- Makes data accessible to the web app

**Output:** `public/{national_boundary, provincial_boundaries, roads, rivers, lakes}.geojson` + `zambia_heightmap.png`

---

## Verification

After completing all steps, you should have:

```
data/
├── raw/
│   ├── zambia-boundaries/       (shapefiles)
│   ├── zambia-roads/            (shapefiles)
│   ├── ne-rivers/               (shapefiles)
│   ├── ne-lakes/                (shapefiles)
│   └── dem/
│       └── zambia_dem.tif       (GeoTIFF, ~50-100MB)
├── processed/
│   ├── national_boundary.geojson
│   ├── provincial_boundaries.geojson
│   ├── roads.geojson
│   ├── rivers.geojson
│   └── lakes.geojson
└── heightmap/
    └── zambia_heightmap.png     (grayscale heightmap)

public/
├── national_boundary.geojson
├── provincial_boundaries.geojson
├── roads.geojson
├── rivers.geojson
├── lakes.geojson
└── zambia_heightmap.png
```

---

## Running the 3D Visualization

```bash
npm run dev
```

Open http://localhost:5174/map

---

## Troubleshooting

### GDAL not found
```bash
# macOS
brew install gdal

# Ubuntu
sudo apt-get install gdal-bin python3-gdal
```

### Python elevation package fails
```bash
pip install --upgrade elevation
# or
pip3 install elevation
```

### GeoJSON files not loading in browser
1. Check that files exist in `public/` folder
2. Open browser console (F12) and check for 404 errors
3. Verify file permissions: `ls -la public/*.geojson`

### Heightmap not displaying terrain
1. Verify `zambia_heightmap.png` exists in `public/`
2. Check browser console for texture loading errors
3. Displacement scale can be adjusted in `ZambiaMap.tsx` (line 226)

### 3D map renders but no data visible
1. Check browser console for GeoJSON fetch errors
2. Verify data was copied: `ls -la public/`
3. Run `05-copy-data.sh` again

---

## Next Steps

Once the base map is rendering:

1. **Add Roads Layer** - Implement roads visualization from `roads.geojson`
2. **Add Rivers/Lakes Layer** - Render water bodies with blue coloring
3. **Add District Boundaries** - Process `zmb_adm2.shp` for district-level detail
4. **Add Texture Mapping** - Apply satellite imagery or land cover data
5. **Add Interactivity** - Click provinces to show data, hover tooltips
6. **Add Data Layers** - Population density, infrastructure, etc.

---

## Architecture Notes

### Coordinate System: WGS84 (EPSG:4326)
- All data is in decimal degrees (longitude, latitude)
- Longitude: 22°E to 34°E (Zambia extent)
- Latitude: 18°S to 8°S (Zambia extent)

### Projection in Three.js:
- **Input:** WGS84 coordinates (degrees)
- **Transform:** Linear scale: `(coord - center) * scale`
- **Output:** Three.js units (1 degree ≈ 1 unit)

This is NOT a Mercator or UTM projection - it's a simple equirectangular projection suitable for mid-latitude regions like Zambia (8°-18°S). For areas near the equator, distortion is minimal.

### Heightmap Displacement:
- Heightmap PNG is sampled as a texture
- Each pixel's grayscale value (0-255) maps to elevation
- Three.js displaces vertices along surface normal
- `displacementScale` controls vertical exaggeration

### Performance:
- 256×256 terrain mesh = 65,536 vertices
- GeoJSON simplified to ~0.001° (≈111m) for web rendering
- Provincial borders use line geometry (not filled polygons)

---

## Data Sources & Attribution

**Administrative Boundaries:**
- Source: Humanitarian Data Exchange / OCHA / ZamStats
- Date: December 2022
- License: Open Data Commons Open Database License (ODbL)

**Roads:**
- Source: Humanitarian OpenStreetMap Team (HOT)
- Data: OpenStreetMap contributors
- License: Open Database License (ODbL)

**Natural Features:**
- Source: Natural Earth
- Scale: 1:10,000,000
- License: Public Domain

**Elevation:**
- Source: NASA SRTM v3.0
- Mission: Shuttle Radar Topography Mission (February 2000)
- License: Public Domain

---

## Support

For issues with:
- **GDAL commands:** https://gdal.org/programs/
- **Three.js rendering:** https://threejs.org/docs/
- **React Three Fiber:** https://docs.pmnd.rs/react-three-fiber/
- **Geospatial data:** https://data.humdata.org/
