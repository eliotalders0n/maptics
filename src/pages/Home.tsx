import { Box, Text, VStack, HStack, Grid, Spinner, Input } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { dataService, type DataStats } from "@/services/dataService";

function ControlCenter() {
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1));
  const [endDate, setEndDate] = useState(new Date());
  const [selectedProvinces, setSelectedProvinces] = useState<string[]>([]);
  const [selectedDataTypes, setSelectedDataTypes] = useState<string[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);

  const provinces = [
    "Lusaka", "Copperbelt", "Southern", "Eastern", "Northern",
    "Luapula", "Central", "North-Western", "Western", "Muchinga"
  ];

  const dataTypes = [
    "Mining", "Population", "Healthcare", "Politics",
    "Infrastructure", "Agriculture", "Energy"
  ];

  const domains = [
    "Demographic", "Economic", "Environmental", "Social",
    "Political", "Infrastructure", "Natural Resources"
  ];

  const toggleProvince = (province: string) => {
    setSelectedProvinces(prev =>
      prev.includes(province)
        ? prev.filter(p => p !== province)
        : [...prev, province]
    );
  };

  const toggleDataType = (type: string) => {
    setSelectedDataTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleDomain = (domain: string) => {
    setSelectedDomains(prev =>
      prev.includes(domain)
        ? prev.filter(d => d !== domain)
        : [...prev, domain]
    );
  };

  const resetFilters = () => {
    setStartDate(new Date(new Date().getFullYear(), 0, 1));
    setEndDate(new Date());
    setSelectedProvinces([]);
    setSelectedDataTypes([]);
    setSelectedDomains([]);
  };

  const applyFilters = () => {
    const filters = {
      dateRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
      provinces: selectedProvinces,
      dataTypes: selectedDataTypes,
      domains: selectedDomains,
    };
    localStorage.setItem('dataFilters', JSON.stringify(filters));
    window.dispatchEvent(new CustomEvent('filtersUpdated', { detail: filters }));
  };

  return (
    <VStack spacing={16} maxW="700px" w="100%" py={8}>
      {/* Header */}
      <VStack spacing={6}>
        <Box w="80px" h="2px" bg="#2D2D2D" />
        <VStack spacing={3}>
          <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)" letterSpacing="3px">
            CONTROL CENTER
          </Text>
          <Text fontSize="5xl" fontWeight="800" color="#2D2D2D" textAlign="center" lineHeight="1.1">
            Data Configuration
          </Text>
        </VStack>
      </VStack>

      {/* Date Range */}
      <VStack spacing={6} w="100%" align="stretch">
        <HStack spacing={8}>
          <Box w="2px" h="20px" bg="#FFB162" />
          <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)" letterSpacing="2px">
            TIMEFRAME
          </Text>
        </HStack>

        <HStack spacing={6} w="100%">
          <VStack flex="1" align="stretch" spacing={3}>
            <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.5)">
              Start
            </Text>
            <Input
              type="date"
              value={startDate.toISOString().split('T')[0]}
              onChange={(e) => setStartDate(new Date(e.target.value))}
              bg="white"
              border="none"
              borderBottom="2px solid"
              borderBottomColor="rgba(0, 0, 0, 0.1)"
              borderRadius="0"
              fontSize="md"
              fontWeight="700"
              color="#2D2D2D"
              px={0}
              _hover={{ borderBottomColor: "#FFB162" }}
              _focus={{ borderBottomColor: "#FFB162", boxShadow: "none" }}
            />
          </VStack>

          <Text fontSize="2xl" color="rgba(0, 0, 0, 0.2)" fontWeight="300" pt={6}>
            —
          </Text>

          <VStack flex="1" align="stretch" spacing={3}>
            <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.5)">
              End
            </Text>
            <Input
              type="date"
              value={endDate.toISOString().split('T')[0]}
              onChange={(e) => setEndDate(new Date(e.target.value))}
              bg="white"
              border="none"
              borderBottom="2px solid"
              borderBottomColor="rgba(0, 0, 0, 0.1)"
              borderRadius="0"
              fontSize="md"
              fontWeight="700"
              color="#2D2D2D"
              px={0}
              _hover={{ borderBottomColor: "#FFB162" }}
              _focus={{ borderBottomColor: "#FFB162", boxShadow: "none" }}
            />
          </VStack>
        </HStack>
      </VStack>

      {/* Provinces */}
      <VStack spacing={6} w="100%" align="stretch">
        <HStack justify="space-between">
          <HStack spacing={8}>
            <Box w="2px" h="20px" bg="#FFB162" />
            <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)" letterSpacing="2px">
              PROVINCES
            </Text>
          </HStack>
          <HStack spacing={4}>
            <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.3)">
              {selectedProvinces.length}/10
            </Text>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="#FFB162"
              cursor="pointer"
              onClick={() => setSelectedProvinces(selectedProvinces.length === provinces.length ? [] : provinces)}
              _hover={{ color: "#A35139" }}
            >
              {selectedProvinces.length === provinces.length ? 'CLEAR' : 'ALL'}
            </Text>
          </HStack>
        </HStack>

        <Grid templateColumns="repeat(2, 1fr)" gap={4}>
          {provinces.map((province) => (
            <Box
              key={province}
              py={4}
              px={5}
              bg={selectedProvinces.includes(province) ? "#2D2D2D" : "white"}
              color={selectedProvinces.includes(province) ? "white" : "#2D2D2D"}
              fontSize="sm"
              fontWeight="600"
              cursor="pointer"
              onClick={() => toggleProvince(province)}
              transition="all 0.2s"
              _hover={{
                bg: selectedProvinces.includes(province) ? "#1A1A1A" : "rgba(0, 0, 0, 0.05)",
              }}
            >
              {province}
            </Box>
          ))}
        </Grid>
      </VStack>

      {/* Data Types */}
      <VStack spacing={6} w="100%" align="stretch">
        <HStack justify="space-between">
          <HStack spacing={8}>
            <Box w="2px" h="20px" bg="#FFB162" />
            <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)" letterSpacing="2px">
              DATA TYPES
            </Text>
          </HStack>
          <HStack spacing={4}>
            <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.3)">
              {selectedDataTypes.length}/7
            </Text>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="#FFB162"
              cursor="pointer"
              onClick={() => setSelectedDataTypes(selectedDataTypes.length === dataTypes.length ? [] : dataTypes)}
              _hover={{ color: "#A35139" }}
            >
              {selectedDataTypes.length === dataTypes.length ? 'CLEAR' : 'ALL'}
            </Text>
          </HStack>
        </HStack>

        <Grid templateColumns="repeat(2, 1fr)" gap={4}>
          {dataTypes.map((type) => (
            <Box
              key={type}
              py={4}
              px={5}
              bg={selectedDataTypes.includes(type) ? "#2D2D2D" : "white"}
              color={selectedDataTypes.includes(type) ? "white" : "#2D2D2D"}
              fontSize="sm"
              fontWeight="600"
              cursor="pointer"
              onClick={() => toggleDataType(type)}
              transition="all 0.2s"
              _hover={{
                bg: selectedDataTypes.includes(type) ? "#1A1A1A" : "rgba(0, 0, 0, 0.05)",
              }}
            >
              {type}
            </Box>
          ))}
        </Grid>
      </VStack>

      {/* Domains */}
      <VStack spacing={6} w="100%" align="stretch">
        <HStack justify="space-between">
          <HStack spacing={8}>
            <Box w="2px" h="20px" bg="#FFB162" />
            <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)" letterSpacing="2px">
              DOMAINS
            </Text>
          </HStack>
          <HStack spacing={4}>
            <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.3)">
              {selectedDomains.length}/7
            </Text>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="#FFB162"
              cursor="pointer"
              onClick={() => setSelectedDomains(selectedDomains.length === domains.length ? [] : domains)}
              _hover={{ color: "#A35139" }}
            >
              {selectedDomains.length === domains.length ? 'CLEAR' : 'ALL'}
            </Text>
          </HStack>
        </HStack>

        <Grid templateColumns="repeat(2, 1fr)" gap={4}>
          {domains.map((domain) => (
            <Box
              key={domain}
              py={4}
              px={5}
              bg={selectedDomains.includes(domain) ? "#2D2D2D" : "white"}
              color={selectedDomains.includes(domain) ? "white" : "#2D2D2D"}
              fontSize="sm"
              fontWeight="600"
              cursor="pointer"
              onClick={() => toggleDomain(domain)}
              transition="all 0.2s"
              _hover={{
                bg: selectedDomains.includes(domain) ? "#1A1A1A" : "rgba(0, 0, 0, 0.05)",
              }}
            >
              {domain}
            </Box>
          ))}
        </Grid>
      </VStack>

      {/* Actions */}
      <HStack spacing={6} w="100%" pt={8}>
        <Box
          flex="1"
          py={5}
          bg="#2D2D2D"
          color="white"
          fontSize="sm"
          fontWeight="800"
          letterSpacing="2px"
          textAlign="center"
          cursor="pointer"
          onClick={applyFilters}
          transition="all 0.2s"
          _hover={{ bg: "#1A1A1A" }}
        >
          APPLY
        </Box>
        <Box
          flex="1"
          py={5}
          bg="white"
          color="#2D2D2D"
          fontSize="sm"
          fontWeight="800"
          letterSpacing="2px"
          textAlign="center"
          cursor="pointer"
          onClick={resetFilters}
          transition="all 0.2s"
          _hover={{ bg: "rgba(0, 0, 0, 0.05)" }}
        >
          RESET
        </Box>
      </HStack>
    </VStack>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [stats, setStats] = useState<DataStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dataService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const dataSections = [
    { id: "mining", label: "Mining", path: "/data/mining" },
    { id: "population", label: "Population", path: "/data/population" },
    { id: "healthcare", label: "Healthcare", path: "/data/healthcare" },
    { id: "politics", label: "Politics", path: "/data/politics" },
    { id: "infrastructure", label: "Infrastructure", path: "/data/infrastructure" },
    { id: "agriculture", label: "Agriculture", path: "/data/agriculture" },
    { id: "energy", label: "Energy", path: "/data/energy" },
  ];

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
  const day = today.getDate();
  const monthName = today.toLocaleDateString('en-US', { month: 'long' });
  const year = today.getFullYear();

  return (
    <Box minH="100vh" bg="#efefef" position="relative" overflow="hidden">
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
          <Box>
            <Text
              fontSize="xs"
              fontWeight="600"
              color="rgba(0, 0, 0, 0.4)"
              mb={4}
              letterSpacing="0.5px"
            >
              Views
            </Text>
            <VStack align="stretch" spacing={0}>
              <Box
                as={Link}
                to="/map"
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
                3D Map
              </Box>
            </VStack>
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
              {dataSections.map((section) => (
                <Box
                  key={section.id}
                  as={Link}
                  to={section.path}
                  py={4}
                  px={4}
                  fontSize="md"
                  fontWeight={activeSection === section.id ? "600" : "500"}
                  color="#2D2D2D"
                  bg={activeSection === section.id ? "#2D2D2D" : "transparent"}
                  _hover={{ bg: activeSection === section.id ? "#2D2D2D" : "rgba(0, 0, 0, 0.05)" }}
                  cursor="pointer"
                  transition="all 0.2s"
                  onClick={() => setActiveSection(section.id)}
                  sx={{
                    color: activeSection === section.id ? "white" : "#2D2D2D",
                  }}
                >
                  {section.label}
                </Box>
              ))}
            </VStack>
          </Box>
        </VStack>

        {/* Center Content - Control Center */}
        <Box flex="1" h="100%" display="flex" alignItems="flex-start" justifyContent="center" px={12} py={12} overflowY="auto">
          <ControlCenter />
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
              {/* Data Summary */}
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  DATA SUMMARY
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
                      {stats.cities.totalCities}
                    </Text>
                    <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">
                      Cities Mapped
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

              {/* Mining Stats */}
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  MINING
                </Text>
                <VStack align="stretch" spacing={2}>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Active Mines</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.mining.operational}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Total Sites</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.mining.totalMines}</Text>
                  </HStack>
                </VStack>
              </Box>

              {/* Energy Stats */}
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  ENERGY
                </Text>
                <VStack align="stretch" spacing={2}>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Capacity</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.energy.totalCapacity.toFixed(0)} MW</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Facilities</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.energy.totalFacilities}</Text>
                  </HStack>
                </VStack>
              </Box>

              {/* Protected Areas */}
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  PROTECTED AREAS
                </Text>
                <VStack align="stretch" spacing={2}>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Parks</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.protectedAreas.totalParks}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Total Area</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.protectedAreas.totalArea.toLocaleString()} km²</Text>
                  </HStack>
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
                    <Text fontSize="sm" color="#2D2D2D">Voters</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{(stats.electoral.totalRegisteredVoters / 1000000).toFixed(1)}M</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Avg Turnout</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.electoral.averageTurnout.toFixed(1)}%</Text>
                  </HStack>
                </VStack>
              </Box>

              {/* Economic Zones */}
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  ECONOMIC ZONES
                </Text>
                <VStack align="stretch" spacing={2}>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Active Zones</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.economicZones.totalZones}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="#2D2D2D">Total Area</Text>
                    <Text fontSize="sm" fontWeight="700" color="#2D2D2D">{stats.economicZones.totalArea.toLocaleString()} ha</Text>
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
      </HStack>
    </Box>
  );
}
