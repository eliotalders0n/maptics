import { Box, Heading, Text, VStack, HStack, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Spinner, Alert, AlertIcon } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { dataService } from "@/services/dataService";

export default function PoliticsData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [politicalStats, setPoliticalStats] = useState({
    totalInstitutions: 0,
    byType: {} as Record<string, number>,
    provincialCapitals: 0
  });
  const [electoralStats, setElectoralStats] = useState({
    totalConstituencies: 0,
    totalRegisteredVoters: 0,
    averageTurnout: 0,
    byPattern: {} as Record<string, number>
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const allStats = await dataService.getStats();
        setPoliticalStats(allStats.political);
        setElectoralStats(allStats.electoral);
      } catch (err) {
        setError("Failed to load political data. Please try again later.");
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

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const institutionTypes = Object.keys(politicalStats.byType).sort((a, b) => (politicalStats.byType[b] || 0) - (politicalStats.byType[a] || 0));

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
              <Box
                py={4}
                px={4}
                fontSize="md"
                fontWeight="600"
                color="white"
                bg="#2D2D2D"
                cursor="pointer"
              >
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
                Politics & Elections
              </Heading>
              <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
                Comprehensive electoral and political data including constituency boundaries, voter registration, and election results.
                Analyze voting patterns, political representation, and democratic participation across all regions.
              </Text>
            </Box>

            {loading && (
              <Box textAlign="center" py={12}>
                <Spinner size="xl" color="#2D2D2D" thickness="4px" />
                <Text mt={4} color="rgba(0, 0, 0, 0.6)">Loading political data...</Text>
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
                        CONSTITUENCIES
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {electoralStats.totalConstituencies}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Parliamentary seats
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        REGISTERED VOTERS
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {formatNumber(electoralStats.totalRegisteredVoters)}
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Across all constituencies
                      </StatHelpText>
                    </Stat>
                  </Box>

                  <Box bg="white" p={8} borderRadius="none">
                    <Stat>
                      <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                        AVG VOTER TURNOUT
                      </StatLabel>
                      <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                        {electoralStats.averageTurnout.toFixed(1)}%
                      </StatNumber>
                      <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                        Average participation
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
                        Political Institutions
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {politicalStats.totalInstitutions} government institutions and facilities mapped
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Electoral Constituencies
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {electoralStats.totalConstituencies} constituencies with {formatNumber(electoralStats.totalRegisteredVoters)} registered voters
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Voter Participation
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        Average turnout of {electoralStats.averageTurnout.toFixed(1)}% across all constituencies
                      </Text>
                    </Box>

                    <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                      <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                        Institution Types
                      </Text>
                      <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                        {Object.keys(politicalStats.byType).length} types of government facilities tracked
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
              BY INSTITUTION TYPE
            </Text>
            <VStack align="stretch" spacing={2} maxH="300px" overflowY="auto" css={{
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
            }}>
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
                <Text>All Institutions</Text>
                <Text>{politicalStats.totalInstitutions}</Text>
              </Box>
              {loading ? (
                <Box py={3} px={4} textAlign="center">
                  <Spinner size="sm" />
                </Box>
              ) : (
                institutionTypes.map((type) => (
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
                    <Text>{type.replace(/_/g, ' ')}</Text>
                    <Text color="rgba(0, 0, 0, 0.5)">{politicalStats.byType[type]}</Text>
                  </Box>
                ))
              )}
            </VStack>
          </Box>

          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
              ELECTORAL DATA
            </Text>
            <VStack align="stretch" spacing={3}>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Constituencies
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {electoralStats.totalConstituencies}
                </Text>
              </Box>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Registered Voters
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {formatNumber(electoralStats.totalRegisteredVoters)}
                </Text>
              </Box>
              <Box>
                <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
                  Avg Turnout
                </Text>
                <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
                  {electoralStats.averageTurnout.toFixed(1)}%
                </Text>
              </Box>
              {Object.keys(electoralStats.byPattern).length > 0 && (
                <Box>
                  <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={2}>
                    Voting Patterns
                  </Text>
                  <VStack align="stretch" spacing={1}>
                    {Object.entries(electoralStats.byPattern).map(([pattern, count]) => (
                      <HStack key={pattern} justify="space-between" fontSize="xs">
                        <Text color="rgba(0, 0, 0, 0.6)" textTransform="capitalize">{pattern}</Text>
                        <Text color="rgba(0, 0, 0, 0.5)" fontWeight="600">{count}</Text>
                      </HStack>
                    ))}
                  </VStack>
                </Box>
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
