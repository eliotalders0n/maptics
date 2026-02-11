import { Box, Heading, Text, VStack, HStack, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Spinner, Alert, AlertIcon } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { dataService } from "@/services/dataService";

export default function PopulationData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalCities: 0,
    totalPopulation: 0,
    byProvince: {} as Record<string, number>
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const allStats = await dataService.getStats();
        setStats(allStats.cities);
      } catch (err) {
        setError("Failed to load population data. Please try again later.");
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

  const formatPopulation = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toString();
  };

  const provinces = Object.keys(stats.byProvince).sort((a, b) => stats.byProvince[b] - stats.byProvince[a]);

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
              <Box
                py={4}
                px={4}
                fontSize="md"
                fontWeight="600"
                color="white"
                bg="#2D2D2D"
                cursor="pointer"
              >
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
              <Box as={Link} to="/data/energy" py={4} px={4} fontSize="md" fontWeight="500" color="#2D2D2D" bg="transparent" _hover={{ bg: "rgba(0, 0, 0, 0.05)" }} cursor="pointer">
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
                Population & Demographics
              </Heading>
              <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
                Comprehensive demographic data including population distribution, density patterns, and growth rates.
                Analyze census information, urbanization trends, and migration patterns across all provinces.
              </Text>
            </Box>

            {loading && (
              <Box textAlign="center" py={12}>
                <Spinner size="xl" color="#2D2D2D" thickness="4px" />
                <Text mt={4} color="rgba(0, 0, 0, 0.6)">Loading population data...</Text>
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
                        TRACKED POPULATION
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {formatPopulation(stats.totalPopulation)}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        In {stats.totalCities} cities/towns
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        CITIES & TOWNS
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {stats.totalCities}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Major settlements
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        PROVINCES COVERED
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {Object.keys(stats.byProvince).length}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Full coverage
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
                        City & Town Locations
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.totalCities} settlements with population data and GPS coordinates
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Population Distribution
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {formatPopulation(stats.totalPopulation)} people tracked across {Object.keys(stats.byProvince).length} provinces
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Urban Centers
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        Major cities and towns with detailed demographic information
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Provincial Coverage
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        Complete coverage across all {Object.keys(stats.byProvince).length} provinces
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
              BY PROVINCE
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
              <Box
                py={3}
                px={4}
                bg="#2D2D2D"
                fontSize="sm"
                fontWeight="500"
                color="white"
                cursor="pointer"
                display="flex"
                justifyContent="space-between"
              >
                <Text>All Provinces</Text>
                <Text>{Object.keys(stats.byProvince).filter(p => p !== 'Unknown').length}</Text>
              </Box>
              {loading ? (
                <Box py={3} px={4} textAlign="center">
                  <Spinner size="sm" />
                </Box>
              ) : (
                provinces.filter(p => p !== 'Unknown').map((province) => (
                  <Box
                    key={province}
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
                    <Text>{province}</Text>
                    <Text color="rgba(0, 0, 0, 0.5)">{stats.byProvince[province]} cities</Text>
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
