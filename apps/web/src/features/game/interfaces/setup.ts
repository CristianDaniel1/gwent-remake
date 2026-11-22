import type { PlayerId, DeckList, AiDifficulty, BotPersonality } from '@gwent/engine';

export interface MatchSetup {
  seed: number;
  decks: Record<PlayerId, DeckList>;
  difficulty?: AiDifficulty;
  mutators?: readonly string[];
  /** Weight multipliers of the bot (campaign opponents). */
  personality?: BotPersonality;
  /** Campaign opponent played, sent with the recorded match. */
  campaignOpponent?: string;
}
