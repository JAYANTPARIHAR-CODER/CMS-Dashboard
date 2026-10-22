-- CreateTable
CREATE TABLE IF NOT EXISTS "crm_companies" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "domain" VARCHAR(255),
    "industry" VARCHAR(100),
    "address" TEXT,
    "phone" VARCHAR(50),
    "website" VARCHAR(255),
    "owner_id" INTEGER,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "crm_contacts" (
    "id" SERIAL NOT NULL,
    "company_id" INTEGER,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "job_title" VARCHAR(100),
    "avatar_url" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "crm_pipeline_stages" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "color" VARCHAR(20) DEFAULT '#073933',

    CONSTRAINT "crm_pipeline_stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "crm_deals" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "value" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "stage_id" INTEGER NOT NULL,
    "company_id" INTEGER,
    "contact_id" INTEGER,
    "owner_id" INTEGER,
    "close_date" DATE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_deals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "crm_activities" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "content" TEXT NOT NULL,
    "deal_id" INTEGER,
    "contact_id" INTEGER,
    "task_id" INTEGER,
    "project_id" INTEGER,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_activities_pkey" PRIMARY KEY ("id")
);

-- AlterTable projects (add crm_company_id if missing)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'projects' AND column_name = 'crm_company_id'
    ) THEN
        ALTER TABLE "projects" ADD COLUMN "crm_company_id" INTEGER;
    END IF;
END $$;

-- AddForeignKeys (idempotent DO blocks)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_companies_owner_id_fkey') THEN
        ALTER TABLE "crm_companies" ADD CONSTRAINT "crm_companies_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_contacts_company_id_fkey') THEN
        ALTER TABLE "crm_contacts" ADD CONSTRAINT "crm_contacts_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "crm_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_deals_stage_id_fkey') THEN
        ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "crm_pipeline_stages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_deals_company_id_fkey') THEN
        ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "crm_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_deals_contact_id_fkey') THEN
        ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "crm_contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_deals_owner_id_fkey') THEN
        ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_activities_user_id_fkey') THEN
        ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_activities_deal_id_fkey') THEN
        ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_deal_id_fkey" FOREIGN KEY ("deal_id") REFERENCES "crm_deals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_activities_contact_id_fkey') THEN
        ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "crm_contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_activities_task_id_fkey') THEN
        ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_activities_project_id_fkey') THEN
        ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_crm_company_id_fkey') THEN
        ALTER TABLE "projects" ADD CONSTRAINT "projects_crm_company_id_fkey" FOREIGN KEY ("crm_company_id") REFERENCES "crm_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Default pipeline stages (Twenty CRM style)
INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Lead', 1, '#6366f1'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Lead');

INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Qualified', 2, '#3b82f6'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Qualified');

INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Proposal', 3, '#f59e0b'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Proposal');

INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Negotiation', 4, '#8b5cf6'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Negotiation');

INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Won', 5, '#10b981'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Won');

INSERT INTO "crm_pipeline_stages" ("name", "position", "color")
SELECT 'Lost', 6, '#ef4444'
WHERE NOT EXISTS (SELECT 1 FROM "crm_pipeline_stages" WHERE "name" = 'Lost');
