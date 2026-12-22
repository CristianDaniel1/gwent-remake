import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { parseReplayFile } from '@/shared/lib/replay-file';
import { ROUTES } from '@/shared/constants/routes';
import { PAGE_LIST_LAYOUT, PAGE_LIST_SHADE } from '@/shared/constants/styles';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';
import { FileButton } from '@/shared/ui/FileButton';
import { PageLayout } from '@/shared/ui/PageLayout';
import { AccountForm, AccountGate } from '@/features/account';
import { HistoryContent } from './components/HistoryContent';

export const HistoryPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [fileError, setFileError] = useState(false);

  const openFile = (text: string) => {
    const replay = parseReplayFile(text);
    setFileError(!replay);
    if (replay) void navigate(ROUTES.localReplay('history'), { state: replay });
  };

  return (
    <PageLayout scene="history" shadeClassName={PAGE_LIST_SHADE} className={PAGE_LIST_LAYOUT}>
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
              <ErrorMessage className="text-body">{translate('history.invalidFile')}</ErrorMessage>
            )}
          </div>
        }
      />
      <AccountGate signedOut={<AccountForm />}>{() => <HistoryContent />}</AccountGate>
    </PageLayout>
  );
};
