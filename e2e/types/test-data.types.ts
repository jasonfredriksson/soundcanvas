export interface DrawOffsets {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface TestData {
  app: {
    title: string;
    helpHeading: string;
    defaultTimbreLabel: string;
    alternateTimbre: string;
    alternateTimbreLabel: string;
    defaultScale: string;
    alternateScale: string;
    defaultBrush: string;
    alternateBrush: string;
    defaultLoop: string;
    updatedLoop: string;
  };
  drawing: DrawOffsets;
  scales: string[];
}
