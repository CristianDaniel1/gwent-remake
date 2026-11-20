const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

const ALPHABET_INDEX = new Map([...ALPHABET].map((char, index) => [char, index]));

/**
 * Encodes bytes as unpadded base64url text.
 *
 * @param bytes - Bytes to encode.
 * @returns The base64url text.
 */
export const toBase64Url = (bytes: readonly number[]): string => {
  let text = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const chunk = bytes.slice(index, index + 3);
    const bits = ((chunk[0] ?? 0) << 16) | ((chunk[1] ?? 0) << 8) | (chunk[2] ?? 0);
    const chars = chunk.length + 1;
    for (let charIndex = 0; charIndex < chars; charIndex++) {
      text += ALPHABET[(bits >> (18 - charIndex * 6)) & 63];
    }
  }
  return text;
};

/**
 * Decodes unpadded base64url text.
 *
 * @param text - Text to decode.
 * @returns The bytes, or null when the text is not valid base64url.
 */
export const fromBase64Url = (text: string): number[] | null => {
  if (text.length % 4 === 1) return null;
  const bytes: number[] = [];
  for (let index = 0; index < text.length; index += 4) {
    const chunk = text.slice(index, index + 4);
    let bits = 0;
    for (let charIndex = 0; charIndex < 4; charIndex++) {
      const char = chunk[charIndex];
      const value = char === undefined ? 0 : ALPHABET_INDEX.get(char);
      if (value === undefined) return null;
      bits = (bits << 6) | value;
    }
    const byteCount = chunk.length - 1;
    for (let byteIndex = 0; byteIndex < byteCount; byteIndex++) {
      bytes.push((bits >> (16 - byteIndex * 8)) & 255);
    }
  }
  return bytes;
};
