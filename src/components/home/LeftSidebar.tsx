import { Box, Text, VStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

interface DataSection {
  id: string;
  label: string;
  path: string;
}

interface LeftSidebarProps {
  activeSection: string | null;
  onSectionClick: (sectionId: string) => void;
}

const dataSections: DataSection[] = [
  { id: "electoral", label: "Electoral", path: "/data/electoral" },
  { id: "economic", label: "Economic", path: "/data/economic" },
  { id: "political", label: "Political", path: "/data/political" },
];

export function LeftSidebar({ activeSection, onSectionClick }: LeftSidebarProps) {
  return (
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
          Domains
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
              color={activeSection === section.id ? "white" : "#2D2D2D"}
              bg={activeSection === section.id ? "#2D2D2D" : "transparent"}
              _hover={{ bg: activeSection === section.id ? "#2D2D2D" : "rgba(0, 0, 0, 0.05)" }}
              cursor="pointer"
              transition="all 0.2s"
              onClick={() => onSectionClick(section.id)}
            >
              {section.label}
            </Box>
          ))}
        </VStack>
      </Box>
    </VStack>
  );
}
