import {
  Box,
  Text,
  HStack,
  VStack,
  Input,
  InputGroup,
  InputLeftElement,
  Tag,
  TagLabel,
  TagCloseButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Button,
} from "@chakra-ui/react";
import { Search2Icon, ChevronDownIcon } from "@chakra-ui/icons";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useFilterStore, PROVINCES } from "@/state/filterStore";
import {
  filterTagEntry,
  filterPanelCollapse,
  listItemEntry,
  listStagger
} from "@/components/motion";

interface FilterBarProps {
  domain: "electoral" | "economic" | "political";
  filterOptions: {
    votingPatterns?: string[];
    minerals?: string[];
    energyTypes?: string[];
    zoneTypes?: string[];
    institutionTypes?: string[];
  };
}

// Unique: search bar slide down animation
const searchBarEntry = {
  hidden: { opacity: 0, y: -15, scaleY: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scaleY: 1,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// Unique: dropdown buttons cascade animation
const dropdownButtonEntry = {
  hidden: { opacity: 0, x: -8, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.3, ease: "easeOut" }
  }
};

// Unique: filter count badge pop
const filterCountBadge = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 500, damping: 20 }
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: { duration: 0.15 }
  }
};

// Unique: clear button reveal
const clearButtonReveal = {
  hidden: { opacity: 0, x: 15, width: 0 },
  visible: {
    opacity: 1,
    x: 0,
    width: "auto",
    transition: { duration: 0.25, ease: "easeOut" }
  },
  exit: {
    opacity: 0,
    x: 15,
    width: 0,
    transition: { duration: 0.2 }
  }
};

// Unique: toggle button flip
const toggleButtonFlip = {
  whileHover: { scale: 1.1, rotateX: 10 },
  whileTap: { scale: 0.9 }
};

// Unique: menu item check indicator
const menuCheckIndicator = {
  hidden: { scale: 0, rotate: -90 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 400, damping: 15 }
  },
  exit: {
    scale: 0,
    rotate: 90,
    transition: { duration: 0.12 }
  }
};

// Unique: active tags container slide
const activeTagsContainer = {
  hidden: { opacity: 0, height: 0, marginTop: 0 },
  visible: {
    opacity: 1,
    height: "auto",
    marginTop: 8,
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] }
  },
  exit: {
    opacity: 0,
    height: 0,
    marginTop: 0,
    transition: { duration: 0.2, ease: "easeIn" }
  }
};

// Unique: clear domain link fade
const clearDomainLink = {
  hidden: { opacity: 0, x: -5 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: 0.25, duration: 0.2 }
  }
};

export function FilterBar({ domain, filterOptions }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(true);

  const {
    selectedProvinces,
    searchQuery,
    electoral,
    economic,
    political,
    toggleProvince,
    clearProvinces,
    setSelectedProvinces,
    setSearchQuery,
    toggleVotingPattern,
    setElectoralFilter,
    clearElectoralFilters,
    toggleMineral,
    toggleZoneType,
    toggleEnergyType,
    setEconomicFilter,
    clearEconomicFilters,
    toggleInstitutionType,
    clearPoliticalFilters,
    hasActiveFilters,
    resetAllFilters,
  } = useFilterStore();

  const activeTags: { label: string; onRemove: () => void; key: string }[] = [];

  // Province tags
  selectedProvinces.forEach((province) => {
    activeTags.push({
      key: `province-${province}`,
      label: province,
      onRemove: () => toggleProvince(province),
    });
  });

  // Domain-specific tags
  if (domain === "electoral") {
    electoral.votingPatterns.forEach((pattern) => {
      activeTags.push({
        key: `pattern-${pattern}`,
        label: `Pattern: ${pattern}`,
        onRemove: () => toggleVotingPattern(pattern),
      });
    });
    if (electoral.minTurnout !== null || electoral.maxTurnout !== null) {
      activeTags.push({
        key: "turnout-range",
        label: `Turnout: ${electoral.minTurnout ?? 0}% - ${electoral.maxTurnout ?? 100}%`,
        onRemove: () => {
          setElectoralFilter("minTurnout", null);
          setElectoralFilter("maxTurnout", null);
        },
      });
    }
  }

  if (domain === "economic") {
    economic.minerals.forEach((mineral) => {
      activeTags.push({
        key: `mineral-${mineral}`,
        label: `Mineral: ${mineral}`,
        onRemove: () => toggleMineral(mineral),
      });
    });
    economic.energyTypes.forEach((type) => {
      activeTags.push({
        key: `energy-${type}`,
        label: `Energy: ${type}`,
        onRemove: () => toggleEnergyType(type),
      });
    });
    economic.zoneTypes.forEach((type) => {
      activeTags.push({
        key: `zone-${type}`,
        label: `Zone: ${type}`,
        onRemove: () => toggleZoneType(type),
      });
    });
    if (economic.mineStatus !== "all") {
      activeTags.push({
        key: "mine-status",
        label: `Status: ${economic.mineStatus}`,
        onRemove: () => setEconomicFilter("mineStatus", "all"),
      });
    }
  }

  if (domain === "political") {
    political.institutionTypes.forEach((type) => {
      activeTags.push({
        key: `institution-${type}`,
        label: type.replace(/_/g, " "),
        onRemove: () => toggleInstitutionType(type),
      });
    });
  }

  const clearDomainFilters = () => {
    if (domain === "electoral") clearElectoralFilters();
    if (domain === "economic") clearEconomicFilters();
    if (domain === "political") clearPoliticalFilters();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <Box bg="white" mb={6} overflow="hidden">
        {/* Filter Header */}
        <HStack justify="space-between" p={4} borderBottom="1px solid" borderColor="rgba(0,0,0,0.05)">
          <HStack spacing={4}>
            <motion.div
              initial={{ opacity: 0, letterSpacing: "0px" }}
              animate={{ opacity: 1, letterSpacing: "1px" }}
              transition={{ duration: 0.4 }}
            >
              <Text fontSize="xs" fontWeight="700" color="rgba(0,0,0,0.4)">
                FILTERS
              </Text>
            </motion.div>
            <AnimatePresence mode="wait">
              {hasActiveFilters() && (
                <motion.div
                  variants={filterCountBadge}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <Tag size="sm" bg="#FFB162" color="white" borderRadius="none">
                    <TagLabel>{activeTags.length} active</TagLabel>
                  </Tag>
                </motion.div>
              )}
            </AnimatePresence>
          </HStack>
          <HStack spacing={4}>
            <AnimatePresence>
              {hasActiveFilters() && (
                <motion.div
                  variants={clearButtonReveal}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <Text
                    fontSize="xs"
                    fontWeight="600"
                    color="#FFB162"
                    cursor="pointer"
                    onClick={resetAllFilters}
                    _hover={{ color: "#A35139" }}
                    transition="color 0.2s"
                  >
                    Clear all
                  </Text>
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div {...toggleButtonFlip}>
              <Text
                fontSize="xs"
                fontWeight="600"
                color="rgba(0,0,0,0.4)"
                cursor="pointer"
                onClick={() => setIsOpen(!isOpen)}
                _hover={{ color: "#2D2D2D" }}
                transition="color 0.2s"
              >
                {isOpen ? "Hide" : "Show"}
              </Text>
            </motion.div>
          </HStack>
        </HStack>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              variants={filterPanelCollapse}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <VStack align="stretch" spacing={4} p={4}>
                {/* Search */}
                <motion.div
                  variants={searchBarEntry}
                  initial="hidden"
                  animate="visible"
                >
                  <InputGroup size="sm">
                    <InputLeftElement>
                      <Search2Icon color="rgba(0,0,0,0.3)" />
                    </InputLeftElement>
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      borderRadius="none"
                      border="1px solid"
                      borderColor="rgba(0,0,0,0.1)"
                      transition="all 0.25s"
                      _focus={{ borderColor: "#FFB162", boxShadow: "0 0 0 1px #FFB162" }}
                    />
                  </InputGroup>
                </motion.div>

                {/* Filter Dropdowns */}
                <motion.div
                  variants={listStagger}
                  initial="hidden"
                  animate="visible"
                >
                  <HStack spacing={3} flexWrap="wrap">
                    {/* Province Filter */}
                    <motion.div variants={dropdownButtonEntry}>
                      <Menu closeOnSelect={false}>
                        <MenuButton
                          as={Button}
                          size="sm"
                          variant="outline"
                          rightIcon={<ChevronDownIcon />}
                          borderRadius="none"
                          fontWeight="500"
                          borderColor="rgba(0,0,0,0.1)"
                          transition="all 0.25s"
                          _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                          _active={{ borderColor: "#FFB162" }}
                        >
                          Province {selectedProvinces.length > 0 && `(${selectedProvinces.length})`}
                        </MenuButton>
                        <MenuList borderRadius="none" maxH="300px" overflowY="auto">
                          <MenuItem
                            fontSize="sm"
                            onClick={() => selectedProvinces.length === PROVINCES.length ? clearProvinces() : setSelectedProvinces([...PROVINCES])}
                            transition="background 0.15s"
                          >
                            {selectedProvinces.length === PROVINCES.length ? "Clear All" : "Select All"}
                          </MenuItem>
                          <MenuDivider />
                          {PROVINCES.map((province) => (
                            <MenuItem
                              key={province}
                              fontSize="sm"
                              bg={selectedProvinces.includes(province) ? "rgba(0,0,0,0.05)" : "transparent"}
                              onClick={() => toggleProvince(province)}
                              transition="background 0.15s"
                            >
                              <HStack justify="space-between" w="100%">
                                <Text>{province}</Text>
                                <AnimatePresence>
                                  {selectedProvinces.includes(province) && (
                                    <motion.div
                                      variants={menuCheckIndicator}
                                      initial="hidden"
                                      animate="visible"
                                      exit="exit"
                                    >
                                      <Box w="8px" h="8px" bg="#2D2D2D" borderRadius="full" />
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </HStack>
                            </MenuItem>
                          ))}
                        </MenuList>
                      </Menu>
                    </motion.div>

                    {/* Electoral-specific filters */}
                    {domain === "electoral" && filterOptions.votingPatterns && filterOptions.votingPatterns.length > 0 && (
                      <motion.div variants={dropdownButtonEntry}>
                        <Menu closeOnSelect={false}>
                          <MenuButton
                            as={Button}
                            size="sm"
                            variant="outline"
                            rightIcon={<ChevronDownIcon />}
                            borderRadius="none"
                            fontWeight="500"
                            borderColor="rgba(0,0,0,0.1)"
                            transition="all 0.25s"
                            _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                          >
                            Voting Pattern {electoral.votingPatterns.length > 0 && `(${electoral.votingPatterns.length})`}
                          </MenuButton>
                          <MenuList borderRadius="none">
                            {filterOptions.votingPatterns.map((pattern) => (
                              <MenuItem
                                key={pattern}
                                fontSize="sm"
                                bg={electoral.votingPatterns.includes(pattern) ? "rgba(0,0,0,0.05)" : "transparent"}
                                onClick={() => toggleVotingPattern(pattern)}
                                textTransform="capitalize"
                                transition="background 0.15s"
                              >
                                <HStack justify="space-between" w="100%">
                                  <Text>{pattern}</Text>
                                  <AnimatePresence>
                                    {electoral.votingPatterns.includes(pattern) && (
                                      <motion.div
                                        variants={menuCheckIndicator}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                      >
                                        <Box w="8px" h="8px" bg="#2D2D2D" borderRadius="full" />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </HStack>
                              </MenuItem>
                            ))}
                          </MenuList>
                        </Menu>
                      </motion.div>
                    )}

                    {/* Economic-specific filters */}
                    {domain === "economic" && (
                      <>
                        {filterOptions.minerals && filterOptions.minerals.length > 0 && (
                          <motion.div variants={dropdownButtonEntry}>
                            <Menu closeOnSelect={false}>
                              <MenuButton
                                as={Button}
                                size="sm"
                                variant="outline"
                                rightIcon={<ChevronDownIcon />}
                                borderRadius="none"
                                fontWeight="500"
                                borderColor="rgba(0,0,0,0.1)"
                                transition="all 0.25s"
                                _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                              >
                                Mineral {economic.minerals.length > 0 && `(${economic.minerals.length})`}
                              </MenuButton>
                              <MenuList borderRadius="none" maxH="300px" overflowY="auto">
                                {filterOptions.minerals.map((mineral) => (
                                  <MenuItem
                                    key={mineral}
                                    fontSize="sm"
                                    bg={economic.minerals.includes(mineral) ? "rgba(0,0,0,0.05)" : "transparent"}
                                    onClick={() => toggleMineral(mineral)}
                                    transition="background 0.15s"
                                  >
                                    <HStack justify="space-between" w="100%">
                                      <Text>{mineral}</Text>
                                      <AnimatePresence>
                                        {economic.minerals.includes(mineral) && (
                                          <motion.div
                                            variants={menuCheckIndicator}
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                          >
                                            <Box w="8px" h="8px" bg="#2D2D2D" borderRadius="full" />
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </HStack>
                                  </MenuItem>
                                ))}
                              </MenuList>
                            </Menu>
                          </motion.div>
                        )}

                        {filterOptions.energyTypes && filterOptions.energyTypes.length > 0 && (
                          <motion.div variants={dropdownButtonEntry}>
                            <Menu closeOnSelect={false}>
                              <MenuButton
                                as={Button}
                                size="sm"
                                variant="outline"
                                rightIcon={<ChevronDownIcon />}
                                borderRadius="none"
                                fontWeight="500"
                                borderColor="rgba(0,0,0,0.1)"
                                transition="all 0.25s"
                                _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                              >
                                Energy Type {economic.energyTypes.length > 0 && `(${economic.energyTypes.length})`}
                              </MenuButton>
                              <MenuList borderRadius="none">
                                {filterOptions.energyTypes.map((type) => (
                                  <MenuItem
                                    key={type}
                                    fontSize="sm"
                                    bg={economic.energyTypes.includes(type) ? "rgba(0,0,0,0.05)" : "transparent"}
                                    onClick={() => toggleEnergyType(type)}
                                    transition="background 0.15s"
                                  >
                                    <HStack justify="space-between" w="100%">
                                      <Text>{type}</Text>
                                      <AnimatePresence>
                                        {economic.energyTypes.includes(type) && (
                                          <motion.div
                                            variants={menuCheckIndicator}
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                          >
                                            <Box w="8px" h="8px" bg="#2D2D2D" borderRadius="full" />
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </HStack>
                                  </MenuItem>
                                ))}
                              </MenuList>
                            </Menu>
                          </motion.div>
                        )}

                        <motion.div variants={dropdownButtonEntry}>
                          <Menu closeOnSelect>
                            <MenuButton
                              as={Button}
                              size="sm"
                              variant="outline"
                              rightIcon={<ChevronDownIcon />}
                              borderRadius="none"
                              fontWeight="500"
                              borderColor="rgba(0,0,0,0.1)"
                              transition="all 0.25s"
                              _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                            >
                              Mine Status
                            </MenuButton>
                            <MenuList borderRadius="none">
                              {["all", "operational", "closed"].map((status) => (
                                <MenuItem
                                  key={status}
                                  fontSize="sm"
                                  bg={economic.mineStatus === status ? "rgba(0,0,0,0.05)" : "transparent"}
                                  onClick={() => setEconomicFilter("mineStatus", status as "all" | "operational" | "closed")}
                                  textTransform="capitalize"
                                  transition="background 0.15s"
                                >
                                  {status}
                                </MenuItem>
                              ))}
                            </MenuList>
                          </Menu>
                        </motion.div>
                      </>
                    )}

                    {/* Political-specific filters */}
                    {domain === "political" && filterOptions.institutionTypes && filterOptions.institutionTypes.length > 0 && (
                      <motion.div variants={dropdownButtonEntry}>
                        <Menu closeOnSelect={false}>
                          <MenuButton
                            as={Button}
                            size="sm"
                            variant="outline"
                            rightIcon={<ChevronDownIcon />}
                            borderRadius="none"
                            fontWeight="500"
                            borderColor="rgba(0,0,0,0.1)"
                            transition="all 0.25s"
                            _hover={{ borderColor: "#FFB162", transform: "translateY(-1px)" }}
                          >
                            Institution Type {political.institutionTypes.length > 0 && `(${political.institutionTypes.length})`}
                          </MenuButton>
                          <MenuList borderRadius="none" maxH="300px" overflowY="auto">
                            {filterOptions.institutionTypes.map((type) => (
                              <MenuItem
                                key={type}
                                fontSize="sm"
                                bg={political.institutionTypes.includes(type) ? "rgba(0,0,0,0.05)" : "transparent"}
                                onClick={() => toggleInstitutionType(type)}
                                transition="background 0.15s"
                              >
                                <HStack justify="space-between" w="100%">
                                  <Text>{type.replace(/_/g, " ")}</Text>
                                  <AnimatePresence>
                                    {political.institutionTypes.includes(type) && (
                                      <motion.div
                                        variants={menuCheckIndicator}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                      >
                                        <Box w="8px" h="8px" bg="#2D2D2D" borderRadius="full" />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </HStack>
                              </MenuItem>
                            ))}
                          </MenuList>
                        </Menu>
                      </motion.div>
                    )}
                  </HStack>
                </motion.div>

                {/* Active Filter Tags */}
                <AnimatePresence>
                  {activeTags.length > 0 && (
                    <motion.div
                      variants={activeTagsContainer}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <HStack spacing={2} flexWrap="wrap">
                        <AnimatePresence mode="popLayout">
                          {activeTags.map((tag) => (
                            <motion.div
                              key={tag.key}
                              layout
                              variants={filterTagEntry}
                              initial="hidden"
                              animate="visible"
                              exit="exit"
                            >
                              <Tag
                                size="sm"
                                bg="#2D2D2D"
                                color="white"
                                borderRadius="none"
                                mb={1}
                                transition="transform 0.15s"
                                _hover={{ transform: "scale(1.02)" }}
                              >
                                <TagLabel>{tag.label}</TagLabel>
                                <TagCloseButton
                                  onClick={tag.onRemove}
                                  transition="opacity 0.15s"
                                  _hover={{ opacity: 0.7 }}
                                />
                              </Tag>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        {activeTags.length > 2 && (
                          <motion.div
                            variants={clearDomainLink}
                            initial="hidden"
                            animate="visible"
                          >
                            <Text
                              fontSize="xs"
                              color="#FFB162"
                              cursor="pointer"
                              onClick={clearDomainFilters}
                              _hover={{ color: "#A35139" }}
                              transition="color 0.2s"
                            >
                              Clear domain filters
                            </Text>
                          </motion.div>
                        )}
                      </HStack>
                    </motion.div>
                  )}
                </AnimatePresence>
              </VStack>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </motion.div>
  );
}
