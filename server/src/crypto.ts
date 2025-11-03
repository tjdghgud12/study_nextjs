import crypto from "crypto";

// AES-256-GCM 사용
const ALGORITHM = "aes-256-gcm";

type EncryptedData = { iv: string; content: string; tag: string };

export function encrypt(text: string): EncryptedData {
  const SECRET_KEY = process.env.SECRET_KEY!;
  const iv = crypto.randomBytes(12); // GCM 권장 12바이트
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY, "hex"), iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString("hex"),
    content: encrypted.toString("hex"),
    tag: tag.toString("hex"),
  };
}

export function decrypt(encrypted: EncryptedData): string {
  const SECRET_KEY = process.env.SECRET_KEY!;
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(SECRET_KEY, "hex"), Buffer.from(encrypted.iv, "hex"));
  decipher.setAuthTag(Buffer.from(encrypted.tag, "hex"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encrypted.content, "hex")), decipher.final()]);
  return decrypted.toString("utf8");
}
