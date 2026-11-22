-- AlterTable
ALTER TABLE "DailyEntry" ADD COLUMN     "facts" JSONB;

-- AlterTable
ALTER TABLE "Match" ADD COLUMN     "facts" JSONB;

-- CreateTable
CREATE TABLE "Achievement" (
    "profileId" UUID NOT NULL,
    "id" VARCHAR(40) NOT NULL,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("profileId","id")
);

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
