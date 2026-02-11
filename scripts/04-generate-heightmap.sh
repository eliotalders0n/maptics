#!/bin/bash

# This script processes the downloaded DEM into a grayscale heightmap PNG.
# It uses gdal_translate, a part of the GDAL library.

set -e

RAW_DEM="../data/raw/dem/zambia_dem.tif"
HEIGHTMAP_DIR="../data/heightmap"
HEIGHTMAP_FILE="$HEIGHTMAP_DIR/zambia_heightmap.png"

# Create the heightmap directory if it doesn't exist
mkdir -p $HEIGHTMAP_DIR

# --- Generate Heightmap ---
echo "Generating heightmap from DEM..."

# Use gdal_translate to convert the DEM to a PNG.
# The -scale option normalizes the elevation values to a 0-255 grayscale range.
# We can get the min/max elevation values from the DEM itself using gdalinfo.
MIN_MAX_ELEVATION=$(gdalinfo -mm $RAW_DEM | grep "Min/Max" | sed 's/.*=\(.*\),\(.*\)/\1 \2/')
MIN_ELEVATION=$(echo $MIN_MAX_ELEVATION | cut -d' ' -f1)
MAX_ELEVATION=$(echo $MIN_MAX_ELEVATION | cut -d' ' -f2)

echo "DEM min/max elevation: $MIN_ELEVATION / $MAX_ELEVATION"

gdal_translate -of PNG -ot Byte \
  -scale $MIN_ELEVATION $MAX_ELEVATION 0 255 \
  $RAW_DEM \
  $HEIGHTMAP_FILE

echo "Heightmap generated successfully: $HEIGHTMAP_FILE"
