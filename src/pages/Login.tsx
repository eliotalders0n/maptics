import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Text,
  VStack,
  Alert,
  AlertIcon,
  useToast,
} from "@chakra-ui/react";
import { useAuth } from "@/auth/AuthProvider";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, signup, isConfigured } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      navigate("/");
    } catch (err: any) {
      toast({
        title: isSignup ? "Signup failed" : "Login failed",
        description: err.message,
        status: "error",
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex minH="100vh" align="center" justify="center" bg="gray.50">
      <Box bg="white" p="xl" rounded="lg" shadow="md" w="100%" maxW="400px">
        <Heading size="lg" mb="lg">
          {isSignup ? "Create Account" : "Sign In"}
        </Heading>

        {!isConfigured && (
          <Alert status="warning" mb="md" rounded="md" fontSize="sm">
            <AlertIcon />
            Firebase is not configured. Add VITE_FIREBASE_* vars to .env
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <VStack spacing="md">
            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>

            <Button
              type="submit"
              colorScheme="brand"
              w="100%"
              isLoading={loading}
              isDisabled={!isConfigured}
            >
              {isSignup ? "Sign Up" : "Sign In"}
            </Button>
          </VStack>
        </form>

        <Text mt="md" textAlign="center" fontSize="sm" color="gray.500">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Button
            variant="link"
            colorScheme="brand"
            size="sm"
            onClick={() => setIsSignup(!isSignup)}
          >
            {isSignup ? "Sign In" : "Sign Up"}
          </Button>
        </Text>
      </Box>
    </Flex>
  );
}
