CREATE TABLE "clicks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clicks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"linkId" integer NOT NULL,
	"clickedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"referrer" text,
	"userAgent" text,
	"country" varchar(2)
);
--> statement-breakpoint
CREATE TABLE "links" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "links_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"userId" text NOT NULL,
	"shortCode" varchar(32) NOT NULL UNIQUE,
	"originalUrl" text NOT NULL,
	"title" varchar(255),
	"isActive" boolean DEFAULT true NOT NULL,
	"expiresAt" timestamp with time zone,
	"clickCount" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "clicks_link_id_clicked_at_idx" ON "clicks" ("linkId","clickedAt");--> statement-breakpoint
CREATE INDEX "links_user_id_idx" ON "links" ("userId");--> statement-breakpoint
ALTER TABLE "clicks" ADD CONSTRAINT "clicks_linkId_links_id_fkey" FOREIGN KEY ("linkId") REFERENCES "links"("id") ON DELETE CASCADE;