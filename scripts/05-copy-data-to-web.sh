#!/bin/bash

# This script copies the processed data to the public folder.

set -e

PROCESSED_DIR="../data/processed"
HEIGHTMAP_DIR="../data/heightmap"
PUBLIC_DIR="../public"

# Create the public directory if it doesn't exist
mkdir -p $PUBLIC_DIR

echo "Copying processed geospatial data to public folder..."

# Copy the GeoJSON files
cp $PROCESSED_DIR/national_boundary.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/provincial_boundaries.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/roads.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/rivers.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/lakes.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/cities.geojson $PUBLIC_DIR/
cp $PROCESSED_DIR/airports.geojson $PUBLIC_DIR/

echo "✓ Copied 7 GeoJSON files"

# Copy the heightmap
if [ -f "$HEIGHTMAP_DIR/zambia_heightmap.png" ]; then
  cp $HEIGHTMAP_DIR/zambia_heightmap.png $PUBLIC_DIR/
  echo "✓ Copied heightmap"
else
  echo "⚠ Heightmap not found - skipping"
fi

echo "✓ Data copied to public folder."
