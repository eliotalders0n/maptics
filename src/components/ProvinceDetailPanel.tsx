import { Box, VStack, HStack, Text, Badge, CloseButton, Divider } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProvinceData, formatNumber } from '@/3d/provinceData';

/**
 * ZambiaLens 3D — Province Detail Panel
 *
 * Displays detailed information about a selected province
 * with smooth animations and modern design
 */

interface ProvinceDetailPanelProps {
  provinceData: ProvinceData | null;
  onClose: () => void;
}

const MotionBox = motion(Box);

function ProvinceDetailPanel({ provinceData, onClose }: ProvinceDetailPanelProps) {
  return (
    <AnimatePresence>
      {provinceData && (
        <MotionBox
          position="absolute"
          top="50%"
          left="50%"
          transform="translate(-50%, -50%)"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          bg="rgba(255, 255, 255, 0.98)"
          backdropFilter="blur(20px)"
          color="#2c3e50"
          p={6}
          borderRadius="2xl"
          minW="400px"
          maxW="500px"
          boxShadow="0 20px 60px rgba(0, 0, 0, 0.15)"
          border="1px solid rgba(0, 0, 0, 0.08)"
          zIndex={1000}
        >
          {/* Header */}
          <HStack justify="space-between" mb={4}>
            <VStack align="start" spacing={1}>
              <Text
                fontSize="2xl"
                fontWeight="700"
                color="#1a202c"
                letterSpacing="-0.02em"
              >
                {provinceData.name} Province
              </Text>
              <Text fontSize="sm" color="#718096" fontWeight="500">
                Capital: {provinceData.capital}
              </Text>
            </VStack>
            <CloseButton
              size="md"
              onClick={onClose}
              _hover={{ bg: 'rgba(0, 0, 0, 0.05)' }}
            />
          </HStack>

          <Divider mb={4} opacity={0.2} />

          {/* Statistics Grid */}
          <VStack align="stretch" spacing={3} mb={4}>
            <HStack justify="space-between">
              <VStack align="start" spacing={0} flex={1}>
                <Text fontSize="xs" color="#718096" fontWeight="600" textTransform="uppercase" letterSpacing="wide">
                  Population
                </Text>
                <Text fontSize="2xl" fontWeight="700" color="#2d3748">
                  {formatNumber(provinceData.population)}
                </Text>
              </VStack>
              <VStack align="start" spacing={0} flex={1}>
                <Text fontSize="xs" color="#718096" fontWeight="600" textTransform="uppercase" letterSpacing="wide">
                  Area
                </Text>
                <Text fontSize="2xl" fontWeight="700" color="#2d3748">
                  {formatNumber(provinceData.area)} km²
                </Text>
              </VStack>
            </HStack>

            <Box>
              <VStack align="start" spacing={0}>
                <Text fontSize="xs" color="#718096" fontWeight="600" textTransform="uppercase" letterSpacing="wide">
                  GDP (Estimated)
                </Text>
                <Text fontSize="2xl" fontWeight="700" color="#2d3748">
                  ${formatNumber(provinceData.gdp)}M
                </Text>
              </VStack>
            </Box>
          </VStack>

          <Divider mb={4} opacity={0.2} />

          {/* Main Industries */}
          <Box mb={4}>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="#718096"
              mb={2}
              textTransform="uppercase"
              letterSpacing="wide"
            >
              Main Industries
            </Text>
            <HStack wrap="wrap" gap={2}>
              {provinceData.mainIndustries.map((industry, i) => (
                <Badge
                  key={i}
                  colorScheme="blue"
                  fontSize="xs"
                  px={3}
                  py={1}
                  borderRadius="full"
                  fontWeight="600"
                  textTransform="none"
                >
                  {industry}
                </Badge>
              ))}
            </HStack>
          </Box>

          {/* Key Facts */}
          <Box>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="#718096"
              mb={2}
              textTransform="uppercase"
              letterSpacing="wide"
            >
              Key Facts
            </Text>
            <VStack align="stretch" spacing={2}>
              {provinceData.keyFacts.map((fact, i) => (
                <HStack key={i} align="start">
                  <Box
                    w="6px"
                    h="6px"
                    borderRadius="full"
                    bg={provinceData.color}
                    mt="6px"
                    flexShrink={0}
                  />
                  <Text fontSize="sm" color="#4a5568" lineHeight="1.6" fontWeight="500">
                    {fact}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </Box>

          {/* Footer hint */}
          <Text
            fontSize="xs"
            color="#a0aec0"
            mt={4}
            textAlign="center"
            fontWeight="500"
          >
            Click on another province or press ESC to close
          </Text>
        </MotionBox>
      )}
    </AnimatePresence>
  );
}

export default ProvinceDetailPanel;
