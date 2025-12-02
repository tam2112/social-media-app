-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "replyCommentId" TEXT;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_replyCommentId_fkey" FOREIGN KEY ("replyCommentId") REFERENCES "ReplyComment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
