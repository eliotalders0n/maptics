import { Box, Text, VStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { TopBar } from "@/components/home/TopBar";
import {
  MotionBox,
  sidebarPanelLeft,
  sidebarPanelRight,
  sidebarStagger,
} from "@/components/motion";

interface DomainLayoutProps {
  activeDomain: "electoral" | "economic" | "political";
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
}

const domainLinks = [
  { id: "electoral", label: "Electoral", path: "/data/electoral" },
  { id: "economic", label: "Economic", path: "/data/economic" },
  { id: "political", label: "Political", path: "/data/political" },
];

// Unique: back link slide in
const backLinkEntry = {
  hidden: { opacity: 0, x: -25 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: 0.15, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// Unique: domain nav label fade
const navLabelEntry = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.25, duration: 0.35, ease: "easeOut" }
  }
};

// Unique: nav item cascade
const navItemEntry = {
  hidden: { opacity: 0, x: -20, scale: 0.97 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// Unique: map link entry
const mapLinkEntry = {
  hidden: { opacity: 0, x: -15 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: 0.55, duration: 0.4, ease: "easeOut" }
  }
};

// Unique: content area entry
const contentAreaEntry = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

export function DomainLayout({ activeDomain, children, rightSidebar }: DomainLayoutProps) {
  return (
    <Box minH="100vh" bg="#efefef">
      <TopBar />

      <Box display="flex" alignItems="start" h="calc(100vh - 90px)">
        {/* Left Sidebar */}
        <MotionBox
          initial="hidden"
          animate="visible"
          variants={sidebarPanelLeft}
          w="280px"
          minW="280px"
          h="100%"
          bg="transparent"
          pt={12}
          px={6}
          borderRight="1px solid"
          borderColor="rgba(0, 0, 0, 0.05)"
        >
          <VStack align="stretch" spacing={8}>
            <motion.div
              variants={backLinkEntry}
              initial="hidden"
              animate="visible"
            >
              <Box
                as={Link}
                to="/"
                display="block"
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
            </motion.div>

            <Box>
              <motion.div
                variants={navLabelEntry}
                initial="hidden"
                animate="visible"
              >
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color="rgba(0, 0, 0, 0.4)"
                  mb={4}
                  letterSpacing="0.5px"
                >
                  Domains
                </Text>
              </motion.div>
              <VStack align="stretch" spacing={0}>
                {domainLinks.map((domain, index) => (
                  <motion.div
                    key={domain.id}
                    variants={navItemEntry}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.3 + index * 0.08 }}
                    whileHover={{ x: 4, transition: { duration: 0.15 } }}
                  >
                    <Box
                      as={Link}
                      to={domain.path}
                      display="block"
                      py={4}
                      px={4}
                      fontSize="md"
                      fontWeight={activeDomain === domain.id ? "600" : "500"}
                      color={activeDomain === domain.id ? "white" : "#2D2D2D"}
                      bg={activeDomain === domain.id ? "#2D2D2D" : "transparent"}
                      _hover={{ bg: activeDomain === domain.id ? "#2D2D2D" : "rgba(0, 0, 0, 0.05)" }}
                      cursor="pointer"
                      transition="all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94)"
                    >
                      {domain.label}
                    </Box>
                  </motion.div>
                ))}
              </VStack>
            </Box>

            <motion.div
              variants={mapLinkEntry}
              initial="hidden"
              animate="visible"
              whileHover={{ x: 4, transition: { duration: 0.15 } }}
            >
              <Box
                as={Link}
                to="/map"
                display="block"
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
                View 3D Map →
              </Box>
            </motion.div>
          </VStack>
        </MotionBox>

        {/* Center Content */}
        <Box flex="1" h="100%" overflowY="auto" p={12}>
          <motion.div
            variants={contentAreaEntry}
            initial="hidden"
            animate="visible"
          >
            <VStack align="stretch" spacing={8} maxW="1000px" mx="auto">
              {children}
            </VStack>
          </motion.div>
        </Box>

        {/* Right Sidebar */}
        <AnimatePresence>
          {rightSidebar && (
            <MotionBox
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={sidebarPanelRight}
              w="280px"
              minW="280px"
              h="100%"
              bg="transparent"
              pt={12}
              px={6}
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
              <motion.div
                variants={sidebarStagger}
                initial="hidden"
                animate="visible"
              >
                <VStack align="stretch" spacing={8}>
                  {rightSidebar}
                </VStack>
              </motion.div>
            </MotionBox>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}
