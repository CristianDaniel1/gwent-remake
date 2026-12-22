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

/** Shade over the background of the pages that show a long list. */
export const PAGE_LIST_SHADE =
  'bg-[radial-gradient(ellipse_at_50%_20%,rgba(0,0,0,0.55),rgba(0,0,0,0.92)_75%)]';

/** Spacing and scrolling of the pages that show a long list. */
export const PAGE_LIST_LAYOUT =
  'gap-[1cqw] pt-[2cqw] pb-[1.6cqw] upright:overflow-x-hidden upright:overflow-y-auto';
