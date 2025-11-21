export enum AspectRatio {
  SQUARE = "1:1",
  PORTRAIT_3_4 = "3:4",
  LANDSCAPE_4_3 = "4:3",
  PORTRAIT_9_16 = "9:16",
  LANDSCAPE_16_9 = "16:9"
}

export enum GenerationStep {
  IDLE = "IDLE",
  STEP_1 = "STEP_1",
  STEP_2 = "STEP_2",
  STEP_3 = "STEP_3",
  COMPLETED = "COMPLETED",
  ERROR = "ERROR"
}

export interface GeneratedImage {
  level: string; // Display label: 2X, 50X etc
  stepIndex: number; // 0, 1, 2
  data: string; // Base64 string
  description: string;
}

export interface StylePreset {
  id: string;
  label: string;
  promptSuffix: string;
}

export interface IntensityMode {
  id: string;
  label: string;
  steps: [string, string, string]; // e.g. ["2X", "5X", "10X"]
  descriptions: [string, string, string]; // Brief description for system prompt context
}