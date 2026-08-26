CREATE TABLE "imgProductos" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "imgProductos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"producto_id" integer NOT NULL,
	"imagen" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidoProductos" (
	"id" text PRIMARY KEY,
	"pedido_id" text NOT NULL,
	"producto_id" integer NOT NULL,
	"cantidad" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidoUpdates" (
	"id" text PRIMARY KEY,
	"pedido_id" text NOT NULL,
	"descripcion" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" text PRIMARY KEY,
	"contact" text NOT NULL,
	"direccion" text NOT NULL,
	"telefono" text NOT NULL,
	"envio" text NOT NULL,
	"methodo" text NOT NULL,
	"subtotal" numeric(10,2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "productos" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "productos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"descripcion" text NOT NULL,
	"precio" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "imgProductos_productoId_idx" ON "imgProductos" ("producto_id");--> statement-breakpoint
CREATE INDEX "pedidoProductos_pedidoId_idx" ON "pedidoProductos" ("pedido_id");--> statement-breakpoint
CREATE INDEX "pedidoProductos_productoId_idx" ON "pedidoProductos" ("producto_id");--> statement-breakpoint
CREATE INDEX "pedidoUpdates_pedidoId_idx" ON "pedidoUpdates" ("pedido_id");--> statement-breakpoint
ALTER TABLE "imgProductos" ADD CONSTRAINT "imgProductos_producto_id_productos_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pedidoProductos" ADD CONSTRAINT "pedidoProductos_pedido_id_pedidos_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pedidoProductos" ADD CONSTRAINT "pedidoProductos_producto_id_productos_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pedidoUpdates" ADD CONSTRAINT "pedidoUpdates_pedido_id_pedidos_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE;