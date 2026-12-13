CREATE TABLE `categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nombre` text NOT NULL,
	`slug` text NOT NULL,
	`tipo` text NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `counters` (
	`name` text PRIMARY KEY NOT NULL,
	`value` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`identificacion` text NOT NULL,
	`nombre` text NOT NULL,
	`email` text,
	`telefono` text,
	`direccion` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customers_identificacion_unique` ON `customers` (`identificacion`);--> statement-breakpoint
CREATE TABLE `insumos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nombre` text NOT NULL,
	`unidad` text NOT NULL,
	`stock` integer DEFAULT 0 NOT NULL,
	`stock_minimo` integer DEFAULT 0 NOT NULL,
	`costo_cents` integer DEFAULT 0 NOT NULL,
	CONSTRAINT "insumos_stock_chk" CHECK("insumos"."stock" >= 0),
	CONSTRAINT "insumos_min_chk" CHECK("insumos"."stock_minimo" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `insumos_nombre_unique` ON `insumos` (`nombre`);--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`numero` integer NOT NULL,
	`sale_id` text NOT NULL,
	`cliente_identificacion` text NOT NULL,
	`cliente_nombre` text NOT NULL,
	`metodo_pago` text NOT NULL,
	`estado` text DEFAULT 'emitida' NOT NULL,
	`motivo_anulacion` text,
	`anulada_por` integer,
	`anulada_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`anulada_por`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_numero_uq` ON `invoices` (`numero`);--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_sale_uq` ON `invoices` (`sale_id`);--> statement-breakpoint
CREATE TABLE `payment_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text,
	`user_id` integer NOT NULL,
	`metodo` text NOT NULL,
	`monto_cents` integer NOT NULL,
	`recibido_cents` integer,
	`vuelto_cents` integer,
	`tarjeta_last4` text,
	`referencia` text,
	`estado` text NOT NULL,
	`motivo` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "payment_sale_chk" CHECK(("payment_attempts"."estado" = 'aprobado') = ("payment_attempts"."sale_id" is not null))
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`category_id` integer NOT NULL,
	`nombre` text NOT NULL,
	`descripcion` text DEFAULT '' NOT NULL,
	`precio_cents` integer NOT NULL,
	`imagen_url` text,
	`activo` integer DEFAULT true NOT NULL,
	`destacado` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "products_precio_chk" CHECK("products"."precio_cents" >= 0)
);
--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`category_id`);--> statement-breakpoint
CREATE TABLE `promotions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`titulo` text NOT NULL,
	`descripcion` text DEFAULT '' NOT NULL,
	`imagen_url` text,
	`etiqueta` text,
	`product_id` integer,
	`activa` integer DEFAULT true NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `recipe_items` (
	`product_id` integer NOT NULL,
	`insumo_id` integer NOT NULL,
	`cantidad` integer NOT NULL,
	PRIMARY KEY(`product_id`, `insumo_id`),
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`insumo_id`) REFERENCES `insumos`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recipe_cant_chk" CHECK("recipe_items"."cantidad" > 0)
);
--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sale_id` text NOT NULL,
	`product_id` integer NOT NULL,
	`nombre_snapshot` text NOT NULL,
	`precio_unit_cents` integer NOT NULL,
	`cantidad` integer NOT NULL,
	`total_cents` integer NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sale_items_cant_chk" CHECK("sale_items"."cantidad" > 0)
);
--> statement-breakpoint
CREATE INDEX `sale_items_sale_idx` ON `sale_items` (`sale_id`);--> statement-breakpoint
CREATE TABLE `sales` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` integer NOT NULL,
	`customer_id` integer,
	`subtotal_cents` integer NOT NULL,
	`descuento_cents` integer DEFAULT 0 NOT NULL,
	`base_cents` integer NOT NULL,
	`iva_rate_bp` integer NOT NULL,
	`iva_cents` integer NOT NULL,
	`total_cents` integer NOT NULL,
	`turno` integer NOT NULL,
	`estado` text DEFAULT 'pagada' NOT NULL,
	`estado_pedido` text DEFAULT 'preparando' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sales_total_chk" CHECK("sales"."total_cents" = "sales"."base_cents" + "sales"."iva_cents"),
	CONSTRAINT "sales_base_chk" CHECK("sales"."base_cents" = "sales"."subtotal_cents" - "sales"."descuento_cents")
);
--> statement-breakpoint
CREATE INDEX `sales_created_idx` ON `sales` (`created_at`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`insumo_id` integer NOT NULL,
	`tipo` text NOT NULL,
	`cantidad` integer NOT NULL,
	`sale_id` text,
	`nota` text,
	`user_id` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`insumo_id`) REFERENCES `insumos`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `movements_insumo_idx` ON `stock_movements` (`insumo_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nombre` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`rol` text NOT NULL,
	`activo` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT "users_rol_chk" CHECK("users"."rol" in ('admin','cajero'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);