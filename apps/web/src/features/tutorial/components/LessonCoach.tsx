import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

interface LessonCoachProps {
  title: string;
  text: string | null;
  stepNumber: number;
  stepCount: number;
  onNext: (() => void) | null;
}

export const LessonCoach = ({ title, text, stepNumber, stepCount, onNext }: LessonCoachProps) => {
  const { t: translate } = useTranslation();

  return (
    <section
      aria-label={translate('tutorial.coach')}
      className="absolute top-[22%] right-[1%] z-30 flex w-[18.5%] flex-col gap-[0.4cqw] rounded border border-gold bg-ink/95 px-[0.8cqw] py-[0.6cqw] text-[0.95cqw] shadow-[0_0_1cqw_rgba(212,175,55,0.35)]"
    >
      <h2 className="text-[1.05cqw] text-gold">{title}</h2>
      {text && (
        <>
          <p className="text-[0.8cqw] text-[tan]">
            {translate('tutorial.step', { number: stepNumber, count: stepCount })}
          </p>
          <p aria-live="polite" data-testid="lesson-step">
            {text}
          </p>
        </>
      )}
      {onNext && (
        <Button className="self-end" onClick={onNext}>
          {translate('tutorial.next')}
        </Button>
      )}
    </section>
  );
};
