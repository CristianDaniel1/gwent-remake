import { useId } from 'react';

interface CodeInputProps {
  label: string;
  value: string;
  length: number;
  onChange: (code: string) => void;
}

export const CodeInput = ({ label, value, length, onChange }: CodeInputProps) => {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={length}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        placeholder="ABCDE"
        onChange={(event) => onChange(event.target.value.toUpperCase())}
        className="code-input"
      />
    </>
  );
};
