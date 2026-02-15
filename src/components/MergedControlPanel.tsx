import { Box, VStack, HStack, Checkbox, Text, Divider, Badge, Tabs, TabList, TabPanels, Tab, TabPanel } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { zambiaStats, provinceStatsMap, electoralStatsMap } from '@/3d/aggregateData';
import { formatNumber } from '@/3d/provinceData';

/**
 * ZambiaLens 3D — Merged Control Panel (Right Sidebar - 20%)
 *
 * Combines statistics (primary) and layer controls (secondary) in a single sidebar.
 * Features tabbed interface with Stats as default and Layers as secondary view.
 */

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

interface MergedControlPanelProps {
  layers: LayerState;
  onLayerToggle: (layer: keyof LayerState) => void;
  selectedProvince: string | null;
}

const MotionBox = motion(Box);
const MotionVStack = motion(VStack);

function MergedControlPanel({ layers, onLayerToggle, selectedProvince }: MergedControlPanelProps) {
  const [tabIndex, setTabIndex] = useState(0);
  const provinceStats = selectedProvince ? provinceStatsMap[selectedProvince] : null;
  const electoralStats = selectedProvince ? electoralStatsMap[selectedProvince] : null;
  const isNational = !selectedProvince;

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
      right={0}
      width="20%"
      minW="240px"
      height="100vh"
      initial={{ opacity: 0, x: 20 }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      bg="#FFFFFF"
      color="#2C3B4D"
      borderLeft="1px solid rgba(44, 59, 77, 0.15)"
      boxShadow="-2px 0 12px rgba(0, 0, 0, 0.08)"
      zIndex={10}
      display="flex"
      flexDirection="column"
      css={{
        '&::-webkit-scrollbar': {
          width: '4px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(44, 59, 77, 0.15)',
          borderRadius: '10px',
          '&:hover': {
            background: 'rgba(44, 59, 77, 0.25)',
          },
        },
      }}
    >
      {/* Header */}
      <Box p={4} pb={2}>
        <Text fontSize="lg" fontWeight="700" color="#2C3B4D" letterSpacing="tight">
          ZambiaLens 3D
        </Text>
      </Box>

      {/* Tabs */}
      <Tabs index={tabIndex} onChange={setTabIndex} display="flex" flexDirection="column" flex={1} overflow="hidden">
        <TabList px={4} borderBottom="1px solid rgba(44, 59, 77, 0.15)">
          <Tab fontSize="xs" fontWeight="600" pb={2} _selected={{ color: '#FFB162', borderColor: '#FFB162' }}>
            Stats
          </Tab>
          <Tab fontSize="xs" fontWeight="600" pb={2} _selected={{ color: '#FFB162', borderColor: '#FFB162' }}>
            Layers
          </Tab>
        </TabList>

        <TabPanels flex={1} overflowY="auto" p={0}>
          {/* Stats Tab - Primary */}
          <TabPanel p={4} overflowY="auto">
            <MotionBox
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <VStack align="stretch" spacing={0}>
                {/* Header */}
                <Text fontSize="9px" fontWeight="600" color="rgba(44, 59, 77, 0.5)" letterSpacing="wider" textTransform="uppercase" mb={2}>
                  {isNational ? 'National Overview' : 'Province'}
                </Text>
                <Text fontSize="xl" fontWeight="800" color="#2C3B4D" letterSpacing="tight" lineHeight="1" mb={4}>
                  {isNational ? 'Zambia' : provinceStats?.name}
                </Text>

                {/* Key Metrics */}
                {isNational ? (
                  <MotionVStack
                    align="stretch"
                    spacing={0}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Electoral Domain
                    </Text>
                    <StatRow label="Registered Voters" value={formatNumber(zambiaStats.totalPopulation * 0.65)} />
                    <StatRow label="Voter Turnout" value="68.2%" accent />
                    <StatRow label="Provinces" value={zambiaStats.provinces.toString()} />

                    <Divider my={6} opacity={0.1} />

                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Economic Domain
                    </Text>
                    <StatRow label="GDP" value={`$${formatNumber(zambiaStats.totalGDP)}M`} accent />
                    <StatRow label="GDP Growth" value={`${zambiaStats.gdpGrowth}%`} />
                    <StatRow label="Mining" value={`${zambiaStats.miningContribution}%`} accent />
                    <StatRow label="Agriculture" value={`${zambiaStats.agricultureContribution}%`} />
                    <StatRow label="Urbanization" value={`${zambiaStats.urbanizationRate}%`} />

                    <Divider my={6} opacity={0.1} />

                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Political Domain
                    </Text>
                    <StatRow label="Gov Regions" value={zambiaStats.provinces.toString()} />
                    <StatRow label="Population" value={formatNumber(zambiaStats.totalPopulation)} accent />
                    <StatRow label="Literacy" value={`${zambiaStats.literacyRate}%`} />
                    <StatRow label="Cities" value={zambiaStats.cities.toString()} />
                  </MotionVStack>
                ) : provinceStats ? (
                  <MotionVStack
                    align="stretch"
                    spacing={0}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Electoral Domain
                    </Text>
                    {electoralStats && (
                      <>
                        <StatRow label="Dominant Party" value={electoralStats.dominantParty} accent />
                        <StatRow label="Vote Share" value={`${electoralStats.voteShare}%`} />
                        <StatRow label="Voter Apathy" value={electoralStats.apathy} />
                      </>
                    )}
                    <StatRow label="Population" value={formatNumber(provinceStats.population)} />
                    <StatRow label="Literacy" value={`${provinceStats.literacy}%`} accent />

                    <Divider my={6} opacity={0.1} />

                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Economic Domain
                    </Text>
                    <StatRow label="GDP" value={`$${formatNumber(provinceStats.gdp)}M`} accent />
                    <StatRow label="GDP Growth" value={`${provinceStats.gdpGrowth}%`} />
                    <StatRow label="Unemployment" value={`${provinceStats.unemployment}%`} />
                    <StatRow label="Area" value={`${formatNumber(provinceStats.area)} km²`} />

                    {/* Economic Sectors */}
                    <Box mt={4} pt={4} borderTop="1px solid rgba(44, 59, 77, 0.06)">
                      <Text fontSize="2xs" fontWeight="600" color="rgba(44, 59, 77, 0.5)" mb={3} letterSpacing="wider" textTransform="uppercase">
                        Economic Sectors
                      </Text>
                      <VStack align="stretch" spacing={2}>
                        {provinceStats.mainSectors.map((sector) => (
                          <HStack key={sector.name} justify="space-between" align="baseline">
                            <Text fontSize="2xs" fontWeight="600" color="rgba(44, 59, 77, 0.5)" letterSpacing="wider" textTransform="uppercase">
                              {sector.name}
                            </Text>
                            <Text fontSize="lg" fontWeight="900" color="#2C3B4D" letterSpacing="tighter" lineHeight="1">
                              {sector.percentage}%
                            </Text>
                          </HStack>
                        ))}
                      </VStack>
                    </Box>

                    <Divider my={6} opacity={0.1} />

                    <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
                      Political Domain
                    </Text>
                    <StatRow label="Urbanization" value={`${provinceStats.urbanization}%`} />
                  </MotionVStack>
                ) : (
                  <Box py={8} textAlign="center">
                    <Text fontSize="xs" color="rgba(44, 59, 77, 0.5)" fontWeight="500">
                      Select a province
                    </Text>
                  </Box>
                )}
              </VStack>
            </MotionBox>
          </TabPanel>

          {/* Layers Tab - Secondary */}
          <TabPanel p={4} overflowY="auto">
            <MotionBox
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <HStack justify="space-between" mb={3} pb={3} borderBottom="1px solid rgba(44, 59, 77, 0.15)">
                <Text fontSize="9px" fontWeight="700" color="#2C3B4D" letterSpacing="wider">
                  LAYERS
                </Text>
                <Badge
                  bg={performanceColor === 'green' ? 'rgba(74, 222, 128, 0.15)' : performanceColor === 'orange' ? 'rgba(255, 177, 98, 0.15)' : 'rgba(239, 68, 68, 0.15)'}
                  color={performanceColor === 'green' ? '#059669' : performanceColor === 'orange' ? '#A35139' : '#dc2626'}
                  fontSize="7px"
                  px={1.5}
                  py={0.5}
                  borderRadius="full"
                  textTransform="uppercase"
                  fontWeight="700"
                >
                  {performanceLabel}
                </Badge>
              </HStack>

              <Text fontSize="9px" color="rgba(44, 59, 77, 0.6)" mb={3} fontWeight="500">
                {activeHeavyCount}/{maxHeavy} perf layers
              </Text>

              <VStack align="stretch" spacing={1.5}>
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Terrain</Text>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  ADMIN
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Provinces</Text>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  INFRA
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
                  <HStack spacing={1}>
                    <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Roads</Text>
                    <Badge fontSize="6px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1}>
                      HVY
                    </Badge>
                  </HStack>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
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
                  <HStack spacing={1}>
                    <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Cities</Text>
                    <Badge fontSize="6px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1}>
                      HVY
                    </Badge>
                  </HStack>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  WATER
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
                  <HStack spacing={1}>
                    <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Rivers</Text>
                    <Badge fontSize="6px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1}>
                      HVY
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
                  <HStack spacing={1}>
                    <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Lakes</Text>
                    <Badge fontSize="6px" bg="rgba(255, 177, 98, 0.15)" color="#A35139" fontWeight="700" px={1}>
                      HVY
                    </Badge>
                  </HStack>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  RESOURCES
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Mines</Text>
                </Checkbox>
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Agriculture</Text>
                </Checkbox>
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Energy</Text>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  ENVIRONMENT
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Parks</Text>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  ECONOMICS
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Transport</Text>
                </Checkbox>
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Zones</Text>
                </Checkbox>

                <Divider my={1} borderColor="rgba(44, 59, 77, 0.15)" />

                <Text fontSize="8px" fontWeight="700" color="rgba(44, 59, 77, 0.6)" letterSpacing="wider">
                  POLITICAL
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Admin</Text>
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
                  <Text fontSize="xs" fontWeight="600" color="#2C3B4D">Electoral</Text>
                </Checkbox>
              </VStack>
            </MotionBox>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </MotionBox>
  );
}

function StatRow({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <Box py={2} borderBottom="1px solid rgba(44, 59, 77, 0.06)">
      <HStack justify="space-between" align="baseline" gap={2}>
        <Text fontSize="8px" fontWeight="600" color="rgba(44, 59, 77, 0.5)" letterSpacing="wider" textTransform="uppercase" flexShrink={0}>
          {label}
        </Text>
        <Text fontSize="sm" fontWeight="900" color={accent ? '#FFB162' : '#2C3B4D'} letterSpacing="tighter" lineHeight="1" textAlign="right">
          {value}
        </Text>
      </HStack>
    </Box>
  );
}

export default MergedControlPanel;
