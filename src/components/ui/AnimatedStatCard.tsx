import { Box, Text, Stat, StatLabel, StatNumber, StatHelpText } from "@chakra-ui/react";
import { motion, animate, LayoutGroup } from "framer-motion";
import { useEffect, useState, memo } from "react";
import {
  statCardEntry,
  statCardHover,
  dataCardEntry,
  dataCardHover,
  skeletonPulse,
} from "@/components/motion";

interface AnimatedStatCardProps {
  label: string;
  value: number | string;
  helpText?: string;
  format?: (value: number) => string;
  delay?: number;
}

// Memoized counter that only animates when value changes
const AnimatedCounter = memo(function AnimatedCounter({
  value,
  format
}: {
  value: number;
  format?: (n: number) => string
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isFirstRender, setIsFirstRender] = useState(true);

  useEffect(() => {
    if (isFirstRender) {
      // On first render, animate from 0
      const controls = animate(0, value, {
        duration: 1.2,
        ease: [0.34, 1.56, 0.64, 1],
        onUpdate: (latest) => setDisplayValue(Math.round(latest)),
      });
      setIsFirstRender(false);
      return () => controls.stop();
    } else {
      // On subsequent renders, animate from previous value
      const controls = animate(displayValue, value, {
        duration: 0.6,
        ease: "easeOut",
        onUpdate: (latest) => setDisplayValue(Math.round(latest)),
      });
      return () => controls.stop();
    }
  }, [value]);

  return <>{format ? format(displayValue) : displayValue}</>;
});

// Memoized stat card - only re-renders when its own props change
export const AnimatedStatCard = memo(function AnimatedStatCard({
  label,
  value,
  helpText,
  format,
  delay = 0
}: AnimatedStatCardProps) {
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const displayValue = typeof value === 'string' && isNaN(parseFloat(value)) ? value : undefined;

  return (
    <motion.div
      layout
      layoutId={`stat-card-${label}`}
      variants={statCardEntry}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      {...statCardHover}
    >
      <Box
        bg="white"
        p={8}
        borderRadius="none"
        cursor="default"
      >
        <Stat>
          <StatLabel
            fontSize="xs"
            fontWeight="600"
            color="rgba(0, 0, 0, 0.4)"
            letterSpacing="0.5px"
          >
            {label}
          </StatLabel>
          <motion.div
            key={`value-${numericValue}`}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <StatNumber fontSize="5xl" fontWeight="700" color="#2D2D2D">
              {displayValue || (
                <AnimatedCounter value={numericValue} format={format} />
              )}
            </StatNumber>
          </motion.div>
          {helpText && (
            <StatHelpText fontSize="sm" color="rgba(0, 0, 0, 0.5)">
              {helpText}
            </StatHelpText>
          )}
        </Stat>
      </Box>
    </motion.div>
  );
});

interface AnimatedDataCardProps {
  title: string;
  description: string;
  isHighlighted?: boolean;
  delay?: number;
}

// Memoized data card
export const AnimatedDataCard = memo(function AnimatedDataCard({
  title,
  description,
  isHighlighted = false,
  delay = 0
}: AnimatedDataCardProps) {
  return (
    <motion.div
      layout
      layoutId={`data-card-${title}`}
      variants={dataCardEntry}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      {...dataCardHover}
    >
      <Box
        bg="white"
        p={6}
        borderRadius="none"
        borderLeft="4px solid"
        borderColor={isHighlighted ? "#2D2D2D" : "rgba(0, 0, 0, 0.2)"}
        transition="border-color 0.25s"
        _hover={{
          borderColor: isHighlighted ? "#2D2D2D" : "#FFB162",
        }}
      >
        <Text fontSize="md" fontWeight="600" color="#2D2D2D" mb={2}>
          {title}
        </Text>
        <motion.div
          key={description}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <Text fontSize="sm" color="rgba(0, 0, 0, 0.6)">
            {description}
          </Text>
        </motion.div>
      </Box>
    </motion.div>
  );
});

// Loading skeleton with shimmer animation
export const StatCardSkeleton = memo(function StatCardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box bg="white" p={8} borderRadius="none">
        <motion.div {...skeletonPulse}>
          <Box h="12px" w="80px" bg="rgba(0,0,0,0.08)" mb={4} borderRadius="2px" />
          <Box h="48px" w="120px" bg="rgba(0,0,0,0.08)" mb={2} borderRadius="2px" />
          <Box h="14px" w="100px" bg="rgba(0,0,0,0.05)" borderRadius="2px" />
        </motion.div>
      </Box>
    </motion.div>
  );
});
