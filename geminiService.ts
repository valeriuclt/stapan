
import { GoogleGenAI, Type } from "@google/genai";
import { UserAnswer, Scenario } from "./types";

export interface AIFeedbackResponse {
  roast: string;
  suggestions: {
    questionId: number;
    errorDetected?: string;
    options: string[];
  }[];
}

export const generateFeedback = async (scenario: Scenario, userAnswers: UserAnswer[]): Promise<AIFeedbackResponse> => {
  if (!process.env.API_KEY) {
    return {
      roast: "SISTEM OFFLINE: Fără cheie API nu pot genera feedback inteligent.",
      suggestions: []
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const chatSummary = userAnswers
      .map(ans => `ID:${ans.questionId} | Q: ${ans.questionText} | User: ${ans.answer}`)
      .join("\n");

    const promptString = `
      Ești personajul "${scenario.npcName}" din contextul "${scenario.context}". Ton: "${scenario.tone}".
      Analizează aceste răspunsuri de engleză oferite de un elev român:
      ${chatSummary}

      Sarcini CRITICE:
      1. Scrie un "Roast" sarcastic în limba Română despre nivelul lui (maxim 3 propoziții).
      2. Concentrează-te EXCLUSIV pe erorile de TIMP (Verb Tenses). Ignoră greșelile mici de ortografie (typos) sau punctuația.
      3. Dacă utilizatorul a folosit un timp verbal greșit (ex: Present Simple în loc de Past Simple), taxează-l dur în "errorDetected".
      4. Pentru FIECARE răspuns cu eroare de TIMP:
         - Specifică scurt eroarea temporală în "errorDetected" (ex: "Ai folosit Prezent în loc de Trecut").
         - Oferă exact 3 variante de răspuns corecte și naturale în Engleză.
      5. Dacă răspunsul are doar greșeli de typing dar timpul e corect, consideră-l perfect.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: promptString }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roast: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionId: { type: Type.INTEGER },
                  errorDetected: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["questionId", "options"]
              }
            }
          },
          required: ["roast", "suggestions"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as AIFeedbackResponse;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      roast: "Sistemul a crăpat încercând să proceseze engleza ta.",
      suggestions: []
    };
  }
};
