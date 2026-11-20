// Builds a match in progress with specific cards in each zone (tests and puzzles).
import { produce } from 'immer';
import { z } from 'zod';
import { allCardDefs, findCardDef, getCardDef } from '../data/catalog';
import { getAbility } from '../mechanics/registry';
import { COMBAT_ROWS, FACTIONS, type DeckList, type Faction } from '../model/card';
import {
  cardDefId,
  cardInstanceId,
  PLAYER_IDS,
  type CardInstanceId,
  type PlayerId,
} from '../model/ids';
import type { GameState } from '../model/state';
import { createGame } from './create-game';

const CardIdSchema = z
  .number()
  .int()
  .nonnegative()
  .refine((id) => !!findCardDef(cardDefId(id)), { message: 'Unknown card id' });
const CardListSchema = z.array(CardIdSchema).max(40);

export const SideSpecSchema = z.object({
  faction: z.enum(FACTIONS).optional(),
  /** Leader CardDefId. Without a leader, the leader cannot be activated. */
  leader: CardIdSchema.optional(),
  hand: CardListSchema.optional(),
  /** Top of the deck = first item. */
  deck: CardListSchema.optional(),
  grave: CardListSchema.optional(),
  close: CardListSchema.optional(),
  ranged: CardListSchema.optional(),
  siege: CardListSchema.optional(),
  special: z.partialRecord(z.enum(COMBAT_ROWS), CardIdSchema).optional(),
  /** Remaining gems (default 2). */
  health: z.number().int().min(1).max(2).optional(),
  /** Already passed this round (default no). */
  passed: z.boolean().optional(),
});
export type SideSpec = z.infer<typeof SideSpecSchema>;

export const ScenarioSpecSchema = z.object({
  p1: SideSpecSchema.optional(),
  p2: SideSpecSchema.optional(),
  weather: CardListSchema.optional(),
  /** Whose turn it is (default: p1). */
  current: z.enum(PLAYER_IDS).optional(),
  /** Faction abilities on (default: no, to isolate what is being tested). */
  factions: z.boolean().optional(),
  flags: z
    .object({
      doubleSpyPower: z.boolean(),
      randomRespawn: z.boolean(),
      factionAbilitiesDisabled: z.boolean(),
    })
    .partial()
    .optional(),
  round: z.number().int().min(1).max(3).optional(),
  /** Match rules (setup effects are not applied: only hooks and passive rules). */
  mutators: z.array(z.string()).optional(),
  /** Seed of the random streams (default 1). */
  seed: z.number().int().min(0).max(0xffffffff).optional(),
});
export type ScenarioSpec = z.infer<typeof ScenarioSpecSchema>;

/** Deck with every ability-free unit of the faction + neutral ones (pure rules, no effects). */
export function plainDeck(faction: Faction): DeckList {
  const defs = allCardDefs();
  const leader = defs.find((d) => d.type === 'leader' && d.faction === faction);
  if (!leader) throw new Error(`No leader for ${faction}`);
  const cards = defs
    .filter(
      (d) =>
        d.type === 'unit' &&
        !d.hero &&
        d.count > 0 &&
        d.abilities.length === 0 &&
        (d.faction === faction || d.faction === 'neutral'),
    )
    .map((d) => [d.id, d.count] as const);
  return { faction, leader: leader.id, cards };
}

/** Match in progress with exactly the requested cards in each zone. */
export function scenario(spec: ScenarioSpec): GameState {
  const base = createGame({
    seed: spec.seed ?? 1,
    decks: {
      p1: plainDeck(spec.p1?.faction ?? 'realms'),
      p2: plainDeck(spec.p2?.faction ?? 'monsters'),
    },
  }).state;

  return produce(base, (draft) => {
    let next = 0;
    draft.cards = {};
    const spawn = (defId: number, owner: PlayerId): CardInstanceId => {
      getCardDef(cardDefId(defId));
      const id = cardInstanceId(`c${next++}`);
      draft.cards[id] = { id, defId: cardDefId(defId), owner };
      return id;
    };

    for (const p of PLAYER_IDS) {
      const side = spec[p] ?? {};
      const me = draft.players[p];
      me.faction = side.faction ?? me.faction;
      const leaderDef = side.leader ?? (p === 'p1' ? 22 : 93);
      me.leader = spawn(leaderDef, p);
      me.leaderAvailable =
        side.leader !== undefined &&
        getCardDef(cardDefId(leaderDef)).abilities.some((a) => getAbility(a)?.onActivate);
      me.hand = (side.hand ?? []).map((d) => spawn(d, p));
      me.deck = (side.deck ?? []).map((d) => spawn(d, p));
      me.grave = (side.grave ?? []).map((d) => spawn(d, p));
      for (const row of COMBAT_ROWS) {
        me.rows[row].units = (side[row] ?? []).map((d) => spawn(d, p));
        const special = side.special?.[row];
        me.rows[row].special = special === undefined ? null : spawn(special, p);
      }
      me.redrawDone = true;
      me.passed = side.passed ?? false;
      me.health = side.health ?? 2;
    }
    draft.weather = (spec.weather ?? []).map((d) => spawn(d, 'p1'));
    draft.phase = 'playing';
    draft.round = spec.round ?? 1;
    draft.mutators = spec.mutators ?? [];
    draft.currentPlayer = spec.current ?? 'p1';
    draft.firstPlayer = draft.currentPlayer;
    draft.flags = {
      doubleSpyPower: spec.flags?.doubleSpyPower ?? false,
      randomRespawn: spec.flags?.randomRespawn ?? false,
      factionAbilitiesDisabled: spec.flags?.factionAbilitiesDisabled ?? !spec.factions,
    };
    draft.pendingChoice = null;
    draft.stack = [];
    draft.nextInstanceId = next;
  });
}
