import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { findCampaignOpponent } from '@gwent/engine';
import type { CampaignProgress, CreateMatch } from '@gwent/shared';
import { CollectionService } from '../collection/collection.service';
import { CampaignRepository } from './campaign.repository';
import { matchesCampaignOpponent } from './helpers/campaign-match';

/** Campaign of each account: the tavern opponents it beat and the heroes they gave. */
@Injectable()
export class CampaignService {
  constructor(
    private readonly victories: CampaignRepository,
    private readonly collection: CollectionService,
  ) {}

  /**
   * Checks that a match sent as a campaign match was played against that opponent, with a deck
   * made only of cards the account owns.
   *
   * @param profileId - Account that played (always p1).
   * @param match - Recorded match with its campaign opponent.
   * @throws UnprocessableEntityException - When the opponent does not exist, p2 did not use its
   * deck and rules, or p1 used cards the account does not own.
   */
  async ensureCampaignMatch(
    profileId: string,
    match: CreateMatch & { campaignOpponent: string },
  ): Promise<void> {
    const opponent = findCampaignOpponent(match.campaignOpponent);
    if (!opponent) throw new UnprocessableEntityException('Unknown campaign opponent');
    if (!matchesCampaignOpponent(match, opponent)) {
      throw new UnprocessableEntityException('The match does not use the opponent deck and rules');
    }
    const issues = await this.collection.deckIssues(profileId, match.decks.p1);
    if (issues.length) {
      throw new UnprocessableEntityException('The deck uses cards the account does not own');
    }
  }

  /**
   * Records a win against a campaign opponent; the first one gives its hero.
   *
   * @param profileId - Account that won.
   * @param opponentId - Campaign opponent beaten.
   * @returns The hero given, or undefined when the opponent was already beaten.
   */
  async recordWin(profileId: string, opponentId: string): Promise<number | undefined> {
    const opponent = findCampaignOpponent(opponentId);
    if (!opponent) return undefined;
    const isFirst = await this.victories.recordFirstWin(profileId, opponent.id, opponent.reward);
    return isFirst ? opponent.reward : undefined;
  }

  /**
   * Reads the campaign progress of an account.
   *
   * @param profileId - Account id.
   * @returns The opponents it beat.
   */
  async progress(profileId: string): Promise<CampaignProgress> {
    const rows = await this.victories.listBeaten(profileId);
    return { beaten: rows.map((row) => row.opponentId) };
  }
}
