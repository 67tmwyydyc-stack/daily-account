const MAX_CONCURRENT_PIN_OPERATIONS = 2;

let activeOperations = 0;

export async function withPinConcurrency<T>(
  operation: () => Promise<T>
): Promise<T> {
  if (
    activeOperations >=
    MAX_CONCURRENT_PIN_OPERATIONS
  ) {
    throw new Error("PIN_RATE_LIMIT");
  }

  activeOperations++;

  try {
    return await operation();
  } finally {
    activeOperations--;
  }
}