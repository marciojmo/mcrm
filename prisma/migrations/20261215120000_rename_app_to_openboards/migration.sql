-- AlterTable
ALTER TABLE "app_settings" ALTER COLUMN "app_name" SET DEFAULT 'OpenBoards';

UPDATE "app_settings" SET "app_name" = 'OpenBoards' WHERE "app_name" = 'MCRM';
