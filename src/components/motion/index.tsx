import { motion, AnimatePresence, Variants } from "framer-motion";
import { Box } from "@chakra-ui/react";
import { ReactNode } from "react";

// Create motion-enabled Chakra components
export const MotionBox = motion(Box);

// ============================================
// UNIQUE ANIMATIONS FOR EACH ACTION TYPE
// ============================================

// 1. PAGE HEADER - Dramatic sweep from left with blur
export const pageHeaderEntry: Variants = {
  hidden: { opacity: 0, x: -40, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
  }
};

// 2. STAT CARDS - Rise up with bounce
export const statCardEntry: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.34, 1.56, 0.64, 1] // overshoot bounce
    }
  }
};

// 3. STAT CARD HOVER - Lift with shadow expansion
export const statCardHover = {
  whileHover: {
    y: -6,
    boxShadow: "0 16px 32px rgba(0, 0, 0, 0.12)",
    transition: { duration: 0.25, ease: "easeOut" }
  },
  whileTap: { scale: 0.98 }
};

// 4. DATA BREAKDOWN CARDS - Slide in from left with rotation
export const dataCardEntry: Variants = {
  hidden: { opacity: 0, x: -25, rotateY: -8 },
  visible: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 5. DATA CARD HOVER - Border glow effect
export const dataCardHover = {
  whileHover: {
    x: 6,
    borderLeftColor: "#FFB162",
    transition: { duration: 0.2, ease: "easeOut" }
  }
};

// 6. SIDEBAR SECTION - Fade in with vertical stagger
export const sidebarSectionEntry: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

// 7. SIDEBAR STAT VALUE - Pop in with scale
export const sidebarStatValue: Variants = {
  hidden: { opacity: 0, scale: 0.7 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.35,
      ease: [0.34, 1.56, 0.64, 1]
    }
  }
};

// 8. FILTER TAG ENTRY - Elastic pop in
export const filterTagEntry: Variants = {
  hidden: { opacity: 0, scale: 0.5, y: -8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 15
    }
  },
  exit: {
    opacity: 0,
    scale: 0.3,
    y: 8,
    transition: { duration: 0.15, ease: "easeIn" }
  }
};

// 9. FILTER PANEL COLLAPSE - Smooth accordion
export const filterPanelCollapse: Variants = {
  hidden: {
    height: 0,
    opacity: 0,
    marginTop: 0,
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] }
  },
  visible: {
    height: "auto",
    opacity: 1,
    marginTop: 16,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
  }
};

// 10. PROVINCE CHIP - Cascade from center
export const provinceChipEntry: Variants = {
  hidden: { opacity: 0, scale: 0.8, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" }
  }
};

// 11. PROVINCE CHIP SELECTION - Pulse effect
export const provinceChipSelect: Variants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 20
    }
  },
  exit: {
    scale: 0,
    rotate: 180,
    transition: { duration: 0.2 }
  }
};

// 12. PROVINCE CHIP HOVER - Gentle lift
export const provinceChipHover = {
  whileHover: {
    scale: 1.03,
    y: -3,
    transition: { duration: 0.15, ease: "easeOut" }
  },
  whileTap: { scale: 0.97 }
};

// 13. MINERAL CHIP - Flip in
export const mineralChipEntry: Variants = {
  hidden: { opacity: 0, rotateX: -60, y: 10 },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 14. MINERAL CHIP HOVER - Glow up
export const mineralChipHover = {
  whileHover: {
    scale: 1.08,
    y: -4,
    boxShadow: "0 8px 20px rgba(255, 177, 98, 0.25)",
    transition: { duration: 0.2, ease: "easeOut" }
  }
};

// 15. LIST ITEM (types, patterns) - Stagger slide
export const listItemEntry: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: "easeOut" }
  }
};

// 16. LIST ITEM HOVER - Indent right
export const listItemHover = {
  whileHover: {
    x: 6,
    color: "#FFB162",
    transition: { duration: 0.15, ease: "easeOut" }
  }
};

// 17. LOADING SKELETON - Shimmer wave
export const skeletonShimmer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3 }
  }
};

export const skeletonPulse = {
  animate: {
    opacity: [0.4, 0.7, 0.4],
    transition: {
      duration: 1.2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

// 18. ERROR ALERT - Shake in
export const errorAlertEntry: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: [0, -5, 5, -3, 3, 0],
    transition: {
      opacity: { duration: 0.3 },
      x: { duration: 0.5, ease: "easeOut" }
    }
  }
};

// 19. DOMAIN LINK CARD - Tilt entry
export const domainLinkEntry: Variants = {
  hidden: { opacity: 0, y: 20, rotateX: 15 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 20. DOMAIN LINK HOVER - Slide and elevate
export const domainLinkHover = {
  whileHover: {
    x: 6,
    scale: 1.02,
    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.1)",
    transition: { duration: 0.25, ease: "easeOut" }
  },
  whileTap: { scale: 0.98 }
};

// 21. RESET BUTTON - Attention pulse
export const resetButtonHover = {
  whileHover: {
    scale: 1.05,
    boxShadow: "0 4px 16px rgba(255, 177, 98, 0.4)",
    transition: { duration: 0.2, ease: "easeOut" }
  },
  whileTap: { scale: 0.92 }
};

// 22. DATE BAR ELEMENT - Typewriter reveal
export const dateElementEntry: Variants = {
  hidden: { opacity: 0, x: -15 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 23. DATE BAR DIVIDER - Grow width
export const dateDividerEntry: Variants = {
  hidden: { width: 0, opacity: 0 },
  visible: {
    width: 40,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 24. 3D MAP BUTTON - Emphasis grow
export const mapButtonEntry: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

export const mapButtonHover = {
  whileHover: {
    scale: 1.02,
    boxShadow: "0 10px 30px rgba(45, 45, 45, 0.2)",
    transition: { duration: 0.3, ease: "easeOut" }
  },
  whileTap: { scale: 0.98 }
};

// 25. ACTIVE FILTER PANEL - Slide down with fade
export const activeFilterPanel: Variants = {
  hidden: { opacity: 0, y: -20, height: 0 },
  visible: {
    opacity: 1,
    y: 0,
    height: "auto",
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  },
  exit: {
    opacity: 0,
    y: -20,
    height: 0,
    transition: { duration: 0.3, ease: "easeIn" }
  }
};

// 26. COUNTER NUMBER - Roll up
export const counterRoll: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

// 27. SECTION HEADER LINE - Draw from left
export const headerLineEntry: Variants = {
  hidden: { width: 0, opacity: 0 },
  visible: {
    width: 80,
    opacity: 1,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 28. SECTION LABEL - Fade with tracking expansion
export const sectionLabelEntry: Variants = {
  hidden: { opacity: 0, letterSpacing: "0px" },
  visible: {
    opacity: 1,
    letterSpacing: "3px",
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

// 29. SIDEBAR PANEL - Slide from edge
export const sidebarPanelLeft: Variants = {
  hidden: { x: -100, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

export const sidebarPanelRight: Variants = {
  hidden: { x: 100, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// 30. QUICK STAT COUNTER UPDATE - Flash highlight
export const statUpdateFlash: Variants = {
  hidden: { opacity: 0, scale: 1.2, color: "#FFB162" },
  visible: {
    opacity: 1,
    scale: 1,
    color: "#2D2D2D",
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

// ============================================
// STAGGER CONTAINERS (different timing each)
// ============================================

export const statCardsStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 }
  }
};

export const dataCardsStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.3 }
  }
};

export const sidebarStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

export const listStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.1 }
  }
};

export const provinceGridStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.03, delayChildren: 0.2 }
  }
};

export const mineralChipsStagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.35 }
  }
};

// ============================================
// WRAPPER COMPONENTS
// ============================================

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{ height: "100%", width: "100%" }}
    >
      {children}
    </motion.div>
  );
}

// Re-export AnimatePresence
export { AnimatePresence };
