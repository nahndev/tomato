export type TimeToken = {
  start: number;
  end: number;
};

export type ParsedTimeText = {
  text: string;
  date: Date | null;
  tokens: TimeToken[];
};
