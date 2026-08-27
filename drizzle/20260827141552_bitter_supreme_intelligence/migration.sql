ALTER TABLE "pedidos" ADD COLUMN "activo" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "productos" ADD COLUMN "activo" boolean DEFAULT true NOT NULL;