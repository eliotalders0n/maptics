import { Box, Text, VStack, HStack, Spinner } from "@chakra-ui/react";
import type { DataStats } from "@/services/dataService";

interface RightSidebarProps {
  stats: DataStats | null;
  loading: boolean;
}

export function RightSidebar({ stats, loading }: RightSidebarProps) {
  return (
    <VStack
      w="280px"
      h="100%"
      bg="transparent"
      pt={12}
      px={6}
      align="stretch"
      spacing={8}
      borderLeft="1px solid"
      borderColor="rgba(0, 0, 0, 0.05)"
      position="relative"
      overflowY="auto"
      css={{
        '&::-webkit-scrollbar': {
          width: '4px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '10px',
        },
      }}
    >
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" h="100%">
          <Spinner size="lg" color="#2D2D2D" />
        </Box>
      ) : stats ? (
        <>
          {/* Overview */}
          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              OVERVIEW
            </Text>
            <VStack align="stretch" spacing={3}>
              <Box>
                <Text fontSize="2xl" fontWeight="700" color="#2D2D2D">
                  {stats.provinces.totalProvinces}
                </Text>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">
                  Provinces
                </Text>
              </Box>
              <Box>
                <Text fontSize="2xl" fontWeight="700" color="#2D2D2D">
                  {(stats.cities.totalPopulation / 1000000).toFixed(1)}M
                </Text>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">
                  Total Population
                </Text>
              </Box>
            </VStack>
          </Box>

          {/* Electoral Stats */}
          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              ELECTORAL
            </Text>
            <VStack align="stretch" spacing={2}>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Registered Voters</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {(stats.electoral.totalRegisteredVoters / 1000000).toFixed(1)}M
                </Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Avg Turnout</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.electoral.averageTurnout.toFixed(1)}%
                </Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Constituencies</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.electoral.totalConstituencies}
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Economic Stats */}
          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              ECONOMIC
            </Text>
            <VStack align="stretch" spacing={2}>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Economic Zones</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.economicZones.totalZones}
                </Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Total Area</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.economicZones.totalArea.toLocaleString()} ha
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Political Stats */}
          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              POLITICAL
            </Text>
            <VStack align="stretch" spacing={2}>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Provinces</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.provinces.totalProvinces}
                </Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Institutions</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.political.totalInstitutions}
                </Text>
              </HStack>
              <HStack justify="space-between">
                <Text fontSize="sm" color="#2D2D2D">Provincial Capitals</Text>
                <Text fontSize="sm" fontWeight="700" color="#2D2D2D">
                  {stats.political.provincialCapitals}
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Footer */}
          <Box mt="auto" pt={8} borderTop="1px solid" borderColor="rgba(0, 0, 0, 0.1)">
            <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" textAlign="center" mb={1}>
              Data Last Updated
            </Text>
            <Text fontSize="sm" fontWeight="600" color="#2D2D2D" textAlign="center" mb={4}>
              February 2026
            </Text>
            <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" textAlign="center" mb={2}>
              Created by
            </Text>
            <Text fontSize="sm" fontWeight="600" color="#2D2D2D" textAlign="center">
              Appfusion Studio Limited
            </Text>
            <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" textAlign="center" mt={1}>
              with Love
            </Text>
          </Box>
        </>
      ) : (
        <Box textAlign="center" py={8}>
          <Text fontSize="sm" color="rgba(0, 0, 0, 0.5)">
            No data available
          </Text>
        </Box>
      )}
    </VStack>
  );
}
