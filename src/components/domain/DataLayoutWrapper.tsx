import { Outlet, useLocation } from "react-router-dom";
import { useEffect, memo } from "react";
import { Box, Text, VStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { TopBar } from "@/components/home/TopBar";
import { DataLayoutProvider, useDataLayout } from "./DataLayoutContext";
import {
  MotionBox,
  sidebarPanelLeft,
  sidebarPanelRight,
  sidebarStagger,
} from "@/components/motion";

const domainLinks = [
  { id: "electoral", label: "Electoral", path: "/data/electoral" },
  { id: "economic", label: "Economic", path: "/data/economic" },
  { id: "political", label: "Political", path: "/data/political" },
] as const;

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

// Unique: map link entry
const mapLinkEntry = {
  hidden: { opacity: 0, x: -15 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: 0.55, duration: 0.4, ease: "easeOut" }
  }
};

// Memoized left sidebar - never re-renders unless activeDomain changes
const LeftSidebar = memo(function LeftSidebar({
  activeDomain
}: {
  activeDomain: "electoral" | "economic" | "political";
}) {
  return (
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
            {domainLinks.map((domain) => (
              <motion.div
                key={domain.id}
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
  );
});

// Memoized right sidebar wrapper
const RightSidebarWrapper = memo(function RightSidebarWrapper({
  children
}: {
  children: React.ReactNode;
}) {
  return (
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
          {children}
        </VStack>
      </motion.div>
    </MotionBox>
  );
});

// Content entry animation - unique per domain
const contentEntry = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: 0.2 }
  }
};

function DataLayoutInner() {
  const location = useLocation();
  const { activeDomain, setActiveDomain, rightSidebar } = useDataLayout();

  // Determine active domain from URL
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/electoral")) {
      setActiveDomain("electoral");
    } else if (path.includes("/economic")) {
      setActiveDomain("economic");
    } else if (path.includes("/political")) {
      setActiveDomain("political");
    }
  }, [location.pathname, setActiveDomain]);

  return (
    <Box minH="100vh" bg="#efefef">
      <TopBar />

      <Box display="flex" alignItems="start" h="calc(100vh - 90px)">
        {/* Left Sidebar - persists across domain changes */}
        <LeftSidebar activeDomain={activeDomain} />

        {/* Center Content - animates on domain change */}
        <Box flex="1" h="100%" overflowY="auto" p={12}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDomain}
              variants={contentEntry}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <VStack align="stretch" spacing={8} maxW="1000px" mx="auto">
                <Outlet />
              </VStack>
            </motion.div>
          </AnimatePresence>
        </Box>

        {/* Right Sidebar - content changes, wrapper persists */}
        <AnimatePresence mode="wait">
          {rightSidebar && (
            <RightSidebarWrapper key={`sidebar-${activeDomain}`}>
              {rightSidebar}
            </RightSidebarWrapper>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}

export function DataLayoutWrapper() {
  return (
    <DataLayoutProvider>
      <DataLayoutInner />
    </DataLayoutProvider>
  );
}
