import { PASSWORD_MIN_LENGTH } from '@gwent/shared';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useLogin, useRegister } from '../api/queries';
import { ACCOUNT_INPUT } from '../constants/styles';
import type { AccountMode } from '../interfaces/account';
import { accountErrorKey } from '../lib/account-error';

export const AccountForm = () => {
  const { t: translate } = useTranslation();
  const [mode, setMode] = useState<AccountMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();
  const register = useRegister();
  const action = mode === 'login' ? login : register;
  const usernameId = useId();
  const passwordId = useId();
  const hintId = useId();
  const canSubmit = !!username.trim() && password.length >= PASSWORD_MIN_LENGTH;

  const changeMode = (next: AccountMode) => {
    setMode(next);
    login.reset();
    register.reset();
  };

  return (
    <form
      className="flex flex-col items-center gap-[0.7cqw] text-[1cqw]"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) action.mutate({ username: username.trim(), password });
      }}
    >
      <p className="max-w-[34cqw] text-center">{translate('account.intro')}</p>
      <label htmlFor={usernameId} className="flex items-center gap-[0.5cqw]">
        <span className="w-[9cqw] text-right">{translate('account.username')}</span>
        <input
          id={usernameId}
          value={username}
          maxLength={20}
          autoComplete="username"
          autoCapitalize="none"
          aria-describedby={mode === 'register' ? hintId : undefined}
          onChange={(event) => setUsername(event.target.value)}
          className={ACCOUNT_INPUT}
        />
      </label>
      <label htmlFor={passwordId} className="flex items-center gap-[0.5cqw]">
        <span className="w-[9cqw] text-right">{translate('account.password')}</span>
        <input
          id={passwordId}
          type="password"
          value={password}
          maxLength={128}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          aria-describedby={mode === 'register' ? hintId : undefined}
          onChange={(event) => setPassword(event.target.value)}
          className={ACCOUNT_INPUT}
        />
      </label>
      {mode === 'register' && (
        <p id={hintId} className="max-w-[34cqw] text-center text-[0.85cqw] text-[tan]">
          {translate('account.rules', { count: PASSWORD_MIN_LENGTH })}
        </p>
      )}
      <Button type="submit" disabled={!canSubmit || action.isPending}>
        {translate(mode === 'login' ? 'account.signIn' : 'account.signUp')}
      </Button>
      {action.isError && (
        <p role="alert" className="text-red-300">
          {translate(accountErrorKey(action.error) as 'server.error')}
        </p>
      )}
      <button
        type="button"
        onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}
        className="cursor-pointer text-[0.9cqw] text-gold-light underline underline-offset-2 hover:text-gold"
      >
        {translate(mode === 'login' ? 'account.toRegister' : 'account.toLogin')}
      </button>
    </form>
  );
};
