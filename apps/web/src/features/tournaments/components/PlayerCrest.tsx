interface PlayerCrestProps {
  name: string;
}

export const PlayerCrest = ({ name }: PlayerCrestProps) => (
  <span aria-hidden className="player-crest">
    {name.trim().charAt(0) || '?'}
  </span>
);
