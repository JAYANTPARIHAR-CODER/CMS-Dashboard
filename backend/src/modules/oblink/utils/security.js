const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getBoss } = require("../workers/queue");
const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";

let ephemeralKey = null;

function getSecretKey() {
  if (process.env.CREDENTIAL_SECRET_KEY) {
    const keyBuf = Buffer.from(process.env.CREDENTIAL_SECRET_KEY, "hex");
    if (keyBuf.length !== 32) {
      throw new Error("Configuration Error: CREDENTIAL_SECRET_KEY must be exactly 32 bytes (64 hex characters).");
    }
    return keyBuf;
  }
  
  if (process.env.NODE_ENV === "production") {
    throw new Error("Configuration Error: CREDENTIAL_SECRET_KEY is missing. It is required in production for credential encryption/decryption.");
  }
  
  if (!ephemeralKey) {
    console.warn("WARNING: CREDENTIAL_SECRET_KEY is not set. Using an ephemeral random key for development. Encrypted credentials will be lost on server restart.");
    ephemeralKey = crypto.randomBytes(32);
  }
  return ephemeralKey;
}

/**
 * Security utilities for OBLINK AI.
 * Handles credential encryption/decryption at rest.
 */
class ObriveSecurity {
  /**
   * Encrypts plaintext credentials before storing in the database.
   */
  static encryptCredential(text) {
    if (!text) return null;
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      ALGORITHM,
      getSecretKey(),
      iv,
    );

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    // Format: iv:authTag:encryptedData
    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts credentials retrieved from the database.
   */
  static decryptCredential(encryptedData) {
    if (!encryptedData) return null;

    const parts = encryptedData.split(":");
    if (parts.length !== 3) throw new Error("Invalid encrypted data format");

    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const encryptedText = parts[2];

    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      getSecretKey(),
      iv,
    );
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  }
}

module.exports = ObriveSecurity;
