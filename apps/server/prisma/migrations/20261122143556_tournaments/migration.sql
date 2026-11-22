-- CreateEnum
CREATE TYPE "CardMode" AS ENUM ('free', 'collection');

-- CreateEnum
CREATE TYPE "TournamentStatus" AS ENUM ('open', 'running', 'finished');

-- CreateEnum
CREATE TYPE "TournamentMatchStatus" AS ENUM ('pending', 'ready', 'finished');

-- CreateEnum
CREATE TYPE "MatchDecision" AS ENUM ('bye', 'walkover');

-- CreateTable
CREATE TABLE "Tournament" (
    "id" UUID NOT NULL,
    "code" CHAR(5) NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "hostId" UUID NOT NULL,
    "slots" INTEGER NOT NULL,
    "mutators" JSONB NOT NULL DEFAULT '[]',
    "cardMode" "CardMode" NOT NULL DEFAULT 'free',
    "status" "TournamentStatus" NOT NULL DEFAULT 'open',
    "winnerId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tournament_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TournamentPlayer" (
    "tournamentId" UUID NOT NULL,
    "profileId" UUID NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TournamentPlayer_pkey" PRIMARY KEY ("tournamentId","profileId")
);

-- CreateTable
CREATE TABLE "TournamentMatch" (
    "id" UUID NOT NULL,
    "tournamentId" UUID NOT NULL,
    "round" INTEGER NOT NULL,
    "slot" INTEGER NOT NULL,
    "playerAId" UUID,
    "playerBId" UUID,
    "status" "TournamentMatchStatus" NOT NULL DEFAULT 'pending',
    "winnerId" UUID,
    "decidedBy" "MatchDecision",
    "readyAt" TIMESTAMP(3),
    "arrivedAAt" TIMESTAMP(3),
    "arrivedBAt" TIMESTAMP(3),

    CONSTRAINT "TournamentMatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tournament_code_key" ON "Tournament"("code");

-- CreateIndex
CREATE INDEX "TournamentPlayer_profileId_idx" ON "TournamentPlayer"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "TournamentMatch_tournamentId_round_slot_key" ON "TournamentMatch"("tournamentId", "round", "slot");

-- AddForeignKey
ALTER TABLE "Tournament" ADD CONSTRAINT "Tournament_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TournamentPlayer" ADD CONSTRAINT "TournamentPlayer_tournamentId_fkey" FOREIGN KEY ("tournamentId") REFERENCES "Tournament"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TournamentPlayer" ADD CONSTRAINT "TournamentPlayer_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TournamentMatch" ADD CONSTRAINT "TournamentMatch_tournamentId_fkey" FOREIGN KEY ("tournamentId") REFERENCES "Tournament"("id") ON DELETE CASCADE ON UPDATE CASCADE;
