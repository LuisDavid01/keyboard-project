ALTER TABLE "pedidos" ADD COLUMN "provincia" text DEFAULT 'San Jose' NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "canton" text DEFAULT 'San Jose' NOT NULL;--> statement-breakpoint
ALTER TABLE "productos" ADD COLUMN "cantidad" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" DROP COLUMN "envio";