import { Box, VStack, Checkbox, Text, Divider, HStack, Badge, IconButton } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

/**
 * ZambiaLens 3D — Layer Control Panel (Left Sidebar - Dark Theme)
 *
 * UI component for toggling data layers on/off.
 * Features modern dark theme with orange accents.
 */

const MotionBox = motion(Box);

export interface LayerState {
  provincialBorders: boolean;
  roads: boolean;
  rivers: boolean;
  lakes: boolean;
  terrain: boolean;
  cities: boolean;
  mines: boolean;
  agriculture: boolean;
  protectedAreas: boolean;
  energy: boolean;
  transportation: boolean;
  economicZones: boolean;
  political: boolean;
  electoral: boolean;
}

interface LayerControlProps {
  layers: LayerState;
  onLayerToggle: (layer: keyof LayerState) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

function LayerControl({ layers, onLayerToggle, isCollapsed: externalIsCollapsed, onToggleCollapse }: LayerControlProps) {
  const [internalIsCollapsed, setInternalIsCollapsed] = useState(false);

  // Use external state if provided, otherwise use internal state
  const isCollapsed = externalIsCollapsed !== undefined ? externalIsCollapsed : internalIsCollapsed;
  const toggleCollapse = onToggleCollapse || (() => setInternalIsCollapsed(!internalIsCollapsed));

  // Calculate performance indicator
  const heavyLayers = ['roads', 'cities', 'rivers', 'lakes'] as (keyof LayerState)[];
  const activeHeavyCount = heavyLayers.filter((layer) => layers[layer]).length;
  const maxHeavy = 2;

  let performanceColor: string;
  let performanceLabel: string;

  if (activeHeavyCount === 0) {
    performanceColor = 'gray';
    performanceLabel = 'Minimal';
  } else if (activeHeavyCount <= maxHeavy) {
    performanceColor = 'green';
    performanceLabel = 'Optimal';
  } else if (activeHeavyCount === 3) {
    performanceColor = 'orange';
    performanceLabel = 'High';
  } else {
    performanceColor = 'red';
    performanceLabel = 'Very High';
  }
  return (
    <MotionBox
      position="absolute"
      top={0}
      left={0}
      width={isCollapsed ? "48px" : "280px"}
      height="100vh"
      initial={{ opacity: 0, x: -20 }}
      animate={{
        opacity: 1,
        x: 0,
        width: isCollapsed ? "48px" : "280px"
      }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      bg="#FFFFFF"
      color="#2C3B4D"
      p={isCollapsed ? 2 : 6}
      overflowY="auto"
      overflowX="hidden"
      borderRight="1px solid rgba(44, 59, 77, 0.15)"
      boxShadow="4px 0 16px rgba(0, 0, 0, 0.08)"
      zIndex={10}
      css={{
        '&::-webkit-scrollbar': {
          width: '6px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(44, 59, 77, 0.05)',
        },
        '&::-webkit-scrollbar-thumb': {
          background: '#FFB162',
          borderRadius: '10px',
          '&:hover': {
            background: '#A35139',
          },
        },
      }}
    >
      {/* Collapse/Expand Button */}
      <Box position="absolute" top={4} right={isCollapsed ? 2 : 4} zIndex={20}>
        <IconButton
          aria-label={isCollapsed ? "Expand panel" : "Collapse panel"}
          icon={<Text fontSize="lg">{isCollapsed ? "→" : "←"}</Text>}
          size="sm"
          variant="ghost"
          color="#2C3B4D"
          _hover={{ bg: "rgba(255, 177, 98, 0.15)" }}
          onClick={toggleCollapse}
        />
      </Box>

      <AnimatePresence>
        {!isCollapsed && (
          <MotionBox
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <Box mb={6}>
              <Text fontSize="2xl" fontWeight="800" color="#2C3B4D" letterSpacing="tight" mb={1}>
                ZambiaLens 3D
              </Text>
              <Text fontSize="xs" color="#A35139" fontWeight="600" letterSpacing="wider">
                SPATIAL INTELLIGENCE PLATFORM
              </Text>
            </Box>

      <HStack justify="space-between" mb={3} pb={3} borderBottom="1px solid rgba(44, 59, 77, 0.15)">
        <Text fontSize="xs" fontWeight="700" color="#2C3B4D" letterSpacing="wider">
          MAP LAYERS
        </Text>
        <Badge
          bg={performanceColor === 'green' ? 'rgba(74, 222, 128, 0.15)' : performanceColor === 'orange' ? 'rgba(255, 177, 98, 0.15)' : 'rgba(239, 68, 68, 0.15)'}
          color={performanceColor === 'green' ? '#059669' : performanceColor === 'orange' ? '#A35139' : '#dc2626'}
          fontSize="9px"
          px={2}
          py={1}
          borderRadius="full"
          textTransform="uppercase"
          fontWeight="700"
          letterSpacing="wide"
        >
          {performanceLabel}
        </Badge>
      </HStack>

      <Text fontSize="10px" color="rgba(44, 59, 77, 0.6)" mb={4} fontWeight="500">
        {activeHeavyCount}/{maxHeavy} performance layers active
      </Text>

      <VStack align="stretch" spacing={2.5}>
        <Checkbox
          isChecked={layers.terrain}
          onChange={() => onLayerToggle('terrain')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Terrain Elevation</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          ADMINISTRATIVE
        </Text>
        <Checkbox
          isChecked={layers.provincialBorders}
          onChange={() => onLayerToggle('provincialBorders')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Provincial Borders</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          INFRASTRUCTURE
        </Text>
        <Checkbox
          isChecked={layers.roads}
          onChange={() => onLayerToggle('roads')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <HStack spacing={2}>
            <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Road Network</Text>
            <Badge fontSize="8px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1.5}>
              HEAVY
            </Badge>
          </HStack>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          SETTLEMENTS
        </Text>
        <Checkbox
          isChecked={layers.cities}
          onChange={() => onLayerToggle('cities')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <HStack spacing={2}>
            <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Cities & Towns</Text>
            <Badge fontSize="8px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1.5}>
              HEAVY
            </Badge>
          </HStack>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          HYDROLOGICAL
        </Text>
        <Checkbox
          isChecked={layers.rivers}
          onChange={() => onLayerToggle('rivers')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <HStack spacing={2}>
            <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Rivers</Text>
            <Badge fontSize="8px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1.5}>
              HEAVY
            </Badge>
          </HStack>
        </Checkbox>
        <Checkbox
          isChecked={layers.lakes}
          onChange={() => onLayerToggle('lakes')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <HStack spacing={2}>
            <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Lakes</Text>
            <Badge fontSize="8px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1.5}>
              HEAVY
            </Badge>
          </HStack>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          MINING & MINERALS
        </Text>
        <Checkbox
          isChecked={layers.mines}
          onChange={() => onLayerToggle('mines')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Mining Sites</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          AGRICULTURE
        </Text>
        <Checkbox
          isChecked={layers.agriculture}
          onChange={() => onLayerToggle('agriculture')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Agriculture</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          PROTECTED AREAS
        </Text>
        <Checkbox
          isChecked={layers.protectedAreas}
          onChange={() => onLayerToggle('protectedAreas')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">National Parks</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          ENERGY
        </Text>
        <Checkbox
          isChecked={layers.energy}
          onChange={() => onLayerToggle('energy')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Power Plants</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          TRANSPORTATION
        </Text>
        <Checkbox
          isChecked={layers.transportation}
          onChange={() => onLayerToggle('transportation')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Railways & Borders</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          ECONOMIC ZONES
        </Text>
        <Checkbox
          isChecked={layers.economicZones}
          onChange={() => onLayerToggle('economicZones')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Industrial Zones</Text>
        </Checkbox>

        <Divider borderColor="rgba(44, 59, 77, 0.15)" />

        <Text fontSize="10px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider" mt={1}>
          POLITICAL LANDSCAPE
        </Text>
        <Checkbox
          isChecked={layers.political}
          onChange={() => onLayerToggle('political')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Government & Admin</Text>
        </Checkbox>
        <Checkbox
          isChecked={layers.electoral}
          onChange={() => onLayerToggle('electoral')}
          colorScheme="orange"
          size="sm"
          sx={{
            '.chakra-checkbox__control': {
              borderColor: 'rgba(44, 59, 77, 0.3)',
              bg: 'transparent',
              _checked: {
                bg: '#FFB162',
                borderColor: '#FFB162',
              },
            },
          }}
        >
          <Text fontSize="sm" fontWeight="600" color="#2C3B4D">Voter Bias & Apathy</Text>
        </Checkbox>
      </VStack>

            <Text fontSize="10px" color="rgba(44, 59, 77, 0.5)" mt={6} fontWeight="600" textAlign="center" borderTop="1px solid rgba(44, 59, 77, 0.15)" pt={4}>
              v0.5 • Map Intelligence
            </Text>
          </MotionBox>
        )}
      </AnimatePresence>

      {/* Collapsed View - Vertical Text */}
      {isCollapsed && (
        <Box
          position="absolute"
          top="50%"
          left="50%"
          transform="translate(-50%, -50%) rotate(-90deg)"
          whiteSpace="nowrap"
        >
          <Text fontSize="xs" fontWeight="700" color="#A35139" letterSpacing="wider">
            LAYERS
          </Text>
        </Box>
      )}
    </MotionBox>
  );
}

export default LayerControl;
