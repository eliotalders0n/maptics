import { Box, Text, HStack } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { dateElementEntry, dateDividerEntry } from "@/components/motion";

export function TopBar() {
  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
  const day = today.getDate();
  const monthName = today.toLocaleDateString('en-US', { month: 'long' });
  const year = today.getFullYear();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <HStack
        justify="space-between"
        px={8}
        py={6}
        borderBottom="1px solid"
        borderColor="rgba(0, 0, 0, 0.1)"
      >
        <HStack spacing={6} fontSize="2xl" fontWeight="600" color="#2D2D2D">
          <motion.div
            variants={dateElementEntry}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.1 }}
          >
            <Text>{dayName}</Text>
          </motion.div>
          <motion.div
            variants={dateDividerEntry}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.25 }}
          >
            <Box w="40px" h="2px" bg="#2D2D2D" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <Text>{day} {monthName}</Text>
          </motion.div>
        </HStack>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <Text fontSize="2xl" fontWeight="600" color="#2D2D2D">
            {year}
          </Text>
        </motion.div>
      </HStack>
    </motion.div>
  );
}
