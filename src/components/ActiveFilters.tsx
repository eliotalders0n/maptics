import { Box, Text, HStack, VStack, Badge } from "@chakra-ui/react";
import { useState, useEffect } from "react";

interface FilterData {
  dateRange: {
    start: string;
    end: string;
  };
  provinces: string[];
  dataTypes: string[];
  domains: string[];
}

export default function ActiveFilters() {
  const [filters, setFilters] = useState<FilterData | null>(null);

  useEffect(() => {
    // Load filters from localStorage on mount
    const loadFilters = () => {
      const stored = localStorage.getItem('dataFilters');
      if (stored) {
        setFilters(JSON.parse(stored));
      }
    };

    loadFilters();

    // Listen for filter updates
    const handleFiltersUpdated = (event: any) => {
      setFilters(event.detail);
    };

    window.addEventListener('filtersUpdated', handleFiltersUpdated);
    return () => window.removeEventListener('filtersUpdated', handleFiltersUpdated);
  }, []);

  if (!filters) return null;

  const hasActiveFilters =
    filters.provinces.length > 0 ||
    filters.dataTypes.length > 0 ||
    filters.domains.length > 0;

  if (!hasActiveFilters) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Box
      mb={6}
      p={4}
      bg="rgba(255, 177, 98, 0.08)"
      border="1px solid"
      borderColor="rgba(255, 177, 98, 0.2)"
      borderRadius="none"
    >
      <VStack align="stretch" spacing={3}>
        <HStack>
          <Text fontSize="xs" fontWeight="700" color="#A35139" letterSpacing="1px">
            ACTIVE FILTERS
          </Text>
          <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">
            {formatDate(filters.dateRange.start)} - {formatDate(filters.dateRange.end)}
          </Text>
        </HStack>

        {filters.provinces.length > 0 && (
          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.5)" mb={2}>
              Provinces:
            </Text>
            <HStack spacing={2} flexWrap="wrap">
              {filters.provinces.map((province) => (
                <Badge
                  key={province}
                  bg="white"
                  color="#2D2D2D"
                  px={2}
                  py={1}
                  fontSize="xs"
                  fontWeight="600"
                  border="1px solid"
                  borderColor="rgba(0, 0, 0, 0.1)"
                >
                  {province}
                </Badge>
              ))}
            </HStack>
          </Box>
        )}

        {filters.dataTypes.length > 0 && (
          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.5)" mb={2}>
              Data Types:
            </Text>
            <HStack spacing={2} flexWrap="wrap">
              {filters.dataTypes.map((type) => (
                <Badge
                  key={type}
                  bg="white"
                  color="#2D2D2D"
                  px={2}
                  py={1}
                  fontSize="xs"
                  fontWeight="600"
                  border="1px solid"
                  borderColor="rgba(0, 0, 0, 0.1)"
                >
                  {type}
                </Badge>
              ))}
            </HStack>
          </Box>
        )}

        {filters.domains.length > 0 && (
          <Box>
            <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.5)" mb={2}>
              Domains:
            </Text>
            <HStack spacing={2} flexWrap="wrap">
              {filters.domains.map((domain) => (
                <Badge
                  key={domain}
                  bg="white"
                  color="#2D2D2D"
                  px={2}
                  py={1}
                  fontSize="xs"
                  fontWeight="600"
                  border="1px solid"
                  borderColor="rgba(0, 0, 0, 0.1)"
                >
                  {domain}
                </Badge>
              ))}
            </HStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
}
