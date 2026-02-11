#!/usr/bin/env python3
"""
ZambiaLens 3D — DEM Acquisition Script

Downloads NASA SRTM (Shuttle Radar Topography Mission) 90m Digital Elevation Model
for Zambia using the 'elevation' Python package.

SRTM provides near-global elevation data with ~90m horizontal resolution and
~16m vertical accuracy (90% confidence).

Using 90m (SRTM3) instead of 30m (SRTM1) because:
- Zambia is large (~752,000 km²) and would require 143+ tiles at 30m
- 90m resolution is still excellent for 3D terrain visualization
- Significantly faster download (16 tiles vs 143 tiles)

Requirements:
  pip install elevation

Dependencies:
  - GDAL (system package)
  - elevation Python package (wraps GDAL)
"""

import elevation
import os
import sys
from pathlib import Path

# Accurate bounding box for Zambia based on OCHA boundaries
# Format: (min_lon, min_lat, max_lon, max_lat) in WGS84
ZAMBIA_BOUNDS = (21.999371, -18.079473, 33.705704, -8.224257)

# Use absolute path
SCRIPT_DIR = Path(__file__).parent.absolute()
OUTPUT_FILE = str(SCRIPT_DIR / '../data/raw/dem/zambia_dem.tif')

def download_dem():
    """
    Downloads the SRTM 90m DEM for Zambia using authoritative bounding box.
    """
    print("=" * 70)
    print("ZambiaLens 3D — DEM Acquisition (SRTM 90m)")
    print("=" * 70)
    print(f"Bounding box (WGS84): {ZAMBIA_BOUNDS}")
    print(f"  Longitude range: {ZAMBIA_BOUNDS[0]:.3f}° to {ZAMBIA_BOUNDS[2]:.3f}°")
    print(f"  Latitude range: {ZAMBIA_BOUNDS[1]:.3f}° to {ZAMBIA_BOUNDS[3]:.3f}°")
    print(f"Data source: NASA SRTM v3.0 (90m resolution)")
    print(f"Note: Using 90m resolution to reduce tile count for faster download")
    print()

    # Ensure the output directory exists (must use absolute path)
    output_path = Path(OUTPUT_FILE).resolve()
    output_dir = output_path.parent

    print(f"Output file: {output_path}")

    if not output_dir.exists():
        output_dir.mkdir(parents=True, exist_ok=True)
        print(f"✓ Created output directory: {output_dir}")

    # Convert to string for elevation package
    output_file_str = str(output_path)

    if output_path.exists():
        print(f"✓ DEM already exists: {output_path}")
        print("   Delete the file to re-download.")
        return

    try:
        print("↓ Downloading SRTM tiles (this may take several minutes)...")
        elevation.clip(
            bounds=ZAMBIA_BOUNDS,
            output=output_file_str,
            product='SRTM3'  # SRTM 90m (3 arc-second) - fewer tiles for large areas
        )
        print("✓ DEM download complete.")

        # Validate output
        if output_path.exists():
            file_size_mb = output_path.stat().st_size / (1024 * 1024)
            print(f"✓ File size: {file_size_mb:.2f} MB")
            print()
            print("=" * 70)
            print("✓ DEM acquisition successful")
            print("=" * 70)
            print("\nNext step: Run 04-generate-heightmap.sh to convert DEM to PNG heightmap\n")
        else:
            print("✗ Error: Output file was not created.")
            sys.exit(1)

    except Exception as e:
        print(f"✗ Error downloading DEM: {e}")
        print("\nTroubleshooting:")
        print("  1. Ensure GDAL is installed:")
        print("     - macOS: brew install gdal")
        print("     - Ubuntu: sudo apt-get install gdal-bin")
        print("  2. Install elevation package: pip install elevation")
        print("  3. Check internet connection")
        sys.exit(1)

if __name__ == "__main__":
    download_dem()
