import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { matchFacts, PLAYER_IDS, opponentOf } from '@gwent/engine';
import type { CreateMatch, MatchDetail, MatchSummary } from '@gwent/shared';
import { describeError } from '../../common/helpers/describe-error';
import { Prisma } from '../../generated/prisma/client';
import { AchievementsService } from '../achievements/achievements.service';
import { CampaignService } from '../campaign/campaign.service';
import { CollectionService } from '../collection/collection.service';
import { ProfilesService } from '../profiles/profiles.service';
import { MATCH_HISTORY_LIMIT } from './constants/matches.constants';
import { toMatchDetail, toMatchSummary } from './helpers/match.mappers';
import { matchFingerprint } from './helpers/match-fingerprint';
import { resultFor } from './helpers/match-result';
import type { MatchRecorder, OnlineMatchRecord } from './interfaces/match-recorder.interface';
import type { MatchHistoryEntry, MatchSummaryRow } from './interfaces/match.interfaces';
import { MatchReplayer } from './match-replayer';
import { MatchesRepository } from './matches.repository';

/** Match history: saves finished matches (after replaying them) and reads them back. */
@Injectable()
export class MatchesService implements MatchRecorder {
  private readonly logger = new Logger(MatchesService.name);

  constructor(
    private readonly matches: MatchesRepository,
    private readonly profiles: ProfilesService,
    private readonly replayer: MatchReplayer,
    private readonly collection: CollectionService,
    private readonly achievements: AchievementsService,
    private readonly campaign: CampaignService,
  ) {}

  /**
   * Saves a finished match against the bot after replaying it and checking the result. A win gives
   * the next card of the reward track of the deck's faction; the first win against a campaign
   * opponent also gives its hero, and the match may unlock achievements.
   *
   * @param profileId - Profile that played (always p1).
   * @param input - Seed, decks, mutators and actions of the match.
   * @returns The saved match summary, with the cards won and the achievements unlocked.
   * @throws NotFoundException - When the profile does not exist.
   * @throws ConflictException - When this match was already recorded.
   * @throws UnprocessableEntityException - When the match cannot be replayed or did not finish, or
   * a campaign match does not use the opponent's deck and rules or uses cards the account does
   * not own.
   */
  async record(profileId: string, input: CreateMatch): Promise<MatchSummary> {
    await this.profiles.ensureExists(profileId);
    const { campaignOpponent } = input;
    if (campaignOpponent) {
      await this.campaign.ensureCampaignMatch(profileId, { ...input, campaignOpponent });
    }
    const outcome = this.replayer.replay(input);
    const { result, rounds } = outcome;
    const facts = matchFacts(outcome, 'p1', 'bot');
    const saved = await this.saveOnce({
      profileId,
      fingerprint: matchFingerprint(input),
      match: { ...input, mode: 'bot', side: 'p1', opponentName: null, result, rounds, facts },
    });
    const row = result === 'win' ? await this.rewardWin(saved, profileId, input) : saved;
    const campaignReward =
      result === 'win' && campaignOpponent
        ? await this.campaign.recordWin(profileId, campaignOpponent)
        : undefined;
    const achievements = await this.achievements.unlockNew(profileId);
    return {
      ...toMatchSummary(row),
      ...(!!achievements.length && { achievements }),
      ...(campaignReward !== undefined && { campaignReward }),
    };
  }

  /** Gives the next card of the deck faction's track for a win and records it on the match. */
  private async rewardWin(row: MatchSummaryRow, profileId: string, input: CreateMatch) {
    const reward = await this.collection.grantNext(profileId, input.decks.p1.faction);
    if (reward === undefined) return row;
    return this.matches.setReward(row.id, reward);
  }

  private async saveOnce(entry: MatchHistoryEntry) {
    try {
      return await this.matches.create(entry);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This match was already recorded');
      }
      throw error;
    }
  }

  /**
   * Saves a finished online match to the history of each player who has a profile, in one
   * transaction, then unlocks the achievements the players reached. Never throws: a failure here must not affect the room.
   *
   * @param record - Seed, decks, actions and players of the match.
   */
  async recordOnline({ players, ...input }: OnlineMatchRecord): Promise<void> {
    try {
      const outcome = this.replayer.replay(input);
      const { state, rounds } = outcome;
      const fingerprint = matchFingerprint(input);
      const entries: MatchHistoryEntry[] = [];
      for (const side of PLAYER_IDS) {
        const profileId = players[side].profileId;
        if (!profileId) continue;
        const profileExists = await this.profiles.exists(profileId);
        if (!profileExists) continue;
        entries.push({
          profileId,
          fingerprint,
          match: {
            ...input,
            mode: 'online',
            side,
            opponentName: players[opponentOf(side)].name,
            result: resultFor(state, side),
            rounds,
            facts: matchFacts(outcome, side, 'online'),
          },
        });
      }
      if (!entries.length) return;
      await this.matches.createMany(entries);
      for (const entry of entries) await this.achievements.unlockNew(entry.profileId);
    } catch (error) {
      const names = `${players.p1.name} vs ${players.p2.name}`;
      this.logger.error(`Could not record the online match ${names}`, describeError(error));
    }
  }

  /**
   * Lists the latest matches of a profile.
   *
   * @param profileId - Profile id.
   * @returns Up to MATCH_HISTORY_LIMIT summaries, newest first.
   * @throws NotFoundException - When the profile does not exist.
   */
  async history(profileId: string): Promise<MatchSummary[]> {
    await this.profiles.ensureExists(profileId);
    const rows = await this.matches.listByProfile(profileId, MATCH_HISTORY_LIMIT);
    return rows.map(toMatchSummary);
  }

  /**
   * Reads a full match, with everything needed to replay it.
   *
   * @param id - Match id.
   * @returns The match with seed, decks and actions.
   * @throws NotFoundException - When the match does not exist.
   */
  async detail(id: string): Promise<MatchDetail> {
    const row = await this.matches.findById(id);
    if (!row) throw new NotFoundException('Match not found');
    return toMatchDetail(row);
  }
}
