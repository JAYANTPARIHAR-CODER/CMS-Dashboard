-- CreateEnum
CREATE TYPE "CmsBlogStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CmsDestinationStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CmsPublishEventType" AS ENUM ('QUEUED', 'PUBLISH_STARTED', 'PUBLISH_SUCCEEDED', 'PUBLISH_FAILED', 'RETRY_SCHEDULED', 'PUBLISH_CANCELLED');

-- CreateTable
CREATE TABLE "cms_admins" (
    "id" UUID NOT NULL,
    "userId" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "assignedBy" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "cms_admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_settings" (
    "id" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "updatedBy" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_websites" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "domain" VARCHAR(255) NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "platform" VARCHAR(50) NOT NULL DEFAULT 'NEXTJS',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_websites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_blogs" (
    "id" UUID NOT NULL,
    "title" VARCHAR(300) NOT NULL,
    "excerpt" TEXT,
    "content" JSONB NOT NULL,
    "status" "CmsBlogStatus" NOT NULL DEFAULT 'DRAFT',
    "categoryId" UUID,
    "authorId" INTEGER NOT NULL,
    "createdBy" INTEGER NOT NULL,
    "updatedBy" INTEGER,
    "featuredImageId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_blogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_blog_destinations" (
    "id" UUID NOT NULL,
    "blogId" UUID NOT NULL,
    "websiteId" UUID NOT NULL,
    "titleOverride" VARCHAR(300),
    "excerptOverride" TEXT,
    "contentOverride" JSONB,
    "slug" VARCHAR(300) NOT NULL,
    "seoTitle" VARCHAR(300),
    "seoDescription" TEXT,
    "canonicalUrl" TEXT,
    "status" "CmsDestinationStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "publishedUrl" TEXT,
    "lastError" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_blog_destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_tags" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cms_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_blog_tags" (
    "blogId" UUID NOT NULL,
    "tagId" UUID NOT NULL,

    CONSTRAINT "cms_blog_tags_pkey" PRIMARY KEY ("blogId","tagId")
);

-- CreateTable
CREATE TABLE "cms_media_assets" (
    "id" UUID NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "originalName" VARCHAR(255),
    "url" TEXT NOT NULL,
    "storageKey" TEXT,
    "provider" VARCHAR(50) NOT NULL DEFAULT 'CLOUDINARY',
    "mimeType" VARCHAR(100) NOT NULL,
    "sizeBytes" BIGINT,
    "altText" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "uploadedBy" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cms_media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_publish_logs" (
    "id" UUID NOT NULL,
    "destinationId" UUID NOT NULL,
    "eventType" "CmsPublishEventType" NOT NULL,
    "attemptNumber" INTEGER NOT NULL DEFAULT 1,
    "message" TEXT,
    "errorDetails" TEXT,
    "publishedUrl" TEXT,
    "jobId" VARCHAR(255),
    "triggeredBy" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cms_publish_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cms_admins_userId_key" ON "cms_admins"("userId");

-- CreateIndex
CREATE INDEX "cms_admins_isActive_idx" ON "cms_admins"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "cms_settings_key_key" ON "cms_settings"("key");

-- CreateIndex
CREATE UNIQUE INDEX "cms_websites_domain_key" ON "cms_websites"("domain");

-- CreateIndex
CREATE INDEX "cms_websites_isActive_idx" ON "cms_websites"("isActive");

-- CreateIndex
CREATE INDEX "cms_blogs_status_idx" ON "cms_blogs"("status");

-- CreateIndex
CREATE INDEX "cms_blogs_categoryId_idx" ON "cms_blogs"("categoryId");

-- CreateIndex
CREATE INDEX "cms_blogs_authorId_idx" ON "cms_blogs"("authorId");

-- CreateIndex
CREATE INDEX "cms_blogs_createdAt_idx" ON "cms_blogs"("createdAt");

-- CreateIndex
CREATE INDEX "cms_blog_destinations_status_idx" ON "cms_blog_destinations"("status");

-- CreateIndex
CREATE INDEX "cms_blog_destinations_scheduledAt_idx" ON "cms_blog_destinations"("scheduledAt");

-- CreateIndex
CREATE INDEX "cms_blog_destinations_websiteId_status_idx" ON "cms_blog_destinations"("websiteId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "cms_blog_destinations_blogId_websiteId_key" ON "cms_blog_destinations"("blogId", "websiteId");

-- CreateIndex
CREATE UNIQUE INDEX "cms_blog_destinations_websiteId_slug_key" ON "cms_blog_destinations"("websiteId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "cms_categories_name_key" ON "cms_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "cms_categories_slug_key" ON "cms_categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "cms_tags_name_key" ON "cms_tags"("name");

-- CreateIndex
CREATE UNIQUE INDEX "cms_tags_slug_key" ON "cms_tags"("slug");

-- CreateIndex
CREATE INDEX "cms_blog_tags_tagId_idx" ON "cms_blog_tags"("tagId");

-- CreateIndex
CREATE INDEX "cms_media_assets_uploadedBy_idx" ON "cms_media_assets"("uploadedBy");

-- CreateIndex
CREATE INDEX "cms_media_assets_createdAt_idx" ON "cms_media_assets"("createdAt");

-- CreateIndex
CREATE INDEX "cms_publish_logs_destinationId_createdAt_idx" ON "cms_publish_logs"("destinationId", "createdAt");

-- CreateIndex
CREATE INDEX "cms_publish_logs_eventType_idx" ON "cms_publish_logs"("eventType");

-- CreateIndex
CREATE INDEX "cms_publish_logs_jobId_idx" ON "cms_publish_logs"("jobId");

-- AddForeignKey
ALTER TABLE "cms_admins" ADD CONSTRAINT "cms_admins_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_admins" ADD CONSTRAINT "cms_admins_assignedBy_fkey" FOREIGN KEY ("assignedBy") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_settings" ADD CONSTRAINT "cms_settings_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blogs" ADD CONSTRAINT "cms_blogs_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "cms_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blogs" ADD CONSTRAINT "cms_blogs_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blogs" ADD CONSTRAINT "cms_blogs_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blogs" ADD CONSTRAINT "cms_blogs_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blogs" ADD CONSTRAINT "cms_blogs_featuredImageId_fkey" FOREIGN KEY ("featuredImageId") REFERENCES "cms_media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blog_destinations" ADD CONSTRAINT "cms_blog_destinations_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "cms_blogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blog_destinations" ADD CONSTRAINT "cms_blog_destinations_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES "cms_websites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blog_tags" ADD CONSTRAINT "cms_blog_tags_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "cms_blogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_blog_tags" ADD CONSTRAINT "cms_blog_tags_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "cms_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_media_assets" ADD CONSTRAINT "cms_media_assets_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_publish_logs" ADD CONSTRAINT "cms_publish_logs_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "cms_blog_destinations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_publish_logs" ADD CONSTRAINT "cms_publish_logs_triggeredBy_fkey" FOREIGN KEY ("triggeredBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
