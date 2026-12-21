import { getCardDef, type GameState } from '@gwent/engine';
import { assets } from '@/shared/lib/assets';
import { NOTICE_ICONS } from '../data/notices';
import { SMOKE_TEXTURES } from '../data/smoke';

const MATCH_ICONS = [
  'overlay_fog',
  'overlay_frost',
  'overlay_rain',
  'end_win',
  'end_lose',
  'end_draw',
];

/** URLs of the card art, the large overlays and the smoke textures a match can show. */
export const matchImages = (state: GameState): string[] => {
  const images = new Set(Object.values(state.cards).map((card) => getCardDef(card.defId).image));
  const icons = new Set([...Object.values(NOTICE_ICONS), ...MATCH_ICONS]);
  return [
    ...[...images].flatMap((image) => [assets.cardSm(image), assets.cardLg(image)]),
    ...[...icons].map((icon) => assets.icon(icon)),
    ...SMOKE_TEXTURES.map((texture) => assets.fx(texture)),
  ];
};
