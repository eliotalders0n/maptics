import { Box, VStack, HStack, Text, IconButton, Divider } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { zambiaStats, provinceStatsMap, ProvinceStats } from '@/3d/aggregateData';
import { formatNumber } from '@/3d/provinceData';

/**
 * ZambiaLens 3D — Primary Stats Panel (Right Sidebar)
 *
 * Primary sidebar displaying priority statistics on electoral, economic, and political domains.
 * Displays national stats by default, switches to province stats on selection.
 * Features minimal infographic-style design with large bold numbers.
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
                    fontSize="2xs"
                    fontWeight="600"
                    color="rgba(44, 59, 77, 0.5)"
                    letterSpacing="wider"
                    textTransform="uppercase"
                    mb={2}
                  >
                    {isNational ? 'National Overview' : 'Province'}
                  </Text>
                  <Text
                    fontSize="lg"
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

// National metrics component - Electoral, Economic & Political focus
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
      {/* ELECTORAL DOMAIN */}
      <Box mb={2}>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Electoral Domain
        </Text>
        <VStack align="stretch" spacing={0}>
          <BigStatRow
            label="Registered Voters"
            value={formatNumber(zambiaStats.totalPopulation * 0.65)}
          />
          <BigStatRow
            label="Voter Turnout"
            value="68.2%"
            accent
          />
          <BigStatRow
            label="Provinces"
            value={zambiaStats.provinces.toString()}
          />
        </VStack>
      </Box>

      <Divider my={6} opacity={0.1} />

      {/* ECONOMIC DOMAIN */}
      <Box mb={2}>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Economic Domain
        </Text>
        <VStack align="stretch" spacing={0}>
          <BigStatRow
            label="GDP"
            value={`$${formatNumber(zambiaStats.totalGDP)}M`}
            accent
          />
          <BigStatRow
            label="GDP Growth"
            value={`${zambiaStats.gdpGrowth}%`}
          />
          <BigStatRow
            label="Mining Contribution"
            value={`${zambiaStats.miningContribution}%`}
            accent
          />
          <BigStatRow
            label="Agriculture Contribution"
            value={`${zambiaStats.agricultureContribution}%`}
          />
          <BigStatRow
            label="Urbanization Rate"
            value={`${zambiaStats.urbanizationRate}%`}
          />
        </VStack>
      </Box>

      <Divider my={6} opacity={0.1} />

      {/* POLITICAL DOMAIN */}
      <Box>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Political Domain
        </Text>
        <VStack align="stretch" spacing={0}>
          <BigStatRow
            label="Government Regions"
            value={zambiaStats.provinces.toString()}
          />
          <BigStatRow
            label="Total Population"
            value={formatNumber(zambiaStats.totalPopulation)}
            accent
          />
          <BigStatRow
            label="Literacy Rate"
            value={`${zambiaStats.literacyRate}%`}
          />
          <BigStatRow
            label="Cities & Towns"
            value={zambiaStats.cities.toString()}
          />
        </VStack>
      </Box>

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

// Province metrics component - Electoral, Economic & Political focus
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
      {/* ELECTORAL DOMAIN */}
      <Box mb={2}>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Electoral Domain
        </Text>
        <VStack align="stretch" spacing={0}>
          <BigStatRow
            label="Population"
            value={formatNumber(stats.population)}
          />
          <BigStatRow
            label="Literacy Rate"
            value={`${stats.literacy}%`}
            accent
          />
        </VStack>
      </Box>

      <Divider my={6} opacity={0.1} />

      {/* ECONOMIC DOMAIN */}
      <Box mb={2}>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Economic Domain
        </Text>
        <VStack align="stretch" spacing={0}>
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
            label="Area"
            value={`${formatNumber(stats.area)} km²`}
          />
        </VStack>

        {/* Economic Sectors */}
        <Box mt={4} pt={4} borderTop="1px solid rgba(44, 59, 77, 0.06)">
          <Text fontSize="2xs" fontWeight="600" color="rgba(44, 59, 77, 0.5)" mb={3} letterSpacing="wider" textTransform="uppercase">
            Economic Sectors
          </Text>
          <VStack align="stretch" spacing={2}>
            {stats.mainSectors.map((sector) => (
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
      </Box>

      <Divider my={6} opacity={0.1} />

      {/* POLITICAL DOMAIN */}
      <Box>
        <Text fontSize="2xs" fontWeight="700" color="rgba(44, 59, 77, 0.4)" letterSpacing="wider" textTransform="uppercase" mb={3}>
          Political Domain
        </Text>
        <VStack align="stretch" spacing={0}>
          <BigStatRow
            label="Urbanization"
            value={`${stats.urbanization}%`}
          />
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
      py={3}
      borderBottom="1px solid rgba(44, 59, 77, 0.06)"
    >
      <HStack justify="space-between" align="baseline" gap={3}>
        <Text
          fontSize="2xs"
          fontWeight="600"
          color="rgba(44, 59, 77, 0.5)"
          letterSpacing="wider"
          textTransform="uppercase"
          flexShrink={0}
        >
          {label}
        </Text>
        <Text
          fontSize="2xl"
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
