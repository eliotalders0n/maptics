import { Box, Heading, Text, SimpleGrid, Alert, AlertIcon } from "@chakra-ui/react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import { useDataLayout } from "@/components/domain";
import { FilterBar } from "@/components/filters";
import { useFilteredElectoralData } from "@/hooks/useFilteredData";
import {
  AnimatedStatCard,
  AnimatedDataCard,
  StatCardSkeleton,
  SidebarStat,
  SidebarSection,
  SidebarList,
  SidebarFooter
} from "@/components/ui";
import {
  pageHeaderEntry,
  sidebarStagger,
  statCardsStagger,
  dataCardsStagger,
  errorAlertEntry
} from "@/components/motion";

// Memoized header - never re-renders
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
          Electoral
        </Heading>
        <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
          Comprehensive electoral data including constituency boundaries, voter registration,
          and election results. Analyze voting patterns and democratic participation across all regions.
        </Text>
      </Box>
    </motion.div>
  );
});

// Memoized stats grid - only re-renders when stats change
const StatsGrid = memo(function StatsGrid({
  stats,
  formatNumber
}: {
  stats: { totalConstituencies: number; totalRegisteredVoters: number; averageTurnout: number };
  formatNumber: (n: number) => string;
}) {
  return (
    <LayoutGroup id="electoral-stats">
      <motion.div
        variants={statCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
          <AnimatedStatCard
            label="CONSTITUENCIES"
            value={stats.totalConstituencies}
            helpText="Matching filters"
            delay={0}
          />
          <AnimatedStatCard
            label="REGISTERED VOTERS"
            value={stats.totalRegisteredVoters}
            helpText="In selected areas"
            format={formatNumber}
            delay={0.12}
          />
          <AnimatedStatCard
            label="AVG VOTER TURNOUT"
            value={stats.averageTurnout}
            helpText="Average participation"
            format={(n) => `${n.toFixed(1)}%`}
            delay={0.24}
          />
        </SimpleGrid>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized data breakdown - only re-renders when relevant data changes
const DataBreakdown = memo(function DataBreakdown({
  totalConstituencies,
  totalRegisteredVoters,
  averageTurnout,
  patternsCount,
  formatNumber
}: {
  totalConstituencies: number;
  totalRegisteredVoters: number;
  averageTurnout: number;
  patternsCount: number;
  formatNumber: (n: number) => string;
}) {
  return (
    <LayoutGroup id="electoral-data">
      <motion.div
        variants={dataCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <Box>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
          >
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
              DATA BREAKDOWN
            </Text>
          </motion.div>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <AnimatedDataCard
              title="Constituency Boundaries"
              description={`${totalConstituencies} constituencies with geographic boundaries`}
              isHighlighted
              delay={0.4}
            />
            <AnimatedDataCard
              title="Voter Registration"
              description={`${formatNumber(totalRegisteredVoters)} registered voters tracked`}
              delay={0.48}
            />
            <AnimatedDataCard
              title="Voter Turnout Analysis"
              description={`Average turnout of ${averageTurnout.toFixed(1)}% across filtered constituencies`}
              delay={0.56}
            />
            <AnimatedDataCard
              title="Voting Patterns"
              description={`${patternsCount} distinct voting patterns identified`}
              delay={0.64}
            />
          </SimpleGrid>
        </Box>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized right sidebar - only affected parts re-render
const RightSidebar = memo(function RightSidebar({
  stats,
  formatNumber
}: {
  stats: {
    totalConstituencies: number;
    totalRegisteredVoters: number;
    averageTurnout: number;
    byPattern: Record<string, number>;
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
      <LayoutGroup id="electoral-sidebar">
        <SidebarSection title="FILTERED RESULTS">
          <SidebarStat label="Constituencies" value={stats.totalConstituencies} delay={0} />
          <SidebarStat label="Registered Voters" value={formatNumber(stats.totalRegisteredVoters)} delay={0.1} />
          <SidebarStat label="Avg Turnout" value={`${stats.averageTurnout.toFixed(1)}%`} delay={0.2} />
        </SidebarSection>

        <AnimatePresence mode="popLayout">
          {Object.keys(stats.byPattern).length > 0 && (
            <SidebarList
              title="VOTING PATTERNS"
              items={stats.byPattern}
              formatLabel={(label) => label.charAt(0).toUpperCase() + label.slice(1)}
            />
          )}
        </AnimatePresence>

        <SidebarFooter label="Last Updated" value="February 2026" />
      </LayoutGroup>
    </motion.div>
  );
});

export default function ElectoralData() {
  const { stats, loading, error, filterOptions } = useFilteredElectoralData();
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

      <FilterBar domain="electoral" filterOptions={filterOptions} />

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
          <StatsGrid stats={stats} formatNumber={formatNumber} />
          <DataBreakdown
            totalConstituencies={stats.totalConstituencies}
            totalRegisteredVoters={stats.totalRegisteredVoters}
            averageTurnout={stats.averageTurnout}
            patternsCount={Object.keys(stats.byPattern).length}
            formatNumber={formatNumber}
          />
        </>
      )}
    </>
  );
}
