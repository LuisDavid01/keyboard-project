CREATE TABLE "newsletter_contacts" (
	"id" text PRIMARY KEY,
	"nombre" text NOT NULL,
	"apellidos" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
