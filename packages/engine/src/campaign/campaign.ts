// Campaign: a fixed line of tavern opponents, each with its deck, difficulty, match rules and bot
// personality. Beating one for the first time gives the hero card it plays with.
import { z } from 'zod';
import { AI_DIFFICULTIES } from '../ai/difficulties';
import { BotPersonalitySchema } from '../ai/personality';
import { findCardDef } from '../data/catalog';
import { PREMADE_DECKS } from '../data/premade';
import type { DeckList } from '../model/card';

const CardIdSchema = z
  .number()
  .int()
  .nonnegative()
  .refine((id) => !!findCardDef(id), { message: 'Unknown card id' });

export const CampaignOpponentSpecSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  /** Index of the premade deck the opponent's deck starts from. */
  premade: z.number().int().nonnegative(),
  leader: CardIdSchema,
  /** Cards added to the premade deck (the reward hero among them). */
  extraCards: z.array(z.tuple([CardIdSchema, z.number().int().positive()])),
  difficulty: z.enum(AI_DIFFICULTIES),
  mutators: z.array(z.string()),
  personality: BotPersonalitySchema,
  /** Hero card the first win against this opponent gives. */
  reward: CardIdSchema,
});
type CampaignOpponentSpec = z.infer<typeof CampaignOpponentSpecSchema>;

/** A campaign opponent, with its whole deck. */
export interface CampaignOpponent extends Omit<CampaignOpponentSpec, 'premade' | 'extraCards'> {
  deck: DeckList;
}

function toOpponent({ premade, extraCards, ...spec }: CampaignOpponentSpec): CampaignOpponent {
  const base = PREMADE_DECKS[premade];
  if (!base) throw new Error(`Campaign opponent ${spec.id}: no premade deck ${premade}`);
  return {
    ...spec,
    deck: { faction: base.faction, leader: spec.leader, cards: [...base.cards, ...extraCards] },
  };
}

/**
 * Builds the campaign from its JSON spec.
 *
 * @param raw - Spec of every opponent, in campaign order.
 * @returns The opponents with their decks.
 */
export function buildCampaign(raw: unknown): CampaignOpponent[] {
  return z.array(CampaignOpponentSpecSchema).parse(raw).map(toOpponent);
}

/**
 * Tells whether an opponent can be challenged: the first one always, the others after the one
 * before them was beaten.
 *
 * @param opponents - Campaign opponents, in order.
 * @param id - Opponent to check.
 * @param beaten - Ids of the opponents already beaten.
 * @returns Whether the opponent is open.
 */
export function isCampaignOpen(
  opponents: readonly CampaignOpponent[],
  id: string,
  beaten: ReadonlySet<string>,
): boolean {
  const index = opponents.findIndex((opponent) => opponent.id === id);
  if (index < 0) return false;
  const previous = opponents[index - 1];
  return !previous || beaten.has(previous.id);
}
