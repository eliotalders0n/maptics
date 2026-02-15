import { Box, Heading, Text, HStack, SimpleGrid, Alert, AlertIcon } from "@chakra-ui/react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import { useDataLayout } from "@/components/domain";
import { FilterBar } from "@/components/filters";
import { useFilteredPoliticalData } from "@/hooks/useFilteredData";
import { useFilterStore } from "@/state/filterStore";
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
  provinceChipEntry,
  provinceChipHover,
  provinceGridStagger,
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
          Political
        </Heading>
        <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
          Comprehensive political and administrative data including government institutions,
          provincial boundaries, and administrative centers across all regions.
        </Text>
      </Box>
    </motion.div>
  );
});

// Memoized province chip
const ProvinceChip = memo(function ProvinceChip({
  name,
  isSelected
}: {
  name: string;
  isSelected: boolean;
}) {
  return (
    <motion.div
      layout
      layoutId={`province-chip-${name}`}
      variants={provinceChipEntry}
      {...provinceChipHover}
    >
      <Box
        bg={isSelected ? "#2D2D2D" : "white"}
        color={isSelected ? "white" : "#2D2D2D"}
        px={4}
        py={3}
        cursor="default"
        transition="all 0.25s"
      >
        <Text fontSize="sm" fontWeight="600">{name}</Text>
      </Box>
    </motion.div>
  );
});

// Memoized provinces section
const ProvincesSection = memo(function ProvincesSection({
  provinceNames,
  selectedProvinces
}: {
  provinceNames: string[];
  selectedProvinces: string[];
}) {
  if (provinceNames.length === 0) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, duration: 0.5 }}
    >
      <Box>
        <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
          PROVINCES
        </Text>
        <LayoutGroup id="provinces">
          <motion.div
            variants={provinceGridStagger}
            initial="hidden"
            animate="visible"
          >
            <HStack spacing={4} flexWrap="wrap">
              <AnimatePresence mode="popLayout">
                {provinceNames.map((name) => (
                  <ProvinceChip
                    key={name}
                    name={name}
                    isSelected={selectedProvinces.includes(name)}
                  />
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
  totalProvinces,
  totalInstitutions,
  provincialCapitals
}: {
  totalProvinces: number;
  totalInstitutions: number;
  provincialCapitals: number;
}) {
  return (
    <LayoutGroup id="political-stats">
      <motion.div
        variants={statCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
          <AnimatedStatCard
            label="PROVINCES"
            value={totalProvinces}
            helpText="Administrative regions"
            delay={0}
          />
          <AnimatedStatCard
            label="INSTITUTIONS"
            value={totalInstitutions}
            helpText="Government facilities"
            delay={0.12}
          />
          <AnimatedStatCard
            label="PROVINCIAL CAPITALS"
            value={provincialCapitals}
            helpText="Regional headquarters"
            delay={0.24}
          />
        </SimpleGrid>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized data breakdown
const DataBreakdown = memo(function DataBreakdown({
  totalProvinces,
  totalInstitutions,
  provincialCapitals,
  typesCount
}: {
  totalProvinces: number;
  totalInstitutions: number;
  provincialCapitals: number;
  typesCount: number;
}) {
  return (
    <LayoutGroup id="political-data">
      <motion.div
        variants={dataCardsStagger}
        initial="hidden"
        animate="visible"
      >
        <Box mb={8}>
          <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
            DATA BREAKDOWN
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <AnimatedDataCard
              title="Provincial Boundaries"
              description={`${totalProvinces} provinces with administrative boundaries`}
              isHighlighted
              delay={0.4}
            />
            <AnimatedDataCard
              title="Government Institutions"
              description={`${totalInstitutions} facilities across ${typesCount} categories`}
              delay={0.48}
            />
            <AnimatedDataCard
              title="Administrative Centers"
              description={`${provincialCapitals} provincial government headquarters`}
              delay={0.56}
            />
            <AnimatedDataCard
              title="Institution Types"
              description={`${typesCount} categories of government facilities`}
              delay={0.64}
            />
          </SimpleGrid>
        </Box>
      </motion.div>
    </LayoutGroup>
  );
});

// Memoized right sidebar
const RightSidebar = memo(function RightSidebar({
  stats
}: {
  stats: {
    totalProvinces: number;
    totalInstitutions: number;
    provincialCapitals: number;
    byType: Record<string, number>;
  };
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={sidebarStagger}
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}
    >
      <LayoutGroup id="political-sidebar">
        <SidebarSection title="FILTERED RESULTS">
          <SidebarStat label="Provinces" value={stats.totalProvinces} delay={0} />
          <SidebarStat label="Institutions" value={stats.totalInstitutions} delay={0.1} />
          <SidebarStat label="Provincial Capitals" value={stats.provincialCapitals} delay={0.2} />
        </SidebarSection>

        <AnimatePresence mode="popLayout">
          {Object.keys(stats.byType).length > 0 && (
            <SidebarList
              title="BY TYPE"
              items={stats.byType}
              formatLabel={(label) => label.replace(/_/g, ' ')}
              maxHeight="200px"
            />
          )}
        </AnimatePresence>

        <SidebarFooter label="Last Updated" value="February 2026" />
      </LayoutGroup>
    </motion.div>
  );
});

export default function PoliticalData() {
  const { stats, loading, error, filterOptions } = useFilteredPoliticalData();
  const { selectedProvinces } = useFilterStore();
  const { setRightSidebar } = useDataLayout();

  // Update right sidebar when stats change
  useEffect(() => {
    if (stats) {
      setRightSidebar(<RightSidebar stats={stats} />);
    } else {
      setRightSidebar(null);
    }
    return () => setRightSidebar(null);
  }, [stats, setRightSidebar]);

  return (
    <>
      <PageHeader />

      <FilterBar domain="political" filterOptions={filterOptions} />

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
            totalProvinces={stats.totalProvinces}
            totalInstitutions={stats.totalInstitutions}
            provincialCapitals={stats.provincialCapitals}
          />
          <DataBreakdown
            totalProvinces={stats.totalProvinces}
            totalInstitutions={stats.totalInstitutions}
            provincialCapitals={stats.provincialCapitals}
            typesCount={Object.keys(stats.byType).length}
          />
          <ProvincesSection
            provinceNames={stats.provinceNames}
            selectedProvinces={selectedProvinces}
          />
        </>
      )}
    </>
  );
}
