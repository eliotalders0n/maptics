import { Box, Heading, Text, VStack, HStack, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Spinner, Alert, AlertIcon } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { dataService } from "@/services/dataService";

export default function EnergyData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalFacilities: 0,
    totalCapacity: 0,
    byType: {} as Record<string, number>,
    byProvince: {} as Record<string, number>
  });
  const [rawData, setRawData] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const allStats = await dataService.getStats();
        setStats(allStats.energy);
        const data = await dataService.getEnergyData();
        setRawData(data.features);
      } catch (err) {
        setError("Failed to load energy data. Please try again later.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
  const day = today.getDate();
  const monthName = today.toLocaleDateString('en-US', { month: 'long' });
  const year = today.getFullYear();

  const formatCapacity = (mw: number) => {
    if (mw >= 1000) return `${(mw / 1000).toFixed(1)}GW`;
    return `${mw.toFixed(0)}MW`;
  };

  // Calculate renewable percentage
  const renewableTypes = ['hydroelectric', 'solar', 'wind'];
  const renewableFacilities = rawData.filter(f =>
    renewableTypes.includes(f.properties.type?.toLowerCase())
  ).length;
  const renewablePercentage = stats.totalFacilities > 0
    ? ((renewableFacilities / stats.totalFacilities) * 100).toFixed(0)
    : 0;

  const energyTypes = Object.keys(stats.byType).sort((a, b) => stats.byType[b] - stats.byType[a]);

  return (
    <Box minH="100vh" bg="#efefef">
      {/* Top Bar */}
      <HStack
        justify="space-between"
        px={8}
        py={6}
        borderBottom="1px solid"
        borderColor="rgba(0, 0, 0, 0.1)"
      >
        <HStack spacing={6} fontSize="2xl" fontWeight="600" color="#2D2D2D">
          <Text>{dayName}</Text>
          <Box w="40px" h="2px" bg="#2D2D2D" />
          <Text>{day} {monthName}</Text>
        </HStack>
        <Text fontSize="2xl" fontWeight="600" color="#2D2D2D">
          {year}
        </Text>
      </HStack>

      <HStack align="start" spacing={0} h="calc(100vh - 90px)">
        {/* Left Sidebar */}
        <VStack
          w="280px"
          h="100%"
          bg="transparent"
          pt={12}
          px={6}
          align="stretch"
          spacing={8}
          borderRight="1px solid"
          borderColor="rgba(0, 0, 0, 0.05)"
        >
          <Box
            as={Link}
            to="/"
            py={4}
            px={4}
            fontSize="md"
            fontWeight="500"
            color="#2D2D2D"
            bg="transparent"
            _hover={{ bg: "rgba(0, 0, 0, 0.05)" }}
            cursor="pointer"
            transition="all 0.2s"
          >
            ← Back to Home
          </Box>

          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              Data Sections
            </Text>
            <VStack align="stretch" spacing={0}>
              <Box as={Link} to="/data/mining" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Mining
              </Box>
              <Box as={Link} to="/data/population" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Population
              </Box>
              <Box as={Link} to="/data/healthcare" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Healthcare
              </Box>
              <Box as={Link} to="/data/politics" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Politics
              </Box>
              <Box as={Link} to="/data/infrastructure" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Infrastructure
              </Box>
              <Box as={Link} to="/data/agriculture" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
                Agriculture
              </Box>
              <Box
                py={4}
                px={4}
                fontSize="md"
                fontWeight="600"
                color="white"
                bg="#2D2D2D"
                cursor="pointer"
              >
                Energy
              </Box>
            </VStack>
          </Box>
        </VStack>

        {/* Center Content */}
        <Box flex="1" h="100%" overflowY="auto" p={12}>
          <VStack align="stretch" spacing={8} maxW="1000px" mx="auto">
            <Box>
              <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={2} letterSpacing="0.5px">
                DATA SECTION
              </Text>
              <Heading fontSize="5xl" fontWeight="700" color="#2D2D2D" mb={4}>
                Energy & Power
              </Heading>
              <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
                Comprehensive energy infrastructure data including power generation facilities, grid distribution networks, and renewable energy sources.
                Track electricity access, analyze capacity constraints, and monitor energy transition initiatives.
              </Text>
            </Box>

            {loading && (
              <Box textAlign="center" py={12}>
                <Spinner size="xl" color="#2D2D2D" thickness="4px" />
                <Text mt={4} color="rgba(0, 0, 0, 0.6)">Loading energy data...</Text>
              </Box>
            )}

            {error && (
              <Alert status="error" borderRadius="none">
                <AlertIcon />
                {error}
              </Alert>
            )}

            {!loading && !error && (
              <>
                {/* Stats Grid */}
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        INSTALLED CAPACITY
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {formatCapacity(stats.totalCapacity)}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Total generation
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        POWER FACILITIES
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {stats.totalFacilities}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Generation sites
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        RENEWABLE FACILITIES
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {renewablePercentage}%
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Mainly hydropower
                      </StatHelpText>
                    </Stat>
                  </Box>
                </SimpleGrid>
              </>
            )}

            {!loading && !error && (
              <>
                {/* Data Categories */}
                <Box>
                  <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
                    AVAILABLE DATASETS
                  </Text>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="#2D2D2D">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Power Generation Sites
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.totalFacilities} facilities with {formatCapacity(stats.totalCapacity)} total capacity
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Energy Types
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {Object.keys(stats.byType).length} types including hydroelectric, solar, and thermal
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Renewable Energy
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {renewablePercentage}% of facilities are renewable energy sources
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Provincial Distribution
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        Power generation across {Object.keys(stats.byProvince).length} provinces
                      </Text>
                    </Box>
                  </SimpleGrid>
                </Box>
              </>
            )}

            {/* View 3D Map Button */}
            <Box>
              <Box
                as={Link}
                to="/map"
                display="inline-block"
                py={5}
                px={12}
                bg="#2D2D2D"
                color="white"
                fontSize="md"
                fontWeight="600"
                _hover={{ bg: "#1A1A1A" }}
                transition="all 0.2s"
              >
                View on 3D Map
              </Box>
            </Box>
          </VStack>
        </Box>

        {/* Right Sidebar */}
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
          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
              FILTERS
            </Text>
            <VStack
              align="stretch"
              spacing={2}
              maxH="300px"
              overflowY="auto"
              css={{
                '&::-webkit-scrollbar': {
                  width: '3px',
                },
                '&::-webkit-scrollbar-track': {
                  background: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: 'rgba(0, 0, 0, 0.15)',
                  borderRadius: '10px',
                },
              }}
            >
              <Box py={3} px={4} bg="#2D2D2D" fontSize="sm" fontWeight="500" color="white" cursor="pointer">
                All Sources ({stats.totalFacilities})
              </Box>
              {loading ? (
                <Box py={3} px={4} textAlign="center">
                  <Spinner size="sm" />
                </Box>
              ) : (
                energyTypes.slice(0, 6).map((type) => (
                  <Box
                    key={type}
                    py={3}
                    px={4}
                    bg="rgba(0, 0, 0, 0.08)"
                    fontSize="sm"
                    fontWeight="500"
                    color="#2D2D2D"
                    cursor="pointer"
                    _hover={{ bg: "rgba(0, 0, 0, 0.12)" }}
                    display="flex"
                    justifyContent="space-between"
                  >
                    <Text textTransform="capitalize">{type}</Text>
                    <Text color="rgba(0, 0, 0, 0.5)">{stats.byType[type]}</Text>
                  </Box>
                ))
              )}
            </VStack>
          </Box>

          <Box mt="auto">
            <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" mb={2}>
              Last Updated
            </Text>
            <Text fontSize="sm" fontWeight="600" color="#2D2D2D">
              February 2026
            </Text>
          </Box>
        </VStack>
      </HStack>
    </Box>
  );
}
