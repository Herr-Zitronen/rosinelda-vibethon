import { config } from "dotenv";
config({ path: ".env.local" });
config();
export const DB_URL = process.env.TURSO_DATABASE_URL ?? "file:local.db";
export const DB_TOKEN = process.env.TURSO_AUTH_TOKEN;
