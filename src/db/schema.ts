import { sqliteTable, integer, text, primaryKey, check, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql, relations } from "drizzle-orm";

const createdAt = () => integer("created_at", { mode: "timestamp_ms" }).notNull();

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    nombre: text("nombre").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    rol: text("rol", { enum: ["admin", "cajero"] }).notNull(),
    activo: integer("activo", { mode: "boolean" }).notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [check("users_rol_chk", sql`${t.rol} in ('admin','cajero')`)],
);

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nombre: text("nombre").notNull(),
  slug: text("slug").notNull().unique(),
  tipo: text("tipo", { enum: ["sabor", "cono", "copa", "topping", "bebida", "otro"] }).notNull(),
  orden: integer("orden").notNull().default(0),
});

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    categoryId: integer("category_id").notNull().references(() => categories.id),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion").notNull().default(""),
    precioCents: integer("precio_cents").notNull(),
    imagenUrl: text("imagen_url"),
    imagenRecorteUrl: text("imagen_recorte_url"),
    activo: integer("activo", { mode: "boolean" }).notNull().default(true),
    destacado: integer("destacado", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [check("products_precio_chk", sql`${t.precioCents} >= 0`), index("products_category_idx").on(t.categoryId)],
);

export const insumos = sqliteTable(
  "insumos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    nombre: text("nombre").notNull().unique(),
    unidad: text("unidad", { enum: ["g", "ml", "u"] }).notNull(),
    stock: integer("stock").notNull().default(0),
    stockMinimo: integer("stock_minimo").notNull().default(0),
    costoCents: integer("costo_cents").notNull().default(0),
  },
  // Defensa a nivel de BD: si una venta intenta dejar stock negativo, toda la transacción se aborta.
  (t) => [check("insumos_stock_chk", sql`${t.stock} >= 0`), check("insumos_min_chk", sql`${t.stockMinimo} >= 0`)],
);

export const recipeItems = sqliteTable(
  "recipe_items",
  {
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    insumoId: integer("insumo_id").notNull().references(() => insumos.id),
    cantidad: integer("cantidad").notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.insumoId] }), check("recipe_cant_chk", sql`${t.cantidad} > 0`)],
);

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  identificacion: text("identificacion").notNull().unique(),
  nombre: text("nombre").notNull(),
  email: text("email"),
  telefono: text("telefono"),
  direccion: text("direccion"),
  createdAt: createdAt(),
});

export const sales = sqliteTable(
  "sales",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id),
    customerId: integer("customer_id").references(() => customers.id),
    subtotalCents: integer("subtotal_cents").notNull(),
    descuentoCents: integer("descuento_cents").notNull().default(0),
    baseCents: integer("base_cents").notNull(),
    ivaRateBp: integer("iva_rate_bp").notNull(),
    ivaCents: integer("iva_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    turno: integer("turno").notNull(),
    estado: text("estado", { enum: ["pagada", "anulada"] }).notNull().default("pagada"),
    estadoPedido: text("estado_pedido", { enum: ["preparando", "listo", "entregado"] }).notNull().default("preparando"),
    createdAt: createdAt(),
  },
  (t) => [
    check("sales_total_chk", sql`${t.totalCents} = ${t.baseCents} + ${t.ivaCents}`),
    check("sales_base_chk", sql`${t.baseCents} = ${t.subtotalCents} - ${t.descuentoCents}`),
    index("sales_created_idx").on(t.createdAt),
  ],
);

export const saleItems = sqliteTable(
  "sale_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    saleId: text("sale_id").notNull().references(() => sales.id),
    productId: integer("product_id").notNull().references(() => products.id),
    nombreSnapshot: text("nombre_snapshot").notNull(),
    precioUnitCents: integer("precio_unit_cents").notNull(),
    cantidad: integer("cantidad").notNull(),
    totalCents: integer("total_cents").notNull(),
  },
  (t) => [check("sale_items_cant_chk", sql`${t.cantidad} > 0`), index("sale_items_sale_idx").on(t.saleId)],
);

export const paymentAttempts = sqliteTable(
  "payment_attempts",
  {
    id: text("id").primaryKey(),
    saleId: text("sale_id").references(() => sales.id),
    userId: integer("user_id").notNull().references(() => users.id),
    metodo: text("metodo", { enum: ["efectivo", "tarjeta", "transferencia"] }).notNull(),
    montoCents: integer("monto_cents").notNull(),
    recibidoCents: integer("recibido_cents"),
    vueltoCents: integer("vuelto_cents"),
    tarjetaLast4: text("tarjeta_last4"),
    referencia: text("referencia"),
    estado: text("estado", { enum: ["aprobado", "rechazado"] }).notNull(),
    motivo: text("motivo"),
    createdAt: createdAt(),
  },
  // Un pago aprobado siempre pertenece a una venta; uno rechazado nunca la cierra.
  (t) => [check("payment_sale_chk", sql`(${t.estado} = 'aprobado') = (${t.saleId} is not null)`)],
);

export const invoices = sqliteTable(
  "invoices",
  {
    id: text("id").primaryKey(),
    numero: integer("numero").notNull(),
    saleId: text("sale_id").notNull().references(() => sales.id),
    clienteIdentificacion: text("cliente_identificacion").notNull(),
    clienteNombre: text("cliente_nombre").notNull(),
    metodoPago: text("metodo_pago", { enum: ["efectivo", "tarjeta", "transferencia"] }).notNull(),
    estado: text("estado", { enum: ["emitida", "anulada"] }).notNull().default("emitida"),
    motivoAnulacion: text("motivo_anulacion"),
    anuladaPor: integer("anulada_por").references(() => users.id),
    anuladaAt: integer("anulada_at", { mode: "timestamp_ms" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("invoices_numero_uq").on(t.numero), uniqueIndex("invoices_sale_uq").on(t.saleId)],
);

export const stockMovements = sqliteTable(
  "stock_movements",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    insumoId: integer("insumo_id").notNull().references(() => insumos.id),
    tipo: text("tipo", { enum: ["ingreso", "salida_venta", "entrada_anulacion", "ajuste"] }).notNull(),
    cantidad: integer("cantidad").notNull(), // con signo: + entra, - sale
    saleId: text("sale_id").references(() => sales.id),
    nota: text("nota"),
    userId: integer("user_id").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("movements_insumo_idx").on(t.insumoId, t.createdAt)],
);

export const promotions = sqliteTable("promotions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titulo: text("titulo").notNull(),
  descripcion: text("descripcion").notNull().default(""),
  imagenUrl: text("imagen_url"),
  etiqueta: text("etiqueta"),
  productId: integer("product_id").references(() => products.id),
  activa: integer("activa", { mode: "boolean" }).notNull().default(true),
  orden: integer("orden").notNull().default(0),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const counters = sqliteTable("counters", {
  name: text("name").primaryKey(),
  value: integer("value").notNull().default(0),
});

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  recipe: many(recipeItems),
}));
export const recipeRelations = relations(recipeItems, ({ one }) => ({
  product: one(products, { fields: [recipeItems.productId], references: [products.id] }),
  insumo: one(insumos, { fields: [recipeItems.insumoId], references: [insumos.id] }),
}));
export const salesRelations = relations(sales, ({ many, one }) => ({
  items: many(saleItems),
  payments: many(paymentAttempts),
  invoice: one(invoices, { fields: [sales.id], references: [invoices.saleId] }),
  user: one(users, { fields: [sales.userId], references: [users.id] }),
}));
export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, { fields: [saleItems.saleId], references: [sales.id] }),
}));
export const paymentRelations = relations(paymentAttempts, ({ one }) => ({
  sale: one(sales, { fields: [paymentAttempts.saleId], references: [sales.id] }),
}));
export const invoicesRelations = relations(invoices, ({ one }) => ({
  sale: one(sales, { fields: [invoices.saleId], references: [sales.id] }),
}));
