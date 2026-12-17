-- AlterTable
ALTER TABLE "app_settings" ALTER COLUMN "app_name" SET DEFAULT 'Open Board';

UPDATE "app_settings" SET "app_name" = 'Open Board' WHERE "app_name" IN ('MCRM', 'OpenBoards');
