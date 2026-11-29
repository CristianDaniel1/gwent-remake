/** Names of the text size steps of the theme (`text-caption`, `text-small`…). */
export const TEXT_SIZES = ['caption', 'small', 'body', 'body-lg', 'lead'] as const;

/** Classes added to the game button for each look: the main action, a plain one, a destructive one. */
export const BUTTON_VARIANT_CLASSES = {
  primary: 'game-button-primary',
  secondary: '',
  danger: 'game-button-danger',
} as const;

/** Classes of the dark box that explains a card or a faction. */
export const DETAILS_BOX =
  'relative border-y-[0.1cqw] border-frame bg-[rgba(20,20,20,0.95)] py-[0.6cqw] text-center text-tan shadow-[0_0_1cqw_rgba(0,0,0,0.7)]';
