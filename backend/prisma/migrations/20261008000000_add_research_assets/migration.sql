-- CreateTable
CREATE TABLE "obrive_research_assets" (
    "id" SERIAL NOT NULL,
    "topic" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "summary" TEXT NOT NULL,
    "language" VARCHAR(10) NOT NULL DEFAULT 'en',
    "status" VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    "canonicalUrl" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "obrive_research_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "obrive_statistics" (
    "id" SERIAL NOT NULL,
    "asset_id" INTEGER NOT NULL,
    "fact" TEXT NOT NULL,
    "value" VARCHAR(255) NOT NULL,
    "unit" VARCHAR(100),
    "sourceName" VARCHAR(255) NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceYear" INTEGER,
    "section" VARCHAR(255),
    "verificationStatus" VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    "verifiedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "obrive_statistics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "obrive_research_assets_slug_key" ON "obrive_research_assets"("slug");

-- AddForeignKey
ALTER TABLE "obrive_statistics" ADD CONSTRAINT "obrive_statistics_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "obrive_research_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
