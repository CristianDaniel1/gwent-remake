-- AlterTable
ALTER TABLE "Match" ADD COLUMN     "campaignOpponent" VARCHAR(40);

-- CreateTable
CREATE TABLE "CampaignVictory" (
    "profileId" UUID NOT NULL,
    "opponentId" VARCHAR(40) NOT NULL,
    "beatenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CampaignVictory_pkey" PRIMARY KEY ("profileId","opponentId")
);

-- AddForeignKey
ALTER TABLE "CampaignVictory" ADD CONSTRAINT "CampaignVictory_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
