-- CreateTable
CREATE TABLE "DailyEntry" (
    "id" UUID NOT NULL,
    "profileId" UUID NOT NULL,
    "date" VARCHAR(10) NOT NULL,
    "score" INTEGER NOT NULL,
    "rounds" JSONB NOT NULL,
    "actions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DailyEntry_date_score_idx" ON "DailyEntry"("date", "score");

-- CreateIndex
CREATE UNIQUE INDEX "DailyEntry_profileId_date_key" ON "DailyEntry"("profileId", "date");

-- AddForeignKey
ALTER TABLE "DailyEntry" ADD CONSTRAINT "DailyEntry_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
