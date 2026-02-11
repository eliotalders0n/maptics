#!/bin/bash

# ZambiaLens 3D — Data Processing Pipeline
# This script processes raw geospatial data into a web-friendly format.
# Uses ogr2ogr (GDAL) to convert shapefiles to GeoJSON with WGS84 projection.

set -e

RAW_DIR="../data/raw"
PROCESSED_DIR="../data/processed"

echo "======================================================================"
echo "ZambiaLens 3D — Data Processing"
echo "======================================================================"

# Create the processed directory if it doesn't exist
mkdir -p $PROCESSED_DIR

# Clean existing processed files
echo "Cleaning existing processed files..."
rm -f $PROCESSED_DIR/*.geojson

# Find the actual shapefile paths (they vary by source)
echo "Scanning for shapefiles..."

# Find boundary files (GADM format: gadm41_ZMB_0.shp)
BOUNDARY_DIR=$(find $RAW_DIR/zambia-boundaries -name "*.shp" -type f | head -1 | xargs dirname)
ADM0_FILE=$(find $BOUNDARY_DIR -name "*ZMB_0.shp" -o -name "*adm0*.shp" -o -name "*level0*.shp" | head -1)
ADM1_FILE=$(find $BOUNDARY_DIR -name "*ZMB_1.shp" -o -name "*adm1*.shp" -o -name "*level1*.shp" | head -1)

# Find roads (GeoFabrik structure)
ROADS_FILE=$(find $RAW_DIR/zambia-roads -name "*roads*.shp" -o -name "*gis_osm_roads*.shp" | head -1)

# Natural Earth (consistent structure)
RIVERS_FILE=$(find $RAW_DIR/ne-rivers -name "*.shp" | head -1)
LAKES_FILE=$(find $RAW_DIR/ne-lakes -name "*.shp" | head -1)

echo "✓ Found shapefiles:"
echo "  ADM0: $ADM0_FILE"
echo "  ADM1: $ADM1_FILE"
echo "  Roads: $ROADS_FILE"
echo "  Rivers: $RIVERS_FILE"
echo "  Lakes: $LAKES_FILE"
echo ""

# --- 1. National Boundary ---
echo "[1/5] Processing National Boundary..."
if [ -f "$ADM0_FILE" ]; then
  ogr2ogr -f GeoJSON \
    -t_srs EPSG:4326 \
    -simplify 0.001 \
    $PROCESSED_DIR/national_boundary.geojson \
    "$ADM0_FILE"
  echo "✓ National boundary processed"
else
  echo "✗ Error: National boundary shapefile not found"
  exit 1
fi

# --- 2. Provincial Boundaries ---
echo "[2/5] Processing Provincial Boundaries..."
if [ -f "$ADM1_FILE" ]; then
  ogr2ogr -f GeoJSON \
    -t_srs EPSG:4326 \
    -simplify 0.001 \
    $PROCESSED_DIR/provincial_boundaries.geojson \
    "$ADM1_FILE"
  echo "✓ Provincial boundaries processed"
else
  echo "✗ Error: Provincial boundary shapefile not found"
  exit 1
fi

# --- 3. Roads ---
echo "[3/5] Processing Roads..."
if [ -f "$ROADS_FILE" ]; then
  # Try with fclass filter (HOT format)
  if ogr2ogr -f GeoJSON \
    -t_srs EPSG:4326 \
    -simplify 0.0005 \
    -where "fclass IN ('primary', 'secondary', 'tertiary', 'trunk') OR type IN ('primary', 'secondary', 'tertiary', 'trunk')" \
    $PROCESSED_DIR/roads.geojson \
    "$ROADS_FILE" 2>/dev/null; then
    echo "✓ Roads processed (with filter)"
  else
    # Fallback: no filter if column doesn't exist
    rm -f $PROCESSED_DIR/roads.geojson
    ogr2ogr -f GeoJSON \
      -t_srs EPSG:4326 \
      -simplify 0.0005 \
      $PROCESSED_DIR/roads.geojson \
      "$ROADS_FILE"
    echo "✓ Roads processed (no filter)"
  fi
else
  echo "⚠ Warning: Roads shapefile not found, skipping"
fi

# --- 4. Rivers ---
echo "[4/5] Processing Rivers..."
if [ -f "$RIVERS_FILE" ]; then
  ogr2ogr -f GeoJSON \
    -t_srs EPSG:4326 \
    -simplify 0.001 \
    -clipsrc $PROCESSED_DIR/national_boundary.geojson \
    $PROCESSED_DIR/rivers.geojson \
    "$RIVERS_FILE"
  echo "✓ Rivers processed"
else
  echo "⚠ Warning: Rivers shapefile not found, skipping"
fi

# --- 5. Lakes ---
echo "[5/5] Processing Lakes..."
if [ -f "$LAKES_FILE" ]; then
  ogr2ogr -f GeoJSON \
    -t_srs EPSG:4326 \
    -simplify 0.001 \
    -clipsrc $PROCESSED_DIR/national_boundary.geojson \
    $PROCESSED_DIR/lakes.geojson \
    "$LAKES_FILE"
  echo "✓ Lakes processed"
else
  echo "⚠ Warning: Lakes shapefile not found, skipping"
fi

echo ""
echo "======================================================================"
echo "✓ Data processing complete"
echo "======================================================================"
echo ""
echo "Output files:"
ls -lh $PROCESSED_DIR/*.geojson
echo ""
echo "Next step: python 03-download-dem.py"
