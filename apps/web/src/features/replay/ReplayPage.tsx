import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { assets } from '@/shared/lib/assets';
import { BackButton } from '@/shared/ui/BackButton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Stage } from '@/shared/ui/Stage';
import { WaitingStatus } from '@/shared/ui/WaitingStatus';
import { REPLAY_FROM_PARAM, ROUTES } from '@/shared/constants/routes';
import { ReplayViewer } from './components/ReplayViewer';
import { useReplaySource } from './hooks/useReplaySource';

export const ReplayPage = () => {
  const { t: translate } = useTranslation();
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { replay, isLocal, loading } = useReplaySource(id);
  const toHistory = params.get(REPLAY_FROM_PARAM) === 'history' || !isLocal;
  const exit = () => void navigate(toHistory ? ROUTES.history : ROUTES.menu);

  if (replay) return <ReplayViewer replay={replay} onExit={exit} />;

  return (
    <Stage background={assets.board()}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1cqw] bg-black/85">
        {loading ? (
          <WaitingStatus text={translate('replay.loading')} />
        ) : (
          <EmptyState icon={SearchX} title={translate('replay.notFound')} className="flex-none" />
        )}
        <BackButton onClick={exit} {...(toHistory && { label: translate('history.back') })} />
      </div>
    </Stage>
  );
};
