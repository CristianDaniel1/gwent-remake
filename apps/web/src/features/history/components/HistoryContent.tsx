import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { LoadingState } from '@/shared/ui/LoadingState';
import { useMatchHistory } from '../api/queries';
import { MatchHistory } from './MatchHistory';

export const HistoryContent = () => {
  const history = useMatchHistory();
  if (history.isError) return <ErrorMessage />;
  return history.data ? <MatchHistory matches={history.data} /> : <LoadingState />;
};
