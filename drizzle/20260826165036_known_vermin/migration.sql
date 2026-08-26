CREATE TABLE "categorias" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "categorias_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "productos" ADD COLUMN "categoria" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "productos" ALTER COLUMN "precio" SET DATA TYPE numeric(10,2) USING "precio"::numeric(10,2);--> statement-breakpoint
CREATE INDEX "productos_categoria_idx" ON "productos" ("categoria");--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_categoria_categorias_id_fkey" FOREIGN KEY ("categoria") REFERENCES "categorias"("id") ON DELETE CASCADE;