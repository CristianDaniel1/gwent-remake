import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { CardModeChoice } from '@/shared/ui/CardModeChoice';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';
import type { CardMode } from '@gwent/shared';

interface RoomRulesButtonProps {
  mutators: readonly string[];
  cardMode: CardMode;
  hasAccount: boolean;
  disabled: boolean;
  onChange: (mutators: string[]) => void;
  onCardMode: (mode: CardMode) => void;
}

export const RoomRulesButton = ({
  mutators,
  cardMode,
  hasAccount,
  disabled,
  onChange,
  onCardMode,
}: RoomRulesButtonProps) => {
  const { t: translate } = useTranslation();
  const [open, setOpen] = useState(false);
  const summaryId = useId();
  const summary =
    [
      !!mutators.length && translate('matchOptions.rules', { count: mutators.length }),
      cardMode === 'collection' && translate('cardMode.collection'),
    ]
      .filter(Boolean)
      .join(' · ') || translate('online.noRules');

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={translate('online.roomRules')}
        aria-describedby={summaryId}
        onClick={() => setOpen(true)}
        className="match-options-button group text-left disabled:cursor-not-allowed disabled:opacity-40"
      >
        <SlidersHorizontal aria-hidden className="size-[1.3cqw] shrink-0 text-gold" />
        <span className="flex flex-1 flex-col gap-[0.15cqw]">
          <span className="text-[0.75cqw] tracking-[0.15em] text-tan uppercase">
            {translate('online.roomRules')}
          </span>
          <span id={summaryId} className="text-[1cqw] text-gold-light">
            {summary}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-[1cqw] text-tan/70 transition-transform group-hover:translate-x-[0.2cqw]"
        />
      </button>
      <AnimatePresence>
        {open && (
          <Modal
            key="room-rules"
            title={translate('online.roomRules')}
            footer={<Button onClick={() => setOpen(false)}>{translate('match.close')}</Button>}
          >
            <div className="flex w-[38cqw] flex-col items-center gap-[2.4cqw]">
              <CardModeChoice value={cardMode} hasAccount={hasAccount} onChange={onCardMode} />
              <MutatorPicker
                value={mutators}
                hint={translate('online.roomRulesHint')}
                onChange={onChange}
              />
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
};
