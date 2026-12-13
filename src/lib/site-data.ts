import { cache } from "react";
import { getDb } from "@/db/client";
import { getPublicData } from "@/server/public";

/** Datos públicos, compartidos por layout y página dentro de una misma petición. */
export const getSiteData = cache(() => getPublicData(getDb()));
