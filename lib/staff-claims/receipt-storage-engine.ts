export function calculateClaimStorageUsage(
  usedBytes: number,
  limitBytes: number
) {
  if (
    !Number.isSafeInteger(usedBytes) ||
    !Number.isSafeInteger(limitBytes) ||
    usedBytes < 0 ||
    limitBytes <= 0
  ) {
    throw new Error("INVALID_STORAGE_USAGE");
  }

  const percentage =
    Math.min(100, usedBytes / limitBytes * 100);

  return {
    usedBytes,
    limitBytes,
    remainingBytes:
      Math.max(0, limitBytes - usedBytes),
    percentage,
    nearLimit: percentage >= 80,
    full: usedBytes >= limitBytes,
  };
}

export function formatClaimStorageBytes(
  bytes: number
): string {
  if (
    !Number.isSafeInteger(bytes) ||
    bytes < 0
  ) {
    throw new Error("INVALID_STORAGE_BYTES");
  }

  if (bytes >= 1024 ** 3) {
    return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  }

  if (bytes >= 1024 ** 2) {
    return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  }

  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${bytes} B`;
}
