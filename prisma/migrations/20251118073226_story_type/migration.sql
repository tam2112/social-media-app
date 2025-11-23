-- DropForeignKey
ALTER TABLE "Story" DROP CONSTRAINT "Story_storyTypeId_fkey";

-- AlterTable
ALTER TABLE "Story" ALTER COLUMN "storyTypeId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Story" ADD CONSTRAINT "Story_storyTypeId_fkey" FOREIGN KEY ("storyTypeId") REFERENCES "Type"("id") ON DELETE SET NULL ON UPDATE CASCADE;
