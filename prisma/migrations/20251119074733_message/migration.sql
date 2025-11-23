-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_messageTypeId_fkey";

-- AlterTable
ALTER TABLE "Message" ALTER COLUMN "text" DROP NOT NULL,
ALTER COLUMN "messageTypeId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_messageTypeId_fkey" FOREIGN KEY ("messageTypeId") REFERENCES "Type"("id") ON DELETE SET NULL ON UPDATE CASCADE;
