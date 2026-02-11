import { Box, Heading, Text, VStack, HStack, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, Alert, AlertIcon, AlertTitle, AlertDescription } from "@chakra-ui/react";
import { Link } from "react-router-dom";

export default function HealthcareData() {
  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
  const day = today.getDate();
  const monthName = today.toLocaleDateString('en-US', { month: 'long' });
  const year = today.getFullYear();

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
              <Box
                py={4}
                px={4}
                fontSize="md"
                fontWeight="600"
                color="white"
                bg="#2D2D2D"
                cursor="pointer"
              >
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
                Healthcare Infrastructure
              </Heading>
              <Text fontSize="lg" color="rgba(0, 0, 0, 0.6)" lineHeight="1.7">
                Comprehensive data on healthcare facilities, medical services, and health access patterns.
                Track hospital locations, clinic distribution, and analyze healthcare accessibility across regions.
              </Text>
            </Box>

            {/* API Integration Notice */}
            <Alert
              status="info"
              borderRadius="none"
              borderLeft="4px solid"
              borderColor="#2D2D2D"
              bg="white"
            >
              <AlertIcon color="#2D2D2D" />
              <Box>
                <AlertTitle fontSize="md" color="#2D2D2D" mb={2}>
                  Healthcare Data Integration Planned
                </AlertTitle>
                <AlertDescription fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                  Real-time healthcare facilities data will be integrated via API in an upcoming release.
                  The system will include data on hospitals, health centers, clinics, and health posts across all provinces.
                </AlertDescription>
              </Box>
            </Alert>

            {/* Stats Grid */}
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              <Box bg="white" p={8} borderRadius="none">
                <Stat>
                  <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                    HEALTH FACILITIES
                  </StatLabel>
                  <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                    1,847
                  </StatNumber>
                  <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                    Hospitals and clinics
                  </StatHelpText>
                </Stat>
              </Box>

              <Box bg="white" p={8} borderRadius="none">
                <Stat>
                  <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                    HOSPITAL BEDS
                  </StatLabel>
                  <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                    28K
                  </StatNumber>
                  <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                    1.4 per 1,000 people
                  </StatHelpText>
                </Stat>
              </Box>

              <Box bg="white" p={8} borderRadius="none">
                <Stat>
                  <StatLabel fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" letterSpacing="0.5px">
                    HEALTH WORKERS
                  </StatLabel>
                  <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
                    32K
                  </StatNumber>
                  <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
                    Doctors and nurses
                  </StatHelpText>
                </Stat>
              </Box>
            </SimpleGrid>

            {/* Data Categories */}
            <Box>
              <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
                AVAILABLE DATASETS
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="#2D2D2D">
                  <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                    Facility Locations
                  </Text>
                  <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                    GPS coordinates and service levels of all healthcare facilities
                  </Text>
                </Box>

                <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                  <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                    Service Coverage
                  </Text>
                  <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                    Healthcare access metrics and population coverage by district
                  </Text>
                </Box>

                <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                  <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                    Disease Statistics
                  </Text>
                  <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                    Prevalence data for major diseases and health indicators by region
                  </Text>
                </Box>

                <Box bg="white" p={6} borderRadius="none" borderLeft="4px solid" borderColor="rgba(0, 0, 0, 0.2)">
                  <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
                    Resource Distribution
                  </Text>
                  <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
                    Medical equipment, pharmaceutical supply chains, and staffing levels
                  </Text>
                </Box>
              </SimpleGrid>
            </Box>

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
        >
          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
              FILTERS
            </Text>
            <VStack align="stretch" spacing={2}>
              <Box py={3} px={4} bg="#2D2D2D" fontSize="sm" fontWeight="500" color="white" cursor="pointer">
                All Facilities
              </Box>
              <Box py={3} px={4} bg="rgba(0, 0, 0, 0.08)" fontSize="sm" fontWeight="500" color="#2D2D2D" cursor="pointer" _hover={{ bg: "rgba(0, 0, 0, 0.12)" }}>
                Hospitals
              </Box>
              <Box py={3} px={4} bg="rgba(0, 0, 0, 0.08)" fontSize="sm" fontWeight="500" color="#2D2D2D" cursor="pointer" _hover={{ bg: "rgba(0, 0, 0, 0.12)" }}>
                Health Centers
              </Box>
              <Box py={3} px={4} bg="rgba(0, 0, 0, 0.08)" fontSize="sm" fontWeight="500" color="#2D2D2D" cursor="pointer" _hover={{ bg: "rgba(0, 0, 0, 0.12)" }}>
                Clinics
              </Box>
              <Box py={3} px={4} bg="rgba(0, 0, 0, 0.08)" fontSize="sm" fontWeight="500" color="#2D2D2D" cursor="pointer" _hover={{ bg: "rgba(0, 0, 0, 0.12)" }}>
                Health Posts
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
