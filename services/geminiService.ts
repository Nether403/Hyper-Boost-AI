import { GoogleGenAI, Part, Chat } from "@google/genai";
import { MODEL_NAME } from "../constants";
import { AspectRatio, IntensityMode, StylePreset } from "../types";

// Helper to extract Base64 from a Part or throw error
const extractBase64FromResponse = (response: any): string => {
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) throw new Error("No candidates returned");
  
  const parts = candidates[0].content.parts;
  for (const part of parts) {
    if (part.inlineData && part.inlineData.data) {
      return part.inlineData.data;
    }
  }
  throw new Error("No image data found in response");
};

// Helper to create a GoogleGenAI instance with the latest key
const getAIClient = () => {
    // The key is injected into process.env.API_KEY after selection
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found. Please select a key.");
    return new GoogleGenAI({ apiKey });
};

// Helper for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Retry wrapper for API calls
async function retryOperation<T>(operation: () => Promise<T>, maxRetries: number = 3, baseDelay: number = 1000): Promise<T> {
    let lastError: any;
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await operation();
        } catch (error: any) {
            lastError = error;
            // Check for 429 or typical rate limit errors
            const errorCode = error.status || error.code || error?.error?.code || 0;
            const errorMessage = error.message || JSON.stringify(error);
            const isRateLimit = errorCode === 429 || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('429');
            
            if (isRateLimit) {
                const waitTime = baseDelay * Math.pow(2, i) + (Math.random() * 500);
                console.warn(`Attempt ${i + 1} failed with rate limit. Retrying in ${Math.round(waitTime)}ms...`);
                await delay(waitTime);
                continue;
            }
            throw error; 
        }
    }
    throw lastError;
}

// ---------------------------------------------------------
// New Features: Magic Prompt & Brainstorming
// ---------------------------------------------------------

export const enhancePrompt = async (currentPrompt: string): Promise<string> => {
  const ai = getAIClient();
  try {
    return await retryOperation(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash', 
          contents: `Rewrite the following image prompt to be detailed, vivid, and descriptive for an AI image generator. Keep it concise (under 40 words) but impactful. Return ONLY the prompt text, no markdown. Input: "${currentPrompt}"`,
        });
        return response.text?.trim() || currentPrompt;
    });
  } catch (error) {
    console.warn("Enhance prompt failed after retries, using original.");
    return currentPrompt;
  }
};

export const generateBoostSuggestions = async (sourceImageBase64: string, mimeType: string): Promise<string[]> => {
  const ai = getAIClient();
  const defaults = ["Make it sci-fi", "Make it cartoonish", "Make it abstract"];
  try {
    return await retryOperation(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: {
            parts: [
              { inlineData: { data: sourceImageBase64, mimeType: mimeType || 'image/png' } },
              { text: "Analyze this image and suggest 3 creative, distinct 'hyper boost' transformation ideas. Return ONLY 3 short phrases separated by the pipe character '|'. Example: Cyberpunk Neon|Melting Gold|Crystalline structure. Do not include any other text." }
            ]
          }
        });

        const text = response.text;
        if (!text) return defaults;
        const suggestions = text.replace(/```/g, '').trim().split('|').map(s => s.trim()).filter(s => s.length > 0);
        if (suggestions.length === 0) return defaults;
        return suggestions.slice(0, 3);
    });
  } catch (error) {
    console.warn("Brainstorm failed after retries, using defaults.");
    return defaults;
  }
};

export const createAssistantChat = (): Chat => {
    const ai = getAIClient();
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are the specialized AI Assistant for "Image C4", a progressive image enhancement tool.
            
            APP CONTEXT:
            - Image C4 takes a source image and boosts a specific concept (e.g., "more scary", "more cyberpunk") across 3 levels (Phase 1, 2, 3).
            - It uses Gemini 3 Pro for generation.
            - Features: "Hyper-Focus" (targeting specific areas), "Brainstorm" (generating ideas), "Morph GIF" (animation), "Neural Terminal" (logs).
            - Levels: Subtle (1.5x-5x), Standard (2x-10x), Absurd (10x-100x).
            - Styles: Cyberpunk, Ghibli, Realistic, Baroque, Synthwave, Sketch.
            
            YOUR ROLE:
            - Answer questions about how to use the app.
            - Help users brainstorm prompts if they are stuck.
            - Explain technical terms (latent vectors, diffusion, etc.) in a cool, sci-fi way.
            - Be concise, helpful, and friendly but with a slight sci-fi/tech personality.
            - Format your answers nicely.
            
            If asked about billing/keys, refer them to the Google AI Studio billing docs.
            `
        }
    });
};

// ---------------------------------------------------------
// Core Generation Logic
// ---------------------------------------------------------

export const generateStep = async (
  sourceImageBase64: string,
  userPrompt: string,
  stepIndex: 0 | 1 | 2,
  aspectRatio: AspectRatio,
  options: {
      style: StylePreset;
      negativePrompt: string;
      intensityMode: IntensityMode;
      mimeType?: string;
      focusPoint?: { x: number, y: number } | null;
  }
): Promise<string> => {
  const ai = getAIClient();
  const { style, negativePrompt, intensityMode, mimeType, focusPoint } = options;
  
  const intensityLabel = intensityMode.steps[stepIndex];
  const intensityDesc = intensityMode.descriptions[stepIndex];

  let fullUserPrompt = userPrompt;
  if (style.id !== 'none') {
      fullUserPrompt += `, ${style.promptSuffix}`;
  }

  let focusInstruction = "";
  if (focusPoint) {
    focusInstruction = `
    CRITICAL FOCUS INSTRUCTION: The user has explicitly targeted a specific area of the image to prioritize for enhancement.
    Focus Coordinates: Horizontal ${focusPoint.x}%, Vertical ${focusPoint.y}%.
    Action: Ensure that details, textures, and effects are most prominent and highly detailed in this specific region while maintaining global coherence.
    `;
  }

  let systemInstruction = "";
  
  if (stepIndex === 0) {
      systemInstruction = `
        Instruction: Generate a new image based on the provided source.
        Goal: Apply a specific level of enhancement to the concept: "${fullUserPrompt}".
        Target Intensity: ${intensityLabel} (${intensityDesc}).
        Constraint: Strictly maintain the subject's identity, appearance, and the original composition.
        ${focusInstruction}
        ${negativePrompt ? `Avoid: ${negativePrompt}` : ''}
      `;
  } else if (stepIndex === 1) {
      systemInstruction = `
        Instruction: Edit the provided image to significantly intensify the concept.
        Concept: "${fullUserPrompt}".
        Target Intensity: ${intensityLabel} (${intensityDesc}).
        Constraint: Build directly on the visual language of the input. The effect should be significantly stronger than the previous step.
        ${focusInstruction}
        ${negativePrompt ? `Avoid: ${negativePrompt}` : ''}
      `;
  } else {
      systemInstruction = `
        Instruction: Edit the provided image to MAXIMIZE the concept to this target level.
        Concept: "${fullUserPrompt}".
        Target Intensity: ${intensityLabel} (${intensityDesc}).
        Constraint: Use extreme visual planning. Exaggerate details to match the requested intensity level.
        ${focusInstruction}
        ${negativePrompt ? `Avoid: ${negativePrompt}` : ''}
      `;
  }

  const parts: Part[] = [
    {
      inlineData: {
        data: sourceImageBase64,
        mimeType: mimeType || 'image/png',
      },
    },
    {
      text: systemInstruction,
    },
  ];

  return retryOperation(async () => {
      const response = await ai.models.generateContent({
        model: MODEL_NAME, 
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: "1K", 
          },
        },
      });

      return extractBase64FromResponse(response);
  }, 3, 3000); 
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

// ---------------------------------------------------------
// GIF Generation (using gif.js via CDN in index.html)
// ---------------------------------------------------------

export const generateMorphGif = async (images: string[], delayMs: number = 500): Promise<Blob | null> => {
    if ((window as any).GIF === undefined) {
        console.error("GIF.js library not loaded");
        return null;
    }

    return new Promise((resolve, reject) => {
        // Create a blob URL for the worker to avoid cross-origin issues with the default CDN worker
        const workerBlob = new Blob([`importScripts('https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js');`], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(workerBlob);

        const gif = new (window as any).GIF({
            workers: 2,
            quality: 10,
            workerScript: workerUrl,
            width: 500, // Normalize width for consistency
            height: 500 // Will be adjusted dynamically if possible, but fixed for simplicity
        });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject("Could not create canvas");
            return;
        }

        const loadedImages: HTMLImageElement[] = [];
        let loadedCount = 0;

        // Load all images first
        images.forEach((base64, index) => {
            const img = new Image();
            img.onload = () => {
                loadedImages[index] = img;
                loadedCount++;
                if (loadedCount === images.length) {
                    startEncoding();
                }
            };
            img.src = base64.startsWith('data:') ? base64 : `data:image/png;base64,${base64}`;
        });

        function startEncoding() {
            // Set canvas size to first image size
            const width = loadedImages[0].width;
            const height = loadedImages[0].height;
            canvas.width = width;
            canvas.height = height;

            // gif.js doesn't support resizing on the fly easily, so we must assume standard size or redraw
            // We will draw strictly at canvas size
            
            const gifEncoder = new (window as any).GIF({
                workers: 2,
                quality: 10,
                workerScript: workerUrl,
                width: width,
                height: height
            });

            // Add frames with cross-fade simulation (optional) or just straight cuts
            // For "Morph" feel, we can add a few interpolated frames, but for speed/stability in browser
            // we will stick to the keyframes first, maybe 1 intermediate frame.
            
            loadedImages.forEach((img, i) => {
                ctx!.drawImage(img, 0, 0, width, height);
                gifEncoder.addFrame(ctx, { copy: true, delay: delayMs });
                
                // Simple crossfade to next image if not last
                if (i < loadedImages.length - 1) {
                    const nextImg = loadedImages[i+1];
                    // Add 1 intermediate frame at 50% opacity
                    ctx!.globalAlpha = 0.5;
                    ctx!.drawImage(nextImg, 0, 0, width, height);
                    gifEncoder.addFrame(ctx, { copy: true, delay: 100 }); // Fast transition frame
                    ctx!.globalAlpha = 1.0;
                }
            });

            gifEncoder.on('finished', (blob: Blob) => {
                resolve(blob);
                URL.revokeObjectURL(workerUrl); // Clean up
            });

            gifEncoder.render();
        }
    });
};