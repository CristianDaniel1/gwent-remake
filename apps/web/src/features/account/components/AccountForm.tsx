import { PASSWORD_MIN_LENGTH } from '@gwent/shared';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { User } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { TextField } from '@/shared/ui/TextField';
import { useLogin, useRegister } from '../api/account';
import type { AccountMode } from '../interfaces/account';
import { accountErrorKey } from '../lib/account-error';
import { AccountRules } from './AccountRules';
import { PasswordField } from './PasswordField';

interface AccountFormProps {
  hideIntro?: boolean;
}

export const AccountForm = ({ hideIntro }: AccountFormProps) => {
  const { t: translate } = useTranslation();
  const [mode, setMode] = useState<AccountMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();
  const register = useRegister();
  const action = mode === 'login' ? login : register;
  const headingId = useId();
  const usernameId = useId();
  const passwordId = useId();
  const rulesId = useId();
  const isRegister = mode === 'register';
  const describedBy = isRegister ? rulesId : undefined;
  const canSubmit = !!username.trim() && password.length >= PASSWORD_MIN_LENGTH;

  const changeMode = (next: AccountMode) => {
    setMode(next);
    login.reset();
    register.reset();
  };

  return (
    <form
      aria-labelledby={headingId}
      className="account-panel"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) action.mutate({ username: username.trim(), password });
      }}
    >
      <h2 id={headingId} className="overlay-title text-center">
        {translate(`account.heading.${mode}`)}
      </h2>
      {!hideIntro && (
        <p className="text-center text-small leading-snug text-parchment-dark">
          {translate('account.intro')}
        </p>
      )}
      <TextField
        id={usernameId}
        label={translate('account.username')}
        icon={User}
        value={username}
        maxLength={20}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={describedBy}
        onChange={(event) => setUsername(event.target.value)}
      />
      <PasswordField
        id={passwordId}
        label={translate('account.password')}
        value={password}
        maxLength={128}
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        aria-describedby={describedBy}
        onChange={(event) => setPassword(event.target.value)}
      />
      {isRegister && <AccountRules id={rulesId} username={username} password={password} />}
      {action.isError && (
        <ErrorMessage className="text-center text-small">
          {translate(accountErrorKey(action.error) as 'server.error')}
        </ErrorMessage>
      )}
      <Button
        variant="primary"
        type="submit"
        className="mt-[0.4cqw] w-full"
        disabled={!canSubmit || action.isPending}
      >
        {translate(isRegister ? 'account.signUp' : 'account.signIn')}
      </Button>
      <button
        type="button"
        onClick={() => changeMode(isRegister ? 'login' : 'register')}
        className="text-link self-center text-small"
      >
        {translate(isRegister ? 'account.toLogin' : 'account.toRegister')}
      </button>
    </form>
  );
};
