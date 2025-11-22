import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ModelingResponse } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const modelingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topologyNotes: {
      type: Type.STRING,
      description: "Analysis of the character's shape, primitive composition, and topology suggestions.",
    },
    stepByStepGuide: {
      type: Type.STRING,
      description: "A readable guide for a 3D artist on how to model this manually in 3ds Max.",
    },
    maxScriptCode: {
      type: Type.STRING,
      description: "Valid MaxScript (.ms) code to generate the blockout mesh, compatible with 3ds Max 9+.",
    },
  },
  required: ["topologyNotes", "stepByStepGuide", "maxScriptCode"],
};

export const generateModelingData = async (
  frontImage: File | null, 
  sideImage: File | null
): Promise<ModelingResponse> => {
  
  const parts = [];
  
  if (frontImage) {
    parts.push(await fileToGenerativePart(frontImage));
    parts.push({ text: "This is the FRONT view reference." });
  }
  
  if (sideImage) {
    parts.push(await fileToGenerativePart(sideImage));
    parts.push({ text: "This is the SIDE view reference." });
  }

  const prompt = `
    You are an expert 3D Technical Artist specializing in Autodesk 3ds Max and MaxScript.
    
    Analyze the provided reference images of the character (e.g., a penguin or stylized creature).
    
    Your task is to:
    1. Analyze the geometry. Is it organic? Hard surface? What primitives make up the base?
    2. Create a "Blockout" script in MaxScript.
       CRITICAL: The script MUST be strictly compatible with 3ds Max versions 9 (2007) through 2024.
       - Use pure MaxScript (no Python).
       - Use ONLY standard primitives: Sphere, Box, Cylinder, Cone, Torus, Tube.
       - Use standard Extended Primitives: Capsule, ChamferBox (these are available in Max 9).
       - Do NOT use modern modifiers or features (e.g., OpenSubdiv, Retopology, OSL) that cause errors in older versions.
       - Structure:
         - Wrap operations in 'undo "AI Blockout" on ( ... )' for safety.
         - Create shapes for Head, Body, Beak, Eyes, Wings/Arms, Feet, Tail matching the image proportions.
         - Apply basic wirecolors to match the character's color scheme (e.g., black/white for body, orange for beak).
         - Align objects roughly to World [0,0,0].
         - At the end, select all created objects.
         - Group them as "AI_Mesh_Group".
    3. Provide a textual step-by-step guide for a human modeler to refine the blockout into the final smooth character.
    
    Return the result as a structured JSON object.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        role: "user",
        parts: [
          ...parts,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: modelingSchema,
        systemInstruction: "You are a 3ds Max expert. Always generate valid MaxScript code that runs without syntax errors in 3ds Max 9 and later. Avoid Python interop."
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ModelingResponse;
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};