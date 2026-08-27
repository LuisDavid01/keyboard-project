CREATE TABLE "proveedores_envios" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "proveedores_envios_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"descripcion" text NOT NULL,
	"precio_por_peso" numeric(10,2) NOT NULL,
	"precio_fijo" numeric(10,2) DEFAULT '0' NOT NULL,
	"envia_local" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "total" numeric(10,2) NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "proveedor_id" integer NOT NULL;--> statement-breakpoint
CREATE INDEX "pedidos_proveedor_id_idx" ON "pedidos" ("proveedor_id");--> statement-breakpoint
CREATE INDEX "pedidos_contacto_idx" ON "pedidos" ("contact");--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_proveedor_id_proveedores_envios_id_fkey" FOREIGN KEY ("proveedor_id") REFERENCES "proveedores_envios"("id") ON DELETE CASCADE;