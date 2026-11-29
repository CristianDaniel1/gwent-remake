import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { TEXT_SIZES } from '../constants/styles';

const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: [...TEXT_SIZES] }] } },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
