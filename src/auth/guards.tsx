import { Navigate } from "react-router-dom";
import { Spinner, Flex } from "@chakra-ui/react";
import { useAuth } from "./AuthProvider";

export default function Protected({ children }: any) {
  const { user, loading, isConfigured } = useAuth();

  // If Firebase isn't configured, skip auth and let the app through
  if (!isConfigured) return children;

  if (loading) {
    return (
      <Flex h="100vh" align="center" justify="center">
        <Spinner size="xl" color="brand.500" />
      </Flex>
    );
  }

  if (!user) return <Navigate to="/login" />;

  return children;
}
