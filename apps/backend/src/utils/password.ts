import bcrypt from "bcrypt";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";

function validatePasswordLength(password: string): void {
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new AppError(400, "Password must not exceed 72 UTF-8 bytes.");
  }
}

export async function hashPassword(password: string): Promise<string> {
  validatePasswordLength(password);
  return bcrypt.hash(password, config.bcrypt_salt_rounds);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  validatePasswordLength(password);
  return bcrypt.compare(password, hash);
}
