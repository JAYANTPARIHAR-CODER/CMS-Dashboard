-- AlterTable
ALTER TABLE "cms_blogs" ADD COLUMN     "slug" VARCHAR(300) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "cms_blogs_slug_key" ON "cms_blogs"("slug");
