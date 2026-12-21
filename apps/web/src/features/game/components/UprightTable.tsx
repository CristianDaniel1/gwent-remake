import { COMBAT_ROWS } from '@gwent/engine';
import { useUpright } from '@/shared/hooks/useUpright';
import { assets } from '@/shared/lib/assets';
import { BOARD_ART, UPRIGHT_LAYOUT } from '../data/layout';
import { artPiece, box, boxIn } from '../lib/layout';

const { areas, rows, rowCoins, rowFrame, rowParts } = UPRIGHT_LAYOUT;
const COIN_ICONS = { top: 'score_total_op', bottom: 'score_total_me' } as const;

export const UprightTable = () => {
  const upright = useUpright();
  if (!upright) return null;

  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-ink will-change-transform"
      style={artPiece(BOARD_ART.wood)}
    >
      {(['top', 'bottom'] as const).map((position) => (
        <div key={position} className="contents">
          {COMBAT_ROWS.map((row) => (
            <div key={row} style={box(rows[position][row])}>
              <div
                style={{ ...boxIn(rowFrame, rowParts.special), ...artPiece(BOARD_ART.special) }}
                className="upright-slot"
              />
              <div
                style={{ ...boxIn(rowFrame, rowParts.cards), ...artPiece(BOARD_ART.rows[row]) }}
                className="upright-slot"
              />
              <div
                style={{
                  ...boxIn(rows[position][row], rowCoins[position][row]),
                  backgroundImage: `url(${assets.icon(COIN_ICONS[position])})`,
                }}
                className="bg-contain bg-center bg-no-repeat"
              />
            </div>
          ))}
          <div
            style={{ ...box(areas.grave[position]), ...artPiece(BOARD_ART.pile) }}
            className="upright-slot z-[1]"
          />
        </div>
      ))}
      <div
        style={{ ...box(areas.weather), ...artPiece(BOARD_ART.weather) }}
        className="upright-slot"
      />
    </div>
  );
};
