-- AlterTable
ALTER TABLE "DailyEntry" ADD COLUMN     "reward" INTEGER;

-- AlterTable
ALTER TABLE "Match" ADD COLUMN     "fingerprint" CHAR(64),
ADD COLUMN     "reward" INTEGER;

-- CreateTable
CREATE TABLE "CollectionCard" (
    "profileId" UUID NOT NULL,
    "cardId" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "CollectionCard_pkey" PRIMARY KEY ("profileId","cardId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Match_profileId_fingerprint_key" ON "Match"("profileId", "fingerprint");

-- AddForeignKey
ALTER TABLE "CollectionCard" ADD CONSTRAINT "CollectionCard_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

