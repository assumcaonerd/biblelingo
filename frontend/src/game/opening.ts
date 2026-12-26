export type OpeningProps = {
  title: string;
  paused: boolean;
  sound: boolean;
  say: (word: string) => Promise<void>;
  speaking: boolean;
  stop: () => void;
  onMiss: (word: string) => void;
  onComplete: () => void;
  outfit?: string;
};

export function shuffle<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Dropping anywhere in a lane is easier than aiming at the text on a small screen.
export function dropLane(x: number, y: number, lanes: number) {
  if (x < 0 || x > 1 || y < 0 || y > 0.6) return -1;
  return Math.min(lanes - 1, Math.floor(x * lanes));
}
