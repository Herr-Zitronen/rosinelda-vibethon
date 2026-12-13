import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories } from "@/db/schema";
import { requireApi } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("catalog:read");
  if (auth.error) return auth.error;
  const rows = await getDb().select().from(categories).orderBy(asc(categories.orden), asc(categories.id));
  return NextResponse.json(rows);
}
