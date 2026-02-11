import { httpsCallable } from "firebase/functions";
import { functions } from "@/config/firebase";
import { logger } from "@/logging/logger";

/**
 * Wrapper for httpsCallable that handles functions being unavailable
 * and logs errors.
 * @param functionName The name of the function to call.
 * @returns A callable function.
 */
export function getCallable<T, K>(functionName: string) {
  if (!functions) {
    const error = new Error(`Firebase not configured, cannot call ${functionName}`);
    logger.error(error);
    return () => Promise.reject(error);
  }

  const callable = httpsCallable<T, K>(functions, functionName);

  return async (data: T): Promise<K> => {
    try {
      const result = await callable(data);
      return result.data;
    } catch (error) {
      logger.error(
        `Error calling cloud function: ${functionName}`,
        error as Error
      );
      throw error;
    }
  };
}
