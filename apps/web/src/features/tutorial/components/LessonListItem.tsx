import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LessonListItemProps {
  number: number;
  title: string;
  finished: boolean;
  onPlay: () => void;
}

export const LessonListItem = ({ number, title, finished, onPlay }: LessonListItemProps) => {
  const { t: translate } = useTranslation();

  return (
    <li>
      <button
        type="button"
        onClick={onPlay}
        className="flex w-full cursor-pointer items-center justify-between gap-[1cqw] rounded border border-gold/30 bg-ink/70 px-[1cqw] py-[0.6cqw] text-left hover:border-gold hover:bg-gold/10 focus-visible:border-gold"
      >
        <span className="text-[1.25cqw] text-gold-light">
          {translate('tutorial.lessonNumber', { number })} · {title}
        </span>
        {finished && (
          <span className="flex items-center gap-[0.3cqw] text-[0.95cqw] text-lime-300">
            <CircleCheck aria-hidden className="size-[1.2cqw]" />
            {translate('tutorial.finished')}
          </span>
        )}
      </button>
    </li>
  );
};
