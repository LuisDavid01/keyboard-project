CREATE TABLE "producto_opcion_valores" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "producto_opcion_valores_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"valor" text NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT false NOT NULL,
	"cantidad" integer,
	"precio_extra" numeric(10,2) DEFAULT '0' NOT NULL,
	"producto_opcion_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "producto_opciones" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "producto_opciones_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL,
	"producto_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "subcategorias" ADD COLUMN "categoria" integer NOT NULL;--> statement-breakpoint
CREATE INDEX "producto_opcion_valores_producto_opcion_id_idx" ON "producto_opcion_valores" ("producto_opcion_id");--> statement-breakpoint
CREATE INDEX "producto_opciones_producto_id_idx" ON "producto_opciones" ("producto_id");--> statement-breakpoint
ALTER TABLE "producto_opcion_valores" ADD CONSTRAINT "producto_opcion_valores_svAyr2xvBmMg_fkey" FOREIGN KEY ("producto_opcion_id") REFERENCES "producto_opciones"("id");--> statement-breakpoint
ALTER TABLE "producto_opciones" ADD CONSTRAINT "producto_opciones_producto_id_productos_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id");--> statement-breakpoint
ALTER TABLE "subcategorias" ADD CONSTRAINT "subcategorias_categoria_categorias_id_fkey" FOREIGN KEY ("categoria") REFERENCES "categorias"("id");--> statement-breakpoint
ALTER TABLE "imgProductos" DROP CONSTRAINT "imgProductos_producto_id_productos_id_fkey", ADD CONSTRAINT "imgProductos_producto_id_productos_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id");--> statement-breakpoint
ALTER TABLE "productos" DROP CONSTRAINT "productos_categoria_categorias_id_fkey", ADD CONSTRAINT "productos_categoria_categorias_id_fkey" FOREIGN KEY ("categoria") REFERENCES "categorias"("id");