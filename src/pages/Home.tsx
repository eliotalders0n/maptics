import { Box, HStack } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { dataService, type DataStats } from "@/services/dataService";
import { TopBar, LeftSidebar, RightSidebar, ControlCenter } from "@/components/home";

export default function Home() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [stats, setStats] = useState<DataStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dataService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  return (
    <Box minH="100vh" bg="#efefef" position="relative" overflow="hidden">
      <TopBar />

      <HStack align="start" spacing={0} h="calc(100vh - 90px)">
        <LeftSidebar
          activeSection={activeSection}
          onSectionClick={setActiveSection}
        />

        <Box
          flex="1"
          h="100%"
          display="flex"
          alignItems="flex-start"
          justifyContent="center"
          px={12}
          py={12}
          overflowY="auto"
        >
          <ControlCenter />
        </Box>

        <RightSidebar stats={stats} loading={loading} />
      </HStack>
    </Box>
  );
}
