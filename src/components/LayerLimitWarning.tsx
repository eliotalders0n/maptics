import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Text,
  VStack,
  Box,
  HStack,
  Icon,
} from '@chakra-ui/react';
import { WarningIcon } from '@chakra-ui/icons';

interface LayerLimitWarningProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
  activeLayerCount: number;
  attemptedLayer: string;
}

function LayerLimitWarning({
  isOpen,
  onClose,
  onProceed,
  activeLayerCount,
  attemptedLayer,
}: LayerLimitWarningProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay backdropFilter="blur(10px)" bg="rgba(0, 0, 0, 0.3)" />
      <ModalContent
        bg="rgba(255, 255, 255, 0.98)"
        backdropFilter="blur(16px)"
        border="1px solid rgba(255, 165, 0, 0.2)"
        borderRadius="xl"
        boxShadow="0 8px 32px rgba(0, 0, 0, 0.15)"
      >
        <ModalHeader color="#2c3e50" pt={6}>
          <HStack spacing={3}>
            <Icon as={WarningIcon} color="orange.400" boxSize={6} />
            <Text>Performance Warning</Text>
          </HStack>
        </ModalHeader>

        <ModalBody pb={6}>
          <VStack align="stretch" spacing={4}>
            <Text color="gray.700" fontSize="sm">
              You're attempting to enable <strong style={{ color: '#4fc3f7' }}>{attemptedLayer}</strong> while{' '}
              {activeLayerCount} other data-intensive {activeLayerCount === 1 ? 'layer is' : 'layers are'}{' '}
              active.
            </Text>

            <Box
              bg="rgba(255, 165, 0, 0.08)"
              border="1px solid rgba(255, 165, 0, 0.2)"
              borderRadius="md"
              p={3}
            >
              <Text color="orange.600" fontSize="xs" fontWeight="bold" mb={2}>
                ⚠️ PERFORMANCE IMPACT
              </Text>
              <VStack align="stretch" spacing={1} fontSize="xs" color="gray.600">
                <Text>• Frame rate may drop on slower devices</Text>
                <Text>• 3D rendering requires more GPU memory</Text>
                <Text>• Complex geometries take longer to load</Text>
              </VStack>
            </Box>

            <Box
              bg="rgba(33, 150, 243, 0.08)"
              border="1px solid rgba(33, 150, 243, 0.2)"
              borderRadius="md"
              p={3}
            >
              <Text color="blue.600" fontSize="xs" fontWeight="bold" mb={2}>
                💡 RECOMMENDATION
              </Text>
              <Text fontSize="xs" color="gray.700">
                For optimal performance, disable one of the active layers before enabling{' '}
                <strong style={{ color: '#2c3e50' }}>{attemptedLayer}</strong>.
              </Text>
            </Box>

            <Text color="gray.600" fontSize="xs" fontStyle="italic">
              Light layers (Terrain, Borders) don't count toward this limit and won't affect
              performance.
            </Text>
          </VStack>
        </ModalBody>

        <ModalFooter gap={3}>
          <Button
            onClick={onClose}
            variant="ghost"
            colorScheme="gray"
            size="sm"
            _hover={{ bg: 'rgba(255, 255, 255, 0.1)' }}
          >
            Cancel
          </Button>
          <Button
            onClick={onProceed}
            colorScheme="orange"
            size="sm"
            bgGradient="linear(to-r, orange.500, orange.600)"
            _hover={{ bgGradient: 'linear(to-r, orange.600, orange.700)' }}
          >
            Enable Anyway
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default LayerLimitWarning;
