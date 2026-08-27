ALTER TABLE "categorias" ADD COLUMN "activo" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "producto_tipos" ADD COLUMN "activo" boolean DEFAULT true NOT NULL;--> statement-breakpoint
CREATE INDEX "productos_tipo_idx" ON "productos" ("tipo_producto");--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_tipo_producto_producto_tipos_id_fkey" FOREIGN KEY ("tipo_producto") REFERENCES "producto_tipos"("id") ON DELETE CASCADE;