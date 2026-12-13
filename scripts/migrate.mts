import { DB_URL, DB_TOKEN } from "./env.mts";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb } from "../src/db/client.ts";

const { db, client } = createDb(DB_URL, DB_TOKEN);
await migrate(db, { migrationsFolder: "drizzle" });
console.log("Migraciones aplicadas en", DB_URL.replace(/\?.*/, ""));
client.close();
