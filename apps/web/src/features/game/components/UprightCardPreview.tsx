import { defOf, type GameState } from '@gwent/engine';
import { X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useUpright } from '@/shared/hooks/useUpright';
import { useCardText } from '@/shared/i18n/useCardText';
import { Button } from '@/shared/ui/Button';
import { GameCard } from '@/shared/ui/GameCard';
import { PRIMARY_ACTION_LABELS } from '../data/primary-actions';
import type { PrimaryAction } from '../interfaces/controls';
import { useUiStore } from '../store/ui.store';

interface UprightCardPreviewProps {
  state: GameState;
  primaryAction: PrimaryAction | null;
}

export const UprightCardPreview = ({ state, primaryAction }: UprightCardPreviewProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const upright = useUpright();
  const selected = useUiStore((store) => store.selected);
  const clearSelected = useUiStore((store) => store.clearSelected);
  const view = useUiStore((store) => store.view);
  const def = upright && selected && state.cards[selected] ? defOf(state, selected) : null;
  const text = def && cardText(def);

  return (
    <AnimatePresence>
      {def && text && selected && (
        <m.aside
          key="preview"
          aria-label={translate('match.details')}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="upright-preview"
        >
          <div className="upright-preview-card">
            <GameCard
              def={def}
              size="fill"
              label={text.name}
              onClick={() =>
                view({
                  title: translate('match.details'),
                  cardIds: [selected],
                  startId: selected,
                })
              }
            />
          </div>
          <div
            aria-live="polite"
            className="min-w-0 flex-1 content-center-safe self-stretch overflow-y-auto"
          >
            <p className="text-body-lg leading-tight text-gold-light">{text.name}</p>
            {text.abilities.map((ability) => (
              <p
                key={ability.name + ability.description}
                className="text-small leading-tight text-tan"
              >
                {ability.name && (
                  <strong className="text-gold-light capitalize">{ability.name}: </strong>
                )}
                {ability.description}
              </p>
            ))}
          </div>
          <div className="flex max-w-[9.5cqw] shrink-0 flex-col gap-[0.7cqw]">
            {primaryAction && (
              <Button variant="primary" className="px-[1cqw] text-body" onClick={primaryAction.run}>
                {translate(PRIMARY_ACTION_LABELS[primaryAction.kind])}
              </Button>
            )}
            <Button
              aria-label={translate('match.cancel')}
              title={translate('match.cancel')}
              className="flex h-[3cqw] min-w-[3.4cqw] items-center justify-center px-0 before:hidden after:hidden"
              onClick={clearSelected}
            >
              <X aria-hidden className="size-[1.7cqw]" />
            </Button>
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
};
