import {
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

const PIN_PATTERN = /^[0-9]{4}$/;

function getSecret(): Buffer {
  const value = process.env.BOOK_PIN_SECRET;

  if (!value) {
    throw new Error("PIN_SECRET_MISSING");
  }

  const secret = Buffer.from(value, "base64");

  if (secret.length !== 32) {
    throw new Error("PIN_SECRET_INVALID");
  }

  return secret;
}

function deriveKey(
  pin: string,
  salt: Buffer
): Promise<Buffer> {
  const input = createHmac(
    "sha256",
    getSecret()
  )
    .update(pin, "utf8")
    .digest();

  return new Promise((resolve, reject) => {
    scrypt(
      input,
      salt,
      64,
      {
        N: 32768,
        r: 8,
        p: 3,
        maxmem: 64 * 1024 * 1024,
      },
      (error, key) => {
        input.fill(0);

        if (error) {
          reject(error);
          return;
        }

        resolve(key);
      }
    );
  });
}

export async function hashBookPin(
  pin: string
): Promise<string> {
  if (!PIN_PATTERN.test(pin)) {
    throw new Error("INVALID_PIN");
  }

  const salt = randomBytes(16);
  const hash = await deriveKey(pin, salt);

  return [
    "v1",
    salt.toString("hex"),
    hash.toString("hex"),
  ].join("$");
}

export async function verifyBookPin(
  pin: string,
  storedHash: string
): Promise<boolean> {
  if (!PIN_PATTERN.test(pin)) {
    return false;
  }

  const parts = storedHash.split("$");

  if (
    parts.length !== 3 ||
    parts[0] !== "v1" ||
    !/^[0-9a-f]{32}$/.test(parts[1]) ||
    !/^[0-9a-f]{128}$/.test(parts[2])
  ) {
    return false;
  }

  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const actual = await deriveKey(pin, salt);

  try {
    return timingSafeEqual(actual, expected);
  } finally {
    actual.fill(0);
  }
}