import { Lightbulb } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PuzzleText } from '../interfaces/puzzle-text';

interface PuzzleBriefingProps {
  text: PuzzleText;
}

export const PuzzleBriefing = ({ text }: PuzzleBriefingProps) => {
  const { t: translate } = useTranslation();
  const [hintShown, setHintShown] = useState(false);

  return (
    <section
      aria-label={translate('puzzles.goal')}
      className="absolute top-[22%] right-[1%] z-30 flex w-[18.5%] flex-col gap-[0.3cqw] rounded border border-gold/50 bg-ink/90 px-[0.8cqw] py-[0.5cqw] text-[0.9cqw]"
    >
      <h2 className="text-[1.05cqw] text-gold">{text.title}</h2>
      <p>{text.goal}</p>
      {hintShown ? (
        <p className="text-[tan]">
          <span className="sr-only">{translate('puzzles.hint')}: </span>
          {text.hint}
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setHintShown(true)}
          className="flex cursor-pointer items-center gap-[0.3cqw] self-start text-gold hover:text-gold-light"
        >
          <Lightbulb aria-hidden className="size-[1cqw]" />
          {translate('puzzles.showHint')}
        </button>
      )}
    </section>
  );
};
