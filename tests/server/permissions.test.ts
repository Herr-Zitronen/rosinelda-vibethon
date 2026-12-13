import { describe, it, expect } from "vitest";
import { can, type Action } from "@/server/permissions";

describe("role permissions", () => {
  const cajeroDenied: Action[] = ["catalog:write", "inventory:write", "promotions:write", "settings:write", "users:write", "invoices:void"];
  it.each(cajeroDenied)("cajero cannot %s", (a) => expect(can("cajero", a)).toBe(false));
  it.each(["sales:create", "catalog:read", "inventory:read", "invoices:read", "dashboard:read"] as Action[])(
    "cajero can %s", (a) => expect(can("cajero", a)).toBe(true));
  it("admin can everything", () => {
    for (const a of [...cajeroDenied, "sales:create"] as Action[]) expect(can("admin", a)).toBe(true);
  });
});
