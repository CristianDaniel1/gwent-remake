import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { parseReplayFile } from '@/shared/lib/replay-file';
import { ROUTES } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { FileButton } from '@/shared/ui/FileButton';
import { Stage } from '@/shared/ui/Stage';
import { AccountForm, ServerOffline, useAccount } from '@/features/account';
import { useMatchHistory } from './api/queries';
import { MatchHistory } from './components/MatchHistory';

export const HistoryPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();
  const history = useMatchHistory();
  const [fileError, setFileError] = useState(false);

  const openFile = (text: string) => {
    const replay = parseReplayFile(text);
    setFileError(!replay);
    if (replay) void navigate(ROUTES.localReplay('history'), { state: replay });
  };

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <ServerOffline message={translate('server.offline')} />;
    if (failed)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (!profile) return <AccountForm />;
    if (history.isError)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (!history.data) return <LoadingState />;
    return <MatchHistory matches={history.data} />;
  };

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(0,0,0,0.55),rgba(0,0,0,0.92)_75%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1cqw] px-[4cqw] pt-[2cqw] pb-[1.6cqw] upright:overflow-x-hidden upright:overflow-y-auto upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.onlineMenu)}
          title={translate('history.title')}
          action={
            <div className="flex flex-col items-end gap-[0.3cqw]">
              <FileButton
                label={translate('history.openFile')}
                onText={openFile}
                onError={() => setFileError(true)}
                className="header-action"
              >
                <FolderOpen aria-hidden className="size-[1.2cqw] shrink-0" />
                {translate('history.openFile')}
              </FileButton>
              {fileError && (
                <p role="alert" className="text-body text-danger-light">
                  {translate('history.invalidFile')}
                </p>
              )}
            </div>
          }
        />
        {content()}
      </div>
    </Stage>
  );
};
