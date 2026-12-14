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
