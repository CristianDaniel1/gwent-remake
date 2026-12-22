import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { CodeInput } from './CodeInput';

const ControlledCodeInput = () => {
  const [code, setCode] = useState('');
  return <CodeInput label="Código" value={code} length={5} onChange={setCode} />;
};

describe('CodeInput', () => {
  it('turns the code into capitals and stops at its length', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ControlledCodeInput />);
    const input = screen.getByLabelText('Código');

    await user.type(input, 'abcdefg');
    expect(input).toHaveValue('ABCDE');
  });
});
