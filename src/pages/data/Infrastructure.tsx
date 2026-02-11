import { Box, Heading, Text, VStack, HStack, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Spinner, Alert, AlertIcon } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { dataService } from "@/services/dataService";

export default function InfrastructureData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalFacilities: 0,
    borderCrossings: 0,
    railways: 0,
    bridges: 0
  });
  const [rawData, setRawData] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const allStats = await dataService.getStats();
        setStats(allStats.transportation);
        const data = await dataService.getTransportationData();
        setRawData(data.features);
      } catch (err) {
        setError("Failed to load infrastructure data. Please try again later.");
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

  const facilityTypes = rawData.reduce((acc, feature) => {
    const type = feature.properties.type;
    if (type) {
      acc[type] = (acc[type] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedTypes = Object.keys(facilityTypes).sort((a, b) => facilityTypes[b] - facilityTypes[a]);

  const formatTypeName = (type: string): string => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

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
              <Box
                py={4}
                px={4}
                fontSize="md"
                fontWeight="600"
                color="white"
                bg="#2D2D2D"
                cursor="pointer"
              >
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
                Infrastructure & Transport
              </Heading>
              <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
                Comprehensive data on transportation networks, public facilities, and built infrastructure.
                Track road conditions, bridge locations, and analyze connectivity patterns across the country.
              </Text>
            </Box>

            {loading && (
              <Box textAlign="center" py={12}>
                <Spinner size="xl" color="#2D2D2D" thickness="4px" />
                <Text mt={4} color="rgba(0, 0, 0, 0.6)">Loading infrastructure data...</Text>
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
                        TOTAL FACILITIES
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {stats.totalFacilities}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Transport infrastructure
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        BORDER CROSSINGS
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {stats.borderCrossings}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        International borders
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        RAILWAY STATIONS
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {stats.railways}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Rail network nodes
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
                        Transportation Facilities
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.totalFacilities} facilities including stations, crossings, and bridges
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Border Infrastructure
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.borderCrossings} international border crossing points mapped
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Railway Network
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.railways} railway stations across TAZARA and Zambia Railways
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Bridge Infrastructure
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {stats.bridges} major bridges and structural crossings documented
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
              BY FACILITY TYPE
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
                <Text>All Facilities</Text>
                <Text>{stats.totalFacilities}</Text>
              </Box>
              {loading ? (
                <Box py={3} px={4} textAlign="center">
                  <Spinner size="sm" />
                </Box>
              ) : (
                sortedTypes.map((type) => (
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
                    <Text>{formatTypeName(type)}</Text>
                    <Text color="rgba(0, 0, 0, 0.5)">{facilityTypes[type]}</Text>
                  </Box>
                ))
              )}
            </VStack>
          </Box>

          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
              INFRASTRUCTURE STATS
            </Text>
            <VStack align="stretch" spacing={3}>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Border Crossings
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {stats.borderCrossings}
                </Text>
              </Box>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Railway Stations
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {stats.railways}
                </Text>
              </Box>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Major Bridges
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {stats.bridges}
                </Text>
              </Box>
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
