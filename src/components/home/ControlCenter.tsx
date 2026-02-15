import { Box, Text, VStack, HStack, Grid, SimpleGrid } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useFilterStore, PROVINCES } from "@/state/filterStore";
import {
  headerLineEntry,
  sectionLabelEntry,
  provinceChipEntry,
  provinceChipSelect,
  provinceChipHover,
  domainLinkEntry,
  domainLinkHover,
  mapButtonEntry,
  mapButtonHover,
  activeFilterPanel,
  statUpdateFlash,
  resetButtonHover,
  provinceGridStagger
} from "@/components/motion";

export function ControlCenter() {
  const {
    selectedProvinces,
    toggleProvince,
    setSelectedProvinces,
    clearProvinces,
    hasActiveFilters,
    resetAllFilters,
    getActiveFilterCount,
  } = useFilterStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ width: "100%", maxWidth: "800px", padding: "2rem 0" }}
    >
      <VStack spacing={12} w="100%">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <VStack spacing={6}>
            <motion.div
              variants={headerLineEntry}
              initial="hidden"
              animate="visible"
            >
              <Box w="80px" h="2px" bg="#2D2D2D" />
            </motion.div>
            <VStack spacing={3}>
              <motion.div
                variants={sectionLabelEntry}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
              >
                <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)">
                  CONTROL CENTER
                </Text>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Text fontSize="5xl" fontWeight="800" color="#2D2D2D" textAlign="center" lineHeight="1.1">
                  Select Your Focus
                </Text>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <Text fontSize="md" color="rgba(0, 0, 0, 0.5)" textAlign="center" maxW="500px">
                  Choose provinces to filter data across all domains. Your selections persist as you navigate.
                </Text>
              </motion.div>
            </VStack>
          </VStack>
        </motion.div>

        {/* Quick Stats */}
        <AnimatePresence>
          {hasActiveFilters() && (
            <motion.div
              variants={activeFilterPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ width: "100%" }}
            >
              <HStack spacing={4} bg="white" p={4} w="100%">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  style={{ flex: 1 }}
                >
                  <Box>
                    <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" fontWeight="600">ACTIVE FILTERS</Text>
                    <motion.div
                      key={getActiveFilterCount()}
                      variants={statUpdateFlash}
                      initial="hidden"
                      animate="visible"
                    >
                      <Text fontSize="2xl" fontWeight="700" color="#2D2D2D">{getActiveFilterCount()}</Text>
                    </motion.div>
                  </Box>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  style={{ flex: 1 }}
                >
                  <Box>
                    <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" fontWeight="600">PROVINCES</Text>
                    <motion.div
                      key={selectedProvinces.length}
                      variants={statUpdateFlash}
                      initial="hidden"
                      animate="visible"
                    >
                      <Text fontSize="2xl" fontWeight="700" color="#2D2D2D">{selectedProvinces.length}/10</Text>
                    </motion.div>
                  </Box>
                </motion.div>
                <motion.div
                  {...resetButtonHover}
                >
                  <Box
                    px={6}
                    py={3}
                    bg="#FFB162"
                    color="white"
                    fontSize="sm"
                    fontWeight="700"
                    cursor="pointer"
                    onClick={resetAllFilters}
                  >
                    RESET ALL
                  </Box>
                </motion.div>
              </HStack>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Provinces */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          style={{ width: "100%" }}
        >
          <VStack spacing={6} w="100%" align="stretch">
            <HStack justify="space-between">
              <HStack spacing={8}>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 20 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <Box w="2px" h="20px" bg="#FFB162" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, letterSpacing: "0px" }}
                  animate={{ opacity: 1, letterSpacing: "2px" }}
                  transition={{ delay: 0.55, duration: 0.4 }}
                >
                  <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)">
                    PROVINCES
                  </Text>
                </motion.div>
              </HStack>
              <HStack spacing={4}>
                <motion.div
                  key={selectedProvinces.length}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <Text fontSize="xs" fontWeight="700" color="rgba(0, 0, 0, 0.3)">
                    {selectedProvinces.length}/10
                  </Text>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.15, color: "#e99d4f" }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Text
                    fontSize="xs"
                    fontWeight="700"
                    color="#FFB162"
                    cursor="pointer"
                    onClick={() => selectedProvinces.length === PROVINCES.length ? clearProvinces() : setSelectedProvinces([...PROVINCES])}
                    transition="color 0.2s"
                  >
                    {selectedProvinces.length === PROVINCES.length ? 'CLEAR' : 'ALL'}
                  </Text>
                </motion.div>
              </HStack>
            </HStack>

            <motion.div
              variants={provinceGridStagger}
              initial="hidden"
              animate="visible"
            >
              <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                {PROVINCES.map((province) => (
                  <motion.div
                    key={province}
                    variants={provinceChipEntry}
                    {...provinceChipHover}
                  >
                    <Box
                      py={4}
                      px={5}
                      bg={selectedProvinces.includes(province) ? "#2D2D2D" : "white"}
                      color={selectedProvinces.includes(province) ? "white" : "#2D2D2D"}
                      fontSize="sm"
                      fontWeight="600"
                      cursor="pointer"
                      onClick={() => toggleProvince(province)}
                      transition="all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94)"
                    >
                      <HStack justify="space-between">
                        <Text>{province}</Text>
                        <AnimatePresence>
                          {selectedProvinces.includes(province) && (
                            <motion.div
                              variants={provinceChipSelect}
                              initial="hidden"
                              animate="visible"
                              exit="exit"
                            >
                              <Box w="8px" h="8px" bg="white" borderRadius="full" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </HStack>
                    </Box>
                  </motion.div>
                ))}
              </Grid>
            </motion.div>
          </VStack>
        </motion.div>

        {/* Domain Quick Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          style={{ width: "100%" }}
        >
          <VStack spacing={6} w="100%" align="stretch">
            <HStack spacing={8}>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 20 }}
                transition={{ delay: 0.65, duration: 0.4 }}
              >
                <Box w="2px" h="20px" bg="#FFB162" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, letterSpacing: "0px" }}
                animate={{ opacity: 1, letterSpacing: "2px" }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                <Text fontSize="xs" fontWeight="800" color="rgba(0, 0, 0, 0.4)">
                  EXPLORE DOMAINS
                </Text>
              </motion.div>
            </HStack>

            <SimpleGrid columns={3} spacing={4}>
              {[
                { to: "/data/electoral", label: "Electoral", desc: "Constituencies, voters, turnout", color: "#2D2D2D" },
                { to: "/data/economic", label: "Economic", desc: "Mining, energy, economic zones", color: "#FFB162" },
                { to: "/data/political", label: "Political", desc: "Institutions, boundaries", color: "rgba(0, 0, 0, 0.2)" },
              ].map((domain, index) => (
                <motion.div
                  key={domain.label}
                  variants={domainLinkEntry}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: 0.75 + index * 0.1 }}
                  {...domainLinkHover}
                >
                  <Box
                    as={Link}
                    to={domain.to}
                    display="block"
                    p={6}
                    bg="white"
                    borderLeft="4px solid"
                    borderColor={domain.color}
                    cursor="pointer"
                  >
                    <Text fontSize="lg" fontWeight="700" color="#2D2D2D" mb={2}>{domain.label}</Text>
                    <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)">
                      {domain.desc}
                    </Text>
                  </Box>
                </motion.div>
              ))}
            </SimpleGrid>
          </VStack>
        </motion.div>

        {/* 3D Map Link */}
        <motion.div
          variants={mapButtonEntry}
          initial="hidden"
          animate="visible"
          transition={{ delay: 1 }}
          style={{ width: "100%" }}
          {...mapButtonHover}
        >
          <Box
            as={Link}
            to="/map"
            display="block"
            w="100%"
            py={5}
            bg="#2D2D2D"
            color="white"
            fontSize="sm"
            fontWeight="800"
            letterSpacing="2px"
            textAlign="center"
            cursor="pointer"
          >
            VIEW 3D MAP →
          </Box>
        </motion.div>
      </VStack>
    </motion.div>
  );
}
