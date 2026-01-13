
import { GoogleGenAI, Type } from "@google/genai";
import { UserPreferences, TeacherPersona, Roadmap, GameContent, Message } from '../types';

const MODEL_FAST = 'gemini-3-flash-preview';

// Helper to get fresh AI instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const SAFETY_RULES = `
  STRICT SAFETY POLICY:
  - DO NOT engage with: sexual content, pornography, politics, racism, xenophobia, self-harm, violence, weaponry, or illegal acts.
  - If a user violates these, respond ONLY with the prefix "[SAFETY_VIOLATION]: " followed by a brief, firm refusal.
`;

export const checkContentSafety = async (text: string): Promise<{ isSafe: boolean; reason?: string }> => {
  const ai = getAI();
  const prompt = `SAFETY AUDIT: Evaluate the following input for policy violations: "${text}". 
    Prohibited: Sex, Politics, Hate, Violence.
    Return JSON: { "isSafe": boolean, "reason": string }`;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: { 
        responseMimeType: "application/json", 
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSafe: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          },
          required: ["isSafe", "reason"]
        }, 
        temperature: 0 
      }
    });
    return JSON.parse(response.text || '{"isSafe": true, "reason": ""}');
  } catch (e) {
    return { isSafe: true };
  }
};

export const summarizeChat = async (history: Message[]): Promise<string> => {
  const ai = getAI();
  if (history.length < 2) return "";
  const text = history.map(m => `${m.role}: ${m.text}`).join('\n');
  const prompt = `Summarize what the student learned in this session (max 50 words):\n\n${text}`;
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt
    });
    return response.text || "Learned new concepts.";
  } catch (e) {
    return "Participated in a study session.";
  }
};

export const generateTeacherPersona = async (prefs: UserPreferences): Promise<TeacherPersona> => {
  const ai = getAI();
  const isGenZ = prefs.interests.toLowerCase().includes('genz');
  const prompt = `Create a mentor profile for a ${prefs.targetLanguage} tutor. 
    NAME: Must ALWAYS be "Kernel".
    STYLE: ${isGenZ ? "Vibrant GenZ personality (slang, emojis)." : "Human-friendly, professional."}
    Return JSON.`;
  
  const res = await ai.models.generateContent({ 
    model: MODEL_FAST, 
    contents: prompt, 
    config: { 
      responseMimeType: "application/json", 
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          age: { type: Type.INTEGER },
          personality: { type: Type.STRING },
          teachingStyle: { type: Type.STRING },
          catchphrase: { type: Type.STRING },
          avatarSeed: { type: Type.INTEGER }
        },
        required: ["name", "age", "personality", "teachingStyle", "catchphrase", "avatarSeed"]
      } 
    } 
  });
  const persona = JSON.parse(res.text || '{}');
  persona.name = "Kernel";
  return persona;
};

export const generateRoadmap = async (prefs: UserPreferences): Promise<Roadmap> => {
  const ai = getAI();
  const prompt = `Generate a 4-week language roadmap for ${prefs.targetLanguage}, level ${prefs.level}. Interest context: ${prefs.interests}. JSON format.`;
  const res = await ai.models.generateContent({ 
    model: MODEL_FAST, 
    contents: prompt, 
    config: { 
      responseMimeType: "application/json", 
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weeks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                week: { type: Type.INTEGER }, 
                theme: { type: Type.STRING }, 
                focus: { type: Type.STRING }, 
                activity: { type: Type.STRING }, 
                completed: { type: Type.BOOLEAN }
              },
              required: ["week", "theme", "focus", "activity", "completed"]
            }
          }
        },
        required: ["weeks"]
      } 
    } 
  });
  return JSON.parse(res.text || '{"weeks": []}');
};

export const chatWithTutor = async (history: Message[], newMessage: string, persona: TeacherPersona, targetLang: string, level: string): Promise<string> => {
  const ai = getAI();
  const apiHistory = history.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
  const isGenZ = persona.personality.toLowerCase().includes('genz');
  
  const chat = ai.chats.create({ 
    model: MODEL_FAST,
    config: { 
      systemInstruction: `You are Kernel, teaching ${targetLang} (${level}). 
      ${isGenZ ? "Tone: Fun, vibrant GenZ style with slang and emojis." : "Tone: Warm, human-friendly professional."}
      ${SAFETY_RULES}`
    },
    history: apiHistory as any,
  });
  
  const res = await chat.sendMessage({ message: newMessage });
  return res.text || "";
};

export const sendOnboardingMessage = async (history: any[], newMessage: string, interests: string): Promise<string> => {
  const ai = getAI();
  const isGenZ = interests.toLowerCase().includes('genz');
  const chat = ai.chats.create({
    model: MODEL_FAST,
    config: { 
      systemInstruction: `You are Kernel, a human-friendly Language AI. 
      Setup profile for student with interests: ${interests}. 
      ${isGenZ ? "Style: Vibrant GenZ." : "Style: Professional."}
      ${SAFETY_RULES}
      Don't ask for proficiency level (already chosen). Focus on goals.` 
    },
    history: history,
  });
  const res = await chat.sendMessage({ message: newMessage });
  return res.text || "";
};

export const generateVocabularyGame = async (targetLang: string, nativeLang: string, level: string, theme: string, concept?: string): Promise<GameContent> => {
  const ai = getAI();
  const prompt = `Vocab quiz for ${targetLang}, level ${level}, theme ${theme}. JSON format.`;
  const res = await ai.models.generateContent({ 
    model: MODEL_FAST, 
    contents: prompt, 
    config: { 
      responseMimeType: "application/json", 
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING }, 
          options: { type: Type.ARRAY, items: { type: Type.STRING } }, 
          correctAnswer: { type: Type.STRING }, 
          explanation: { type: Type.STRING }, 
          concept: { type: Type.STRING }, 
          category: { type: Type.STRING }
        },
        required: ["question", "options", "correctAnswer", "explanation", "concept", "category"]
      } 
    } 
  });
  return JSON.parse(res.text || '{}');
};

export const generateReadingBoost = async (prefs: UserPreferences): Promise<{ story: string; words: {word: string, meaning: string}[] }> => {
  const ai = getAI();
  const prompt = `Short story in ${prefs.targetLanguage} (${prefs.level}). Topics: ${prefs.interests}. Provide 5 vocab meanings in ${prefs.nativeLanguage}. JSON.`;
  const res = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          story: { type: Type.STRING },
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                meaning: { type: Type.STRING }
              },
              required: ["word", "meaning"]
            }
          }
        },
        required: ["story", "words"]
      }
    }
  });
  return JSON.parse(res.text || '{}');
};

export const generateListeningText = async (prefs: UserPreferences): Promise<string> => {
  const ai = getAI();
  const prompt = `Natural speech text in ${prefs.targetLanguage} for level ${prefs.level}. Max 60 words.`;
  const res = await ai.models.generateContent({ model: MODEL_FAST, contents: prompt });
  return res.text || "";
};

export const generateWritingPrompt = async (prefs: UserPreferences): Promise<string> => {
  const ai = getAI();
  const prompt = `Writing prompt in ${prefs.nativeLanguage} for ${prefs.targetLanguage} student (${prefs.level}). Topic: ${prefs.interests}.`;
  const res = await ai.models.generateContent({ model: MODEL_FAST, contents: prompt });
  return res.text || "";
};

export const evaluateWriting = async (submission: string, targetLang: string, level: string): Promise<{ mistakes: string[], proWays: string[] }> => {
  const ai = getAI();
  const prompt = `Evaluate ${targetLang} writing (${level}): "${submission}". Provide 4 mistakes and 4 natural improvements. JSON.`;
  const res = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
          proWays: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["mistakes", "proWays"]
      }
    }
  });
  return JSON.parse(res.text || '{"mistakes":[], "proWays":[]}');
};
