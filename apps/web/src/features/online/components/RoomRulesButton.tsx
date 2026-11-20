import { SlidersHorizontal } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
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

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-[0.3cqw] text-[1cqw] text-parchment underline-offset-2 hover:text-gold hover:underline disabled:opacity-40"
      >
        <SlidersHorizontal aria-hidden className="size-[1cqw]" />
        {translate('online.roomRules')}
        {!!mutators.length && ` · ${translate('matchOptions.rules', { count: mutators.length })}`}
        {cardMode === 'collection' && ` · ${translate('cardMode.collection')}`}
      </button>
      <AnimatePresence>
        {open && (
          <Modal
            key="room-rules"
            title={translate('online.roomRules')}
            footer={<Button onClick={() => setOpen(false)}>{translate('match.close')}</Button>}
          >
            <div className="flex flex-col items-center gap-[1.4cqw]">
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
