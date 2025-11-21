import { AspectRatio, StylePreset, IntensityMode } from './types';

export const ASPECT_RATIO_OPTIONS = [
  { value: AspectRatio.SQUARE, label: "Square (1:1)" },
  { value: AspectRatio.PORTRAIT_3_4, label: "Portrait (3:4)" },
  { value: AspectRatio.LANDSCAPE_4_3, label: "Landscape (4:3)" },
  { value: AspectRatio.PORTRAIT_9_16, label: "Story (9:16)" },
  { value: AspectRatio.LANDSCAPE_16_9, label: "Cinema (16:9)" },
];

export const MODEL_NAME = 'gemini-3-pro-image-preview'; // Nano Banana Pro

export const STYLE_PRESETS: StylePreset[] = [
  { id: 'none', label: 'No Style', promptSuffix: '' },
  { id: 'cyberpunk', label: 'Cyberpunk', promptSuffix: 'in a futuristic cyberpunk style, neon lights, high tech, gritty atmosphere' },
  { id: 'ghibli', label: 'Anime Studio', promptSuffix: 'in the style of Studio Ghibli, lush hand-painted backgrounds, expressive characters, vibrant colors' },
  { id: 'realistic', label: 'Hyper-Realistic', promptSuffix: '8k resolution, photorealistic, highly detailed, cinematic lighting, ray tracing' },
  { id: 'baroque', label: 'Baroque Oil', promptSuffix: 'oil painting style, dramatic lighting, chiaroscuro, ornate details, classical art' },
  { id: 'synthwave', label: 'Synthwave', promptSuffix: 'retro 80s aesthetic, purple and pink grid, sunset, digital art, vaporwave' },
  { id: 'sketch', label: 'Ink Sketch', promptSuffix: 'detailed ink sketch, cross-hatching, rough lines, artistic, monochrome with accent colors' },
];

export const INTENSITY_MODES: IntensityMode[] = [
  { 
    id: 'subtle', 
    label: 'Subtle (Fine Tune)', 
    steps: ['1.5X', '3X', '5X'],
    descriptions: ['Slight enhancement', 'Noticeable improvement', 'Polished final look']
  },
  { 
    id: 'standard', 
    label: 'Standard (Boost)', 
    steps: ['2X', '5X', '10X'],
    descriptions: ['Initial Boost', 'Mid-Level Boost', 'Hyper Boost']
  },
  { 
    id: 'extreme', 
    label: 'Absurd (Go Wild)', 
    steps: ['10X', '50X', '100X'],
    descriptions: ['Extreme Start', 'Concept Meltdown', 'Cosmic Absurdity']
  },
];