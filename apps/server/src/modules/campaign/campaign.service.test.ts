import { UnprocessableEntityException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { findCampaignOpponent } from '@gwent/engine';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE_ID, TEST_DECKS } from '../../../test/constants/test.constants';
import { CollectionService } from '../collection/collection.service';
import { CampaignRepository } from './campaign.repository';
import { CampaignService } from './campaign.service';

const opponentOf = (id: string) => {
  const opponent = findCampaignOpponent(id);
  if (!opponent) throw new Error(`missing campaign opponent ${id}`);
  return opponent;
};

describe('CampaignService.ensureCampaignMatch', () => {
  const opponent = opponentOf('tavern-keeper');
  const match = {
    seed: 1,
    decks: { p1: TEST_DECKS.p1, p2: opponent.deck },
    mutators: [...opponent.mutators],
    actions: [],
    campaignOpponent: opponent.id,
  };
  const collection = { deckIssues: vi.fn<CollectionService['deckIssues']>() };
  let service: CampaignService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        CampaignService,
        { provide: CampaignRepository, useValue: {} },
        { provide: CollectionService, useValue: collection },
      ],
    }).compile();
    service = moduleRef.get(CampaignService);
  });

  it('accepts a deck made only of cards the account owns', async () => {
    collection.deckIssues.mockResolvedValue([]);
    await expect(service.ensureCampaignMatch(PROFILE_ID, match)).resolves.toBeUndefined();
    expect(collection.deckIssues).toHaveBeenCalledWith(PROFILE_ID, TEST_DECKS.p1);
  });

  it('rejects a deck with cards the account does not own', async () => {
    collection.deckIssues.mockResolvedValue([{ cardId: opponent.reward, count: 1, owned: 0 }]);
    await expect(service.ensureCampaignMatch(PROFILE_ID, match)).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });
});
