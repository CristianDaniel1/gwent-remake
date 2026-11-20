import { TUTORIAL_LESSONS } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { LessonListItem } from './components/LessonListItem';
import { lessonText } from './lib/lesson-text';
import { useTutorialProgressStore } from './store/tutorial-progress.store';

export const TutorialPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const finished = useTutorialProgressStore((store) => store.finished);

  return (
    <Stage scene="menu">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate('/')} />
        <h1 className="text-[2.4cqw] text-gold">{translate('tutorial.title')}</h1>
        <p className="max-w-[44cqw] text-center text-[1.05cqw] text-[tan]">
          {translate('tutorial.intro')}
        </p>
        <ol className="flex w-[40cqw] flex-col gap-[0.5cqw]">
          {TUTORIAL_LESSONS.map((lesson, index) => (
            <LessonListItem
              key={lesson.id}
              number={index + 1}
              title={lessonText(translate, lesson.id, 'title')}
              finished={finished.includes(lesson.id)}
              onPlay={() => void navigate(`/tutorial/${lesson.id}`)}
            />
          ))}
        </ol>
      </div>
    </Stage>
  );
};
