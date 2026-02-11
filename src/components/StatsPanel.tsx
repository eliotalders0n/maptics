import { Box, VStack, HStack, Text, IconButton } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { zambiaStats, provinceStatsMap, ProvinceStats } from '@/3d/aggregateData';
import { formatNumber } from '@/3d/provinceData';

/**
 * ZambiaLens 3D — Stats Panel (Right Sidebar)
 *
 * Displays national stats by default, switches to province stats on selection
 * Features minimal infographic-style design with large bold numbers
 */

interface StatsPanelProps {
  selectedProvince: string | null;
  selectedCity: string | null;
}

const MotionBox = motion(Box);
const MotionVStack = motion(VStack);

function StatsPanel({ selectedProvince }: StatsPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const provinceStats = selectedProvince ? provinceStatsMap[selectedProvince] : null;
  const isNational = !selectedProvince;

  return (
    <MotionBox
      position="absolute"
      top={0}
      right={0}
      width={isCollapsed ? "48px" : "420px"}
      height="100vh"
      bg="#FAFAFA"
      color="#2C3B4D"
      overflowY="auto"
      overflowX="hidden"
      borderLeft="1px solid rgba(44, 59, 77, 0.12)"
      boxShadow="-2px 0 12px rgba(0, 0, 0, 0.04)"
      zIndex={10}
      animate={{
        width: isCollapsed ? "48px" : "420px"
      }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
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
      {/* Collapse/Expand Button */}
      <Box position="absolute" top={4} left={isCollapsed ? 2 : 4} zIndex={20}>
        <IconButton
          aria-label={isCollapsed ? "Expand panel" : "Collapse panel"}
          icon={<Text fontSize="lg">{isCollapsed ? "←" : "→"}</Text>}
          size="sm"
          variant="ghost"
          color="#2C3B4D"
          _hover={{ bg: "rgba(255, 177, 98, 0.15)" }}
          onClick={() => setIsCollapsed(!isCollapsed)}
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
            <VStack align="stretch" spacing={0} p={8}>
              {/* Header */}
              <AnimatePresence mode="wait">
                <MotionBox
                  key={selectedProvince || 'national'}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  mb={8}
                >
                  <Text
                    fontSize="xs"
                    fontWeight="600"
                    color="rgba(44, 59, 77, 0.5)"
                    letterSpacing="wider"
                    textTransform="uppercase"
                    mb={3}
                  >
                    {isNational ? 'National Overview' : 'Province'}
                  </Text>
                  <Text
                    fontSize="4xl"
                    fontWeight="800"
                    color="#2C3B4D"
                    letterSpacing="tight"
                    lineHeight="1"
                    mb={1}
                  >
                    {isNational ? 'Zambia' : provinceStats?.name}
                  </Text>
                </MotionBox>
              </AnimatePresence>

              {/* Key Metrics Grid */}
              <AnimatePresence mode="wait">
                {isNational ? (
                  <NationalMetrics key="national" />
                ) : provinceStats ? (
                  <ProvinceMetrics key={selectedProvince} stats={provinceStats} />
                ) : (
                  <Box py={12} textAlign="center">
                    <Text fontSize="sm" color="rgba(44, 59, 77, 0.5)" fontWeight="500">
                      No data available
                    </Text>
                  </Box>
                )}
              </AnimatePresence>
            </VStack>
          </MotionBox>
        )}
      </AnimatePresence>

      {/* Collapsed View - Vertical Text */}
      {isCollapsed && (
        <Box
          position="absolute"
          top="50%"
          left="50%"
          transform="translate(-50%, -50%) rotate(90deg)"
          whiteSpace="nowrap"
        >
          <Text fontSize="xs" fontWeight="700" color="#A35139" letterSpacing="wider">
            STATS
          </Text>
        </Box>
      )}
    </MotionBox>
  );
}

// National metrics component
function NationalMetrics() {
  return (
    <MotionVStack
      align="stretch"
      spacing={0}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4 }}
    >
      <BigStatRow
        label="Total Population"
        value={formatNumber(zambiaStats.totalPopulation)}
      />
      <BigStatRow
        label="Total Area"
        value={`${formatNumber(zambiaStats.totalArea)} km²`}
      />
      <BigStatRow
        label="GDP"
        value={`$${formatNumber(zambiaStats.totalGDP)}M`}
      />
      <BigStatRow
        label="GDP Growth"
        value={`${zambiaStats.gdpGrowth}%`}
        accent
      />
      <BigStatRow
        label="Provinces"
        value={zambiaStats.provinces.toString()}
      />
      <BigStatRow
        label="Cities & Towns"
        value={zambiaStats.cities.toString()}
      />
      <BigStatRow
        label="Urbanization Rate"
        value={`${zambiaStats.urbanizationRate}%`}
      />
      <BigStatRow
        label="Literacy Rate"
        value={`${zambiaStats.literacyRate}%`}
        accent
      />

      {/* Interaction Hint */}
      <Box
        mt={12}
        pt={6}
        borderTop="1px solid rgba(44, 59, 77, 0.06)"
      >
        <Text fontSize="2xs" color="rgba(44, 59, 77, 0.4)" fontWeight="500" textAlign="center" letterSpacing="wide">
          Click any province for details
        </Text>
      </Box>
    </MotionVStack>
  );
}

// Province metrics component
function ProvinceMetrics({ stats }: { stats: ProvinceStats }) {
  return (
    <MotionVStack
      align="stretch"
      spacing={0}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4 }}
    >
      <BigStatRow
        label="Population"
        value={formatNumber(stats.population)}
      />
      <BigStatRow
        label="Area"
        value={`${formatNumber(stats.area)} km²`}
      />
      <BigStatRow
        label="GDP"
        value={`$${formatNumber(stats.gdp)}M`}
        accent
      />
      <BigStatRow
        label="GDP Growth"
        value={`${stats.gdpGrowth}%`}
      />
      <BigStatRow
        label="Unemployment"
        value={`${stats.unemployment}%`}
      />
      <BigStatRow
        label="Literacy Rate"
        value={`${stats.literacy}%`}
        accent
      />
      <BigStatRow
        label="Urbanization"
        value={`${stats.urbanization}%`}
      />

      {/* Economic Sectors */}
      <Box mt={8} pt={6} borderTop="1px solid rgba(44, 59, 77, 0.06)">
        <Text fontSize="xs" fontWeight="600" color="rgba(44, 59, 77, 0.5)" mb={6} letterSpacing="wider" textTransform="uppercase">
          Economic Sectors
        </Text>
        <VStack align="stretch" spacing={5}>
          {stats.mainSectors.map((sector) => (
            <HStack key={sector.name} justify="space-between" align="baseline">
              <Text fontSize="xs" fontWeight="600" color="rgba(44, 59, 77, 0.5)" letterSpacing="wider" textTransform="uppercase">
                {sector.name}
              </Text>
              <Text fontSize="3xl" fontWeight="900" color="#2C3B4D" letterSpacing="tighter" lineHeight="1">
                {sector.percentage}%
              </Text>
            </HStack>
          ))}
        </VStack>
      </Box>
    </MotionVStack>
  );
}

// Big stat row component - minimal infographic style
function BigStatRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Box
      py={6}
      borderBottom="1px solid rgba(44, 59, 77, 0.06)"
    >
      <HStack justify="space-between" align="baseline" gap={6}>
        <Text
          fontSize="xs"
          fontWeight="600"
          color="rgba(44, 59, 77, 0.5)"
          letterSpacing="wider"
          textTransform="uppercase"
          flexShrink={0}
        >
          {label}
        </Text>
        <Text
          fontSize="5xl"
          fontWeight="900"
          color={accent ? "#FFB162" : "#2C3B4D"}
          letterSpacing="tighter"
          lineHeight="1"
          textAlign="right"
        >
          {value}
        </Text>
      </HStack>
    </Box>
  );
}


export default StatsPanel;
