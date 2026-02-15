import { Box, Text, VStack, HStack } from "@chakra-ui/react";
import { motion, AnimatePresence } from "framer-motion";
import { memo } from "react";
import {
  sidebarSectionEntry,
  sidebarStatValue,
  listItemEntry,
  listItemHover,
  listStagger,
} from "@/components/motion";

// Memoized sidebar stat item - only re-renders when value changes
export const SidebarStat = memo(function SidebarStat({
  label,
  value,
  delay = 0
}: {
  label: string;
  value: string | number;
  delay?: number;
}) {
  return (
    <motion.div
      layout
      layoutId={`sidebar-stat-${label}`}
      key={`${label}-${value}`}
      variants={sidebarStatValue}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
    >
      <Box>
        <Text fontSize="xs" color="rgba(0, 0, 0, 0.5)" mb={1}>
          {label}
        </Text>
        <motion.div
          key={value}
          initial={{ opacity: 0.5, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <Text fontSize="lg" fontWeight="700" color="#2D2D2D">
            {value}
          </Text>
        </motion.div>
      </Box>
    </motion.div>
  );
});

// Memoized sidebar section
export const SidebarSection = memo(function SidebarSection({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      layout
      layoutId={`sidebar-section-${title}`}
      variants={sidebarSectionEntry}
    >
      <Box>
        <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
          {title}
        </Text>
        <VStack align="stretch" spacing={3}>
          {children}
        </VStack>
      </Box>
    </motion.div>
  );
});

// Memoized list item
export const SidebarListItem = memo(function SidebarListItem({
  label,
  value,
  formatLabel
}: {
  label: string;
  value: number;
  formatLabel?: (label: string) => string;
}) {
  return (
    <motion.div
      layout
      layoutId={`list-item-${label}`}
      variants={listItemEntry}
      {...listItemHover}
    >
      <HStack justify="space-between">
        <Text fontSize="sm" color="#2D2D2D">
          {formatLabel ? formatLabel(label) : label}
        </Text>
        <motion.span
          key={value}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <Text fontSize="sm" fontWeight="700" color="rgba(0, 0, 0, 0.5)">{value}</Text>
        </motion.span>
      </HStack>
    </motion.div>
  );
});

// Memoized sidebar list
export const SidebarList = memo(function SidebarList({
  title,
  items,
  formatLabel,
  maxHeight
}: {
  title: string;
  items: Record<string, number>;
  formatLabel?: (label: string) => string;
  maxHeight?: string;
}) {
  const sortedItems = Object.entries(items).sort((a, b) => b[1] - a[1]);

  if (sortedItems.length === 0) return null;

  return (
    <motion.div
      layout
      layoutId={`sidebar-list-${title}`}
      variants={sidebarSectionEntry}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
    >
      <Box>
        <Text fontSize="xs" fontWeight="600" color="rgba(0, 0, 0, 0.4)" mb={4} letterSpacing="0.5px">
          {title}
        </Text>
        <motion.div variants={listStagger} initial="hidden" animate="visible">
          <VStack
            align="stretch"
            spacing={2}
            maxH={maxHeight}
            overflowY={maxHeight ? "auto" : undefined}
            css={maxHeight ? {
              '&::-webkit-scrollbar': { width: '3px' },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
              '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 0, 0, 0.15)', borderRadius: '10px' },
            } : undefined}
          >
            <AnimatePresence mode="popLayout">
              {sortedItems.map(([label, value]) => (
                <SidebarListItem
                  key={label}
                  label={label}
                  value={value}
                  formatLabel={formatLabel}
                />
              ))}
            </AnimatePresence>
          </VStack>
        </motion.div>
      </Box>
    </motion.div>
  );
});

// Memoized footer
export const SidebarFooter = memo(function SidebarFooter({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <motion.div
      layout
      layoutId="sidebar-footer"
      variants={sidebarSectionEntry}
      style={{ marginTop: 'auto' }}
    >
      <Box>
        <Text fontSize="xs" color="rgba(0, 0, 0, 0.4)" mb={2}>
          {label}
        </Text>
        <Text fontSize="sm" fontWeight="600" color="#2D2D2D">
          {value}
        </Text>
      </Box>
    </motion.div>
  );
});
