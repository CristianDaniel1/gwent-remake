import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@/features/settings';
import { Button } from '@/shared/ui/Button';
import { DifficultySkulls } from '@/shared/ui/DifficultySkulls';
import { Modal } from '@/shared/ui/Modal';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';
import { CardModePicker } from './CardModePicker';
import { DifficultyPicker } from './DifficultyPicker';

export const MatchOptions = () => {
  const { t: translate } = useTranslation();
  const [open, setOpen] = useState(false);
  const summaryId = useId();
  const difficulty = useSettingsStore((store) => store.botDifficulty);
  const mutators = useSettingsStore((store) => store.mutators);
  const cardMode = useSettingsStore((store) => store.cardMode);
  const update = useSettingsStore((store) => store.update);
  const summary = [
    translate(`difficulty.${difficulty}`),
    !!mutators.length && translate('matchOptions.rules', { count: mutators.length }),
    cardMode === 'collection' && translate('cardMode.collection'),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <button
        type="button"
        aria-label={translate('matchOptions.open')}
        aria-describedby={summaryId}
        className="match-options-button group"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal aria-hidden className="size-[1.3cqw] shrink-0 text-gold" />
        <span className="flex flex-1 flex-col items-start gap-[0.2cqw]">
          <span className="text-[0.75cqw] tracking-[0.15em] text-tan uppercase">
            {translate('matchOptions.open')}
          </span>
          <span className="flex items-center gap-[0.5cqw]">
            <DifficultySkulls difficulty={difficulty} />
            <span id={summaryId} className="text-[1cqw] text-gold-light">
              {summary}
            </span>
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
            key="match-options"
            title={translate('matchOptions.title')}
            footer={<Button onClick={() => setOpen(false)}>{translate('match.close')}</Button>}
          >
            <div className="flex w-[38cqw] flex-col items-center gap-[2.4cqw]">
              <DifficultyPicker />
              <CardModePicker />
              <MutatorPicker
                value={mutators}
                hint={translate('mutators.hint')}
                onChange={(chosen) => update({ mutators: chosen })}
              />
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
};
