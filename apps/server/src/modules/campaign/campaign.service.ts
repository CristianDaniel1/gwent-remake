import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { findCampaignOpponent } from '@gwent/engine';
import type { CampaignProgress, CreateMatch } from '@gwent/shared';
import { CampaignRepository } from './campaign.repository';
import { matchesCampaignOpponent } from './helpers/campaign-match';

/** Campaign of each account: the tavern opponents it beat and the heroes they gave. */
@Injectable()
export class CampaignService {
  constructor(private readonly victories: CampaignRepository) {}

  /**
   * Checks that a match sent as a campaign match was played against that opponent.
   *
   * @param match - Recorded match with its campaign opponent.
   * @throws UnprocessableEntityException - When the opponent does not exist or p2 did not use its
   * deck and rules.
   */
  ensureCampaignMatch(match: CreateMatch & { campaignOpponent: string }): void {
    const opponent = findCampaignOpponent(match.campaignOpponent);
    if (!opponent) throw new UnprocessableEntityException('Unknown campaign opponent');
    if (!matchesCampaignOpponent(match, opponent)) {
      throw new UnprocessableEntityException('The match does not use the opponent deck and rules');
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
