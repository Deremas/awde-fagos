ALTER TABLE "User"
ADD COLUMN IF NOT EXISTS "bio" TEXT NOT NULL DEFAULT '';

ALTER TABLE "PostRevision"
ADD COLUMN IF NOT EXISTS "videoDurationMinutes" INTEGER;

ALTER TABLE "Category"
ADD COLUMN IF NOT EXISTS "description" TEXT NOT NULL DEFAULT '';

ALTER TABLE "Attachment"
ADD COLUMN IF NOT EXISTS "label" TEXT NOT NULL DEFAULT 'Attachment';

ALTER TABLE "SiteSettings"
ALTER COLUMN "defaultTheme" SET DEFAULT 'light';

CREATE TABLE IF NOT EXISTS "ContactSubmission" (
  "id" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "handledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ContactSubmission_createdAt_idx"
ON "ContactSubmission"("createdAt");

CREATE INDEX IF NOT EXISTS "ContactSubmission_email_createdAt_idx"
ON "ContactSubmission"("email", "createdAt");
