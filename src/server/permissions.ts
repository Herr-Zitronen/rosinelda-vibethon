export type Role = "admin" | "cajero";
export type Action =
  | "sales:create"
  | "catalog:read" | "catalog:write"
  | "inventory:read" | "inventory:write"
  | "promotions:write"
  | "settings:write"
  | "users:write"
  | "invoices:read" | "invoices:void"
  | "dashboard:read";

const CAJERO: ReadonlySet<Action> = new Set<Action>([
  "sales:create", "catalog:read", "inventory:read", "invoices:read", "dashboard:read",
]);

/** Admin: acceso total. Cajero: vender y consultar. */
export function can(role: Role, action: Action): boolean {
  return role === "admin" || CAJERO.has(action);
}
