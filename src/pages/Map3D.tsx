import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import ZambiaMap, { useZambiaProjection } from '@/3d/ZambiaMap';
import RoadsLayer from '@/3d/RoadsLayer';
import WaterLayer from '@/3d/WaterLayer';
import CitiesLayer from '@/3d/CitiesLayer';
import MinesLayer from '@/3d/MinesLayer';
import AgricultureLayer from '@/3d/AgricultureLayer';
import ProtectedAreasLayer from '@/3d/ProtectedAreasLayer';
import EnergyLayer from '@/3d/EnergyLayer';
import TransportationLayer from '@/3d/TransportationLayer';
import EconomicZonesLayer from '@/3d/EconomicZonesLayer';
import PoliticalLayer from '@/3d/PoliticalLayer';
import ElectoralLayer from '@/3d/ElectoralLayer';
import AnimatedLayerGroup from '@/3d/AnimatedLayerGroup';
import { Box, useDisclosure, Button } from '@chakra-ui/react';
import MergedControlPanel, { LayerState } from '@/components/MergedControlPanel';
import LayerLimitWarning from '@/components/LayerLimitWarning';
import { MapContext } from '@/3d/MapContext';

/**
 * ZambiaLens 3D — Main Visualization Page
 *
 * Spatial intelligence platform for Zambia with modular data layers.
 * Features interactive provinces with detailed data panels.
 */

function Map3D() {
  const navigate = useNavigate();
  const [layers, setLayers] = useState<LayerState>({
    terrain: true,
    provincialBorders: true,
    roads: false, // Start with only 2 heavy layers
    rivers: true,
    lakes: true,
    cities: true,
    mines: false,
    agriculture: false,
    protectedAreas: false,
    energy: false,
    transportation: false,
    economicZones: false,
    political: false,
    electoral: false,
  });

  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [pendingLayer, setPendingLayer] = useState<keyof LayerState | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Handle ESC key to close province detail
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedProvince) {
        setSelectedProvince(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProvince]);

  // Get projection data for all layers
  const projection = useZambiaProjection();

  // Define which layers are "heavy" (performance-intensive)
  const heavyLayers: (keyof LayerState)[] = ['roads', 'cities', 'rivers', 'lakes'];
  const MAX_HEAVY_LAYERS = 2;

  // Count active heavy layers
  const getActiveHeavyLayerCount = () => {
    return heavyLayers.filter((layer) => layers[layer]).length;
  };

  const handleLayerToggle = (layer: keyof LayerState) => {
    const isHeavyLayer = heavyLayers.includes(layer);
    const currentlyActive = layers[layer];
    const activeHeavyCount = getActiveHeavyLayerCount();

    // If turning OFF a layer, just do it
    if (currentlyActive) {
      setLayers((prev) => ({
        ...prev,
        [layer]: false,
      }));
      return;
    }

    // If turning ON a heavy layer and would exceed limit, show warning
    if (isHeavyLayer && activeHeavyCount >= MAX_HEAVY_LAYERS) {
      setPendingLayer(layer);
      onOpen();
      return;
    }

    // Otherwise, toggle normally
    setLayers((prev) => ({
      ...prev,
      [layer]: true,
    }));
  };

  const handleProceedWithWarning = () => {
    if (pendingLayer) {
      setLayers((prev) => ({
        ...prev,
        [pendingLayer]: true,
      }));
    }
    setPendingLayer(null);
    onClose();
  };

  const handleCancelWarning = () => {
    setPendingLayer(null);
    onClose();
  };

  // Get human-readable layer name
  const getLayerDisplayName = (layer: keyof LayerState): string => {
    const names: Record<keyof LayerState, string> = {
      terrain: 'Terrain Elevation',
      provincialBorders: 'Provincial Borders',
      roads: 'Road Network',
      rivers: 'Rivers',
      lakes: 'Lakes',
      cities: 'Cities & Towns',
      mines: 'Mining Sites',
      agriculture: 'Agriculture',
      protectedAreas: 'National Parks',
      energy: 'Power Plants',
      transportation: 'Railways & Borders',
      economicZones: 'Industrial Zones',
      political: 'Government & Admin',
      electoral: 'Voter Bias & Apathy',
    };
    return names[layer];
  };

  return (
    <Box
      width="100vw"
      height="100vh"
      position="relative"
      bg="#0f1012"
      overflow="hidden"
    >
      {/* Back to Dashboard Button - Top Left */}
      <Button
        position="absolute"
        top={4}
        left={4}
        zIndex={50}
        bg="rgba(255, 255, 255, 0.95)"
        color="#2C3B4D"
        fontSize="sm"
        fontWeight="600"
        px={4}
        py={2}
        borderRadius="lg"
        boxShadow="0 2px 8px rgba(0, 0, 0, 0.12)"
        _hover={{
          bg: "rgba(255, 255, 255, 1)",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        }}
        css={{
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
        }}
        onClick={() => navigate("/")}
      >
        ← Dashboard
      </Button>

      {/* Right Sidebar - Merged Control Panel (20%) */}
      <MergedControlPanel
        layers={layers}
        onLayerToggle={handleLayerToggle}
        selectedProvince={selectedProvince}
      />

      {/* Left - 3D Map Canvas (80%) */}
      <Canvas
        camera={{
          position: [0, 10, 15],
          fov: 40,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          antialias: true,
          alpha: false,
          toneMapping: THREE.NoToneMapping,
        }}
        style={{
          marginLeft: 0,
          marginRight: '20%',
          background: '#f8f9fb',
          transition: 'margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Set scene background color */}
        <color attach="background" args={['#f8f9fb']} />

        {/* Provide projection context to all layers */}
        <MapContext.Provider value={{ projection }}>
          {/* Minimal flat lighting for clean editorial style */}

          {/* Bright ambient light for flat appearance */}
          <ambientLight intensity={1.2} color="#ffffff" />

          {/* Soft directional light - no shadows */}
          <directionalLight
            position={[5, 8, 5]}
            intensity={0.4}
            color="#ffffff"
          />

          {/* Fill from opposite side for flat look */}
          <directionalLight position={[-5, 5, -5]} intensity={0.3} color="#ffffff" />

          {/* Main 3D map component with layer visibility control */}
          <ZambiaMap
            showTerrain={layers.terrain}
            showProvincialBorders={layers.provincialBorders}
            onProvinceSelect={setSelectedProvince}
          />

          {/* Additional data layers with entrance animations */}
          <AnimatedLayerGroup visible={layers.roads} delay={0.1}>
            <RoadsLayer visible={layers.roads} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.rivers || layers.lakes} delay={0.2}>
            <WaterLayer
              visible={layers.rivers || layers.lakes}
              showRivers={layers.rivers}
              showLakes={layers.lakes}
            />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.cities} delay={0.3}>
            <CitiesLayer visible={layers.cities} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.mines} delay={0.15}>
            <MinesLayer visible={layers.mines} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.agriculture} delay={0.2}>
            <AgricultureLayer visible={layers.agriculture} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.protectedAreas} delay={0.25}>
            <ProtectedAreasLayer visible={layers.protectedAreas} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.energy} delay={0.3}>
            <EnergyLayer visible={layers.energy} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.transportation} delay={0.35}>
            <TransportationLayer visible={layers.transportation} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.economicZones} delay={0.4}>
            <EconomicZonesLayer visible={layers.economicZones} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.political} delay={0.45}>
            <PoliticalLayer visible={layers.political} />
          </AnimatedLayerGroup>

          <AnimatedLayerGroup visible={layers.electoral} delay={0.5}>
            <ElectoralLayer visible={layers.electoral} />
          </AnimatedLayerGroup>

          {/* Reference ground plane (for debugging when terrain is off) */}
          {!layers.terrain && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
              <planeGeometry args={[20, 20]} />
              <meshStandardMaterial color="#1a1a2e" opacity={0.3} transparent />
            </mesh>
          )}

          {/* Orbit controls for camera manipulation */}
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={2}
            maxDistance={50}
            maxPolarAngle={Math.PI / 2}
          />

        </MapContext.Provider>
      </Canvas>

      {/* Layer limit warning modal */}
      <LayerLimitWarning
        isOpen={isOpen}
        onClose={handleCancelWarning}
        onProceed={handleProceedWithWarning}
        activeLayerCount={getActiveHeavyLayerCount()}
        attemptedLayer={pendingLayer ? getLayerDisplayName(pendingLayer) : ''}
      />

      {/* Enhanced navigation hint - modern design */}
      <Box
        position="absolute"
        bottom={4}
        left="50%"
        transform="translateX(-50%)"
        bg="rgba(255, 255, 255, 0.98)"
        backdropFilter="blur(20px)"
        color="#2C3B4D"
        px={5}
        py={3}
        borderRadius="full"
        fontSize="xs"
        fontWeight="600"
        display="flex"
        gap={5}
        border="1px solid rgba(255, 177, 98, 0.3)"
        boxShadow="0 4px 16px rgba(0, 0, 0, 0.08)"
        zIndex={10}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Box as="span" fontSize="md">🖱</Box>
          <span>Drag to rotate</span>
        </Box>
        <Box display="flex" alignItems="center" gap={2}>
          <Box as="span" fontSize="md">🔍</Box>
          <span>Scroll to zoom</span>
        </Box>
        <Box display="flex" alignItems="center" gap={2}>
          <Box as="span" fontSize="md">👆</Box>
          <span>Click provinces</span>
        </Box>
      </Box>

    </Box>
  );
}

export default Map3D;
