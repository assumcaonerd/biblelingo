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
