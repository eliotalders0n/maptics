import { Box, Heading, Text, HStack, SimpleGrid, Alert, AlertIcon } from "@chakra-ui/react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import { useDataLayout } from "@/components/domain";
import { FilterBar } from "@/components/filters";
import { useFilteredEconomicData } from "@/hooks/useFilteredData";
import {
  AnimatedStatCard,
  AnimatedDataCard,
  StatCardSkeleton,
  SidebarStat,
  SidebarSection,
  SidebarFooter
} from "@/components/ui";
import {
  pageHeaderEntry,
  sidebarStagger,
  mineralChipEntry,
  mineralChipHover,
  mineralChipsStagger,
  statCardsStagger,
  dataCardsStagger,
  errorAlertEntry
} from "@/components/motion";

// Memoized header
const PageHeader = memo(function PageHeader() {
  return (
    <motion.div
      variants={pageHeaderEntry}
      initial="hidden"
      animate="visible"
    >
      <Box>
        <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={2} letterSpacing="0.5px">
          DOMAIN
        </Text>
        <Heading fontSize="5xl" fontWeight="700" color="#2D2D2D" mb={4}>
          Economic
        </Heading>
        <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
          Comprehensive economic data including special economic zones, mining operations,
          energy infrastructure, and industrial development across all provinces.
        </Text>
      </Box>
    </motion.div>
  );
});

// Memoized mineral chip
const MineralChip = memo(function MineralChip({
  mineral,
  count
}: {
  mineral: string;
  count: number;
}) {
  return (
    <motion.div
      layout
      layoutId={`mineral-${mineral}`}
      variants={mineralChipEntry}
      {...mineralChipHover}
    >
      <Box bg="white" px={4} py={3} cursor="default">
        <Text fontSize="sm" fontWeight="600" color="#2D2D2D">{mineral}</Text>
        <motion.div
          key={count}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">{count} sites</Text>
        </motion.div>
      </Box>
    </motion.div>
  );
});

// Memoized minerals section
const MineralsSection = memo(function MineralsSection({
  byMineral
}: {
  byMineral: Record<string, number>;
}) {
  const minerals = Object.entries(byMineral);
  if (minerals.length === 0) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, rotateX: 10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Box mb={8}>
        <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
          MINERALS
        </Text>
        <LayoutGroup id="minerals">
          <motion.div
            variants={mineralChipsStagger}
            initial="hidden"
            animate="visible"
          >
            <HStack spacing={4} flexWrap="wrap">
              <AnimatePresence mode="popLayout">
                {minerals.map(([mineral, count]) => (
                  <MineralChip key={mineral} mineral={mineral} count={count} />
                ))}
              </AnimatePresence>
            </HStack>
          </motion.div>
        </LayoutGroup>
      </Box>
    </motion.div>
  );
});

// Memoized stats grid
const StatsGrid = memo(function StatsGrid({
  mining,
  energy,
  zones,
  formatNumber
}: {
  mining: { totalMines: number; operational: number };
  energy: { totalCapacity: number; totalFacilities: number };
  zones: { totalZones: number; totalArea: number };
  formatNumber: (n: number) => string;
}) {
  return (
    <LayoutGroup id="economic-stats">
      <motion.div
        variants={statCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
          <AnimatedStatCard
            label="MINING SITES"
            value={mining.totalMines}
            helpText={`${mining.operational} operational`}
            delay={0}
          />
          <AnimatedStatCard
            label="ENERGY CAPACITY"
            value={energy.totalCapacity}
            helpText={`MW from ${energy.totalFacilities} facilities`}
            format={formatNumber}
            delay={0.12}
          />
          <AnimatedStatCard
            label="ECONOMIC ZONES"
            value={zones.totalZones}
            helpText={`${formatNumber(zones.totalArea)} hectares`}
            delay={0.24}
          />
        </SimpleGrid>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized data breakdown
const DataBreakdown = memo(function DataBreakdown({
  mining,
  energy,
  zones,
  formatNumber
}: {
  mining: { totalMines: number; byMineral: Record<string, number> };
  energy: { totalFacilities: number; totalCapacity: number; byType: Record<string, number> };
  zones: { totalZones: number; totalArea: number };
  formatNumber: (n: number) => string;
}) {
  return (
    <LayoutGroup id="economic-data">
      <motion.div
        variants={dataCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <Box>
          <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
            DATA BREAKDOWN
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <AnimatedDataCard
              title="Mining Operations"
              description={`${mining.totalMines} mining sites with ${Object.keys(mining.byMineral).length} mineral types`}
              isHighlighted
              delay={0.5}
            />
            <AnimatedDataCard
              title="Energy Infrastructure"
              description={`${energy.totalFacilities} facilities with ${energy.totalCapacity.toFixed(0)} MW capacity`}
              delay={0.58}
            />
            <AnimatedDataCard
              title="Special Economic Zones"
              description={`${zones.totalZones} zones covering ${formatNumber(zones.totalArea)} hectares`}
              delay={0.66}
            />
            <AnimatedDataCard
              title="Energy Types"
              description={`${Object.keys(energy.byType).length} different energy facility types`}
              delay={0.74}
            />
          </SimpleGrid>
        </Box>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized right sidebar
const RightSidebar = memo(function RightSidebar({
  stats,
  formatNumber
}: {
  stats: {
    mining: { totalMines: number; operational: number };
    energy: { totalFacilities: number; totalCapacity: number };
    zones: { totalZones: number; totalArea: number };
  };
  formatNumber: (n: number) => string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={sidebarStagger}
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}
    >
      <LayoutGroup id="economic-sidebar">
        <SidebarSection title="MINING">
          <SidebarStat label="Total Sites" value={stats.mining.totalMines} delay={0} />
          <SidebarStat label="Operational" value={stats.mining.operational} delay={0.1} />
        </SidebarSection>

        <SidebarSection title="ENERGY">
          <SidebarStat label="Facilities" value={stats.energy.totalFacilities} delay={0} />
          <SidebarStat label="Capacity" value={`${stats.energy.totalCapacity.toFixed(0)} MW`} delay={0.1} />
        </SidebarSection>

        <SidebarSection title="ECONOMIC ZONES">
          <SidebarStat label="Total Zones" value={stats.zones.totalZones} delay={0} />
          <SidebarStat label="Total Area" value={`${formatNumber(stats.zones.totalArea)} ha`} delay={0.1} />
        </SidebarSection>

        <SidebarFooter label="Last Updated" value="February 2026" />
      </LayoutGroup>
    </motion.div>
  );
});

export default function EconomicData() {
  const { stats, loading, error, filterOptions } = useFilteredEconomicData();
  const { setRightSidebar } = useDataLayout();

  const formatNumber = useMemo(() => (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  }, []);

  // Update right sidebar when stats change
  useEffect(() => {
    if (stats) {
      setRightSidebar(<RightSidebar stats={stats} formatNumber={formatNumber} />);
    } else {
      setRightSidebar(null);
    }
    return () => setRightSidebar(null);
  }, [stats, formatNumber, setRightSidebar]);

  return (
    <>
      <PageHeader />

      <FilterBar domain="economic" filterOptions={filterOptions} />

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </SimpleGrid>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          variants={errorAlertEntry}
          initial="hidden"
          animate="visible"
        >
          <Alert status="error" borderRadius="none">
            <AlertIcon />
            {error}
          </Alert>
        </motion.div>
      )}

      {!loading && !error && stats && (
        <>
          <StatsGrid
            mining={stats.mining}
            energy={stats.energy}
            zones={stats.zones}
            formatNumber={formatNumber}
          />
          <MineralsSection byMineral={stats.mining.byMineral} />
          <DataBreakdown
            mining={stats.mining}
            energy={stats.energy}
            zones={stats.zones}
            formatNumber={formatNumber}
          />
        </>
      )}
    </>
  );
}
