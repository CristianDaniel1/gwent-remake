import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { parseReplayFile } from '@/shared/lib/replay-file';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { FileButton } from '@/shared/ui/FileButton';
import { Stage } from '@/shared/ui/Stage';
import { useAccount, useMatchHistory } from './api/queries';
import { AccountForm } from './components/AccountForm';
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
    if (replay) void navigate('/replay/local?from=history', { state: replay });
  };

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed) return <p role="alert">{translate('server.error')}</p>;
    if (!profile) return <AccountForm />;
    if (history.isError) return <p role="alert">{translate('server.error')}</p>;
    if (!history.data) return null;
    return <MatchHistory matches={history.data} />;
  };

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(0,0,0,0.55),rgba(0,0,0,0.92)_75%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1cqw] px-[4cqw] pt-[2cqw] pb-[1.6cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <div className="absolute top-[1cqw] right-[1cqw] flex flex-col items-end gap-[0.3cqw] text-[1cqw]">
          <span className="flex items-center gap-[0.4cqw]">
            <FolderOpen aria-hidden className="size-[1.2cqw] text-gold" />
            <FileButton
              label={translate('history.openFile')}
              onText={openFile}
              onError={() => setFileError(true)}
              className="cursor-pointer hover:text-gold"
            />
          </span>
          {fileError && (
            <p role="alert" className="text-red-300">
              {translate('history.invalidFile')}
            </p>
          )}
        </div>
        <h1 className="text-[2.4cqw] text-gold">{translate('history.title')}</h1>
        {content()}
      </div>
    </Stage>
  );
};
