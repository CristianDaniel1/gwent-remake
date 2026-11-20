import { findLesson, puzzleOutcome, type TutorialLesson } from '@gwent/engine';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Board, useBotTurn, useGameSounds, useGameStore, useUiStore } from '@/features/game';
import { LessonCoach } from './components/LessonCoach';
import { useLessonGuide } from './hooks/useLessonGuide';
import { lessonText } from './lib/lesson-text';
import { currentStepIndex, nextLessonId } from './lib/steps';
import { useTutorialProgressStore } from './store/tutorial-progress.store';

export const LessonPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const lesson = findLesson(id);
  const match = useGameStore((store) => store.match);
  const startLesson = useGameStore((store) => store.startLesson);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  const markFinished = useTutorialProgressStore((store) => store.markFinished);
  const [read, setRead] = useState<{ attempt: object | null; count: number }>({
    attempt: null,
    count: 0,
  });
  useBotTurn();
  useGameSounds();

  const start = useCallback(
    (chosen: TutorialLesson) => {
      resetUi();
      startLesson(chosen);
    },
    [resetUi, startLesson],
  );

  useEffect(() => {
    if (!lesson) {
      void navigate('/tutorial', { replace: true });
      return;
    }
    start(lesson);
    return () => {
      leave();
      resetUi();
    };
  }, [lesson, start, navigate, leave, resetUi]);

  const isPlaying =
    match?.mode === 'local' && match.origin.kind === 'lesson' && match.origin.lessonId === id;
  const current = isPlaying ? match : null;
  const outcome = current && puzzleOutcome(current.state);
  const actionsDone = current?.actions.filter((action) => action.player === 'p1').length ?? 0;
  const steps = lesson?.steps ?? [];
  const attempt = current?.origin ?? null;
  const acknowledged = read.attempt === attempt ? read.count : 0;
  const stepIndex = currentStepIndex(steps, acknowledged, actionsDone);
  const step = outcome === 'playing' ? steps[stepIndex] : undefined;
  useLessonGuide(step, current?.state);

  useEffect(() => {
    if (outcome === 'solved' && lesson) markFinished(lesson.id);
  }, [outcome, lesson, markFinished]);

  if (!lesson || !current) return null;
  const next = nextLessonId(lesson.id);
  const goNext = outcome === 'solved' && next;
  const onPlayAgain = () => (goNext ? void navigate(`/tutorial/${next}`) : start(lesson));

  return (
    <Board
      match={current}
      onPlayAgain={onPlayAgain}
      onExit={() => void navigate('/tutorial')}
      playAgainLabel={translate(goNext ? 'tutorial.nextLesson' : 'tutorial.retry')}
      menuLabel={translate('tutorial.backToList')}
      endNote={translate(outcome === 'solved' ? 'tutorial.lessonDone' : 'tutorial.lessonFailed')}
      overlay={
        <LessonCoach
          title={lessonText(translate, lesson.id, 'title')}
          text={step ? lessonText(translate, lesson.id, `steps.${step.id}`) : null}
          stepNumber={stepIndex + 1}
          stepCount={steps.length}
          onNext={step && !step.expect ? () => setRead({ attempt, count: acknowledged + 1 }) : null}
        />
      }
    />
  );
};
