import { Button as ChakraButton } from "@chakra-ui/react";
import type { ButtonProps } from "@chakra-ui/react";

export default function Button(props: ButtonProps) {
  return <ChakraButton colorScheme="brand" {...props} />;
}
