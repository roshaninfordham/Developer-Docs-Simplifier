import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { AnalysisResult, ChatMessage, ProcessedDoc, AppContextInput } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function simplifyDocs(appContext: AppContextInput, devDocs: ProcessedDoc[]): Promise<AnalysisResult> {
  const finalParts: any[] = [];
  let promptText = `You are an expert at simplifying complex technical documentation for non-technical founders. Your task is to analyze the provided application context and various developer documents to create a clear, actionable guide.`;

  // Handle App Context
  if (appContext.type === 'file' && appContext.file) {
      promptText += `\n\n**CONTEXT OF THE USER'S APPLICATION IS PROVIDED IN THE ATTACHED FILE: ${appContext.file.name}.**`;
      // This will be processed into a file part later
  } else {
      promptText += `\n\n**CONTEXT OF THE USER'S APPLICATION:**\n--- START APP CONTEXT ---\n${appContext.content}\n--- END APP CONTEXT ---`;
  }

  // Handle Dev Docs
  const textBasedDocs = devDocs.filter(d => d.type === 'text' || d.type === 'url');
  if (textBasedDocs.length > 0) {
      promptText += `\n\n**DEVELOPER DOCUMENTATION TO ANALYZE (TEXT & URLS):**`;
      textBasedDocs.forEach((doc, index) => {
          if (doc.type === 'text') {
              promptText += `\n--- START DEV DOC ${index + 1} (TEXT) ---\n${doc.content}\n--- END DEV DOC ---`;
          } else if (doc.type === 'url') {
              promptText += `\n--- START DEV DOC ${index + 1} (YOUTUBE URL) ---\n${doc.content}\n--- END DEV DOC ---`;
          }
      });
  }
  
  const fileBasedDocs = devDocs.filter((d): d is Extract<ProcessedDoc, { type: 'file' }> => d.type === 'file');
  if (fileBasedDocs.length > 0) {
      promptText += `\n\n**ADDITIONAL DEVELOPER DOCUMENTATION IS PROVIDED AS ATTACHED FILES.** Please analyze them as well.`;
  }

  promptText += `
\n\n**YOUR TASK:**
Based on all the provided context, text, URLs, and file attachments, generate a JSON object. The JSON object must not be in a markdown block.
The JSON object must have the following structure:
1.  "summary": A high-level, plain-English summary of what the tool(s) in the developer docs do.
2.  "actionPlan": An array of strings, where each string is a step in an action plan, tailored to the user's application context. Explain what needs to be done to integrate the tool. Focus on the 'what' and 'why', not just the 'how' in code.
3.  "glossary": An array of objects, where each object has a "term" (string) and a "definition" (string) for key technical terms found in the documentation, with simple, easy-to-understand definitions.
4.  "flowchart": A string containing a Mermaid.js syntax 'graph TD' diagram that visually represents the action plan. For any node text that contains special characters (like parentheses, commas, etc.), you MUST enclose the text in double quotes. For example: 'graph TD; A["Step 1: Understand API (Initial Setup)"] --> B["Step 2: Get API Key"]; B --> C{"Step 3: Integrate SDK"};'. Ensure the flowchart is logical and easy to follow.

The output must be only a valid JSON object matching the provided schema. Do not include any text or markdown formatting outside of the JSON object itself.
`;

  finalParts.push({ text: promptText });

  // Add App Context File Part if it exists
  if (appContext.type === 'file' && appContext.file) {
      // Assuming appContext.content is the base64 string here, processed in App.tsx
       finalParts.push({
          inlineData: {
              mimeType: appContext.file.type,
              data: appContext.content
          }
      });
  }

  // Add Dev Doc File Parts
  fileBasedDocs.forEach(doc => {
      finalParts.push({
          inlineData: {
              mimeType: doc.mimeType,
              data: doc.data
          }
      });
  });


  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: finalParts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "High-level summary of the tool." },
            actionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Step-by-step action plan tailored to the user's tech stack."
            },
            glossary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING }
                },
                required: ["term", "definition"]
              },
              description: "Glossary of technical terms."
            },
            flowchart: {
                type: Type.STRING,
                description: "A Mermaid.js syntax graph TD diagram representing the action plan."
            }
          },
          required: ["summary", "actionPlan", "glossary", "flowchart"]
        },
      },
    });
    
    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as AnalysisResult;

  } catch (error) {
    console.error("Error simplifying docs:", error);
    throw new Error("Failed to get a valid response from the AI. The model may have generated an invalid format. Please check your inputs and try again.");
  }
}

export function createChat(appContext: string, devDocsContents: string[]): { chat: Chat, initialMessages: ChatMessage[] } {
    const devDocsString = devDocsContents.filter(doc => doc.trim() !== '').map((doc, index) => `
--- START DEV DOC ${index + 1} ---
${doc}
--- END DEV DOC ${index + 1} ---
`).join('\n\n');

    const history = [
      {
        role: "user",
        parts: [{ text: `I am providing you with the context of my application and some developer documentation. Act as an expert who can answer my questions about them. Note: file-based documents were analyzed previously but are not included in this chat context. Here is the context and documentation:

**CONTEXT OF MY APPLICATION:**
--- START APP CONTEXT ---
${appContext}
--- END APP CONTEXT ---

**DEVELOPER DOCUMENTATION (TEXT & URLS):**
${devDocsString}
        `}],
      },
      {
        role: "model",
        parts: [{ text: "Understood. I have reviewed the application context and the text/URL-based developer documentation. I am ready to answer your questions. What would you like to know?" }],
      },
    ];

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history
    });

    const initialMessages: ChatMessage[] = history.slice(1).map(msg => ({
        role: msg.role as 'user' | 'model',
        text: msg.parts[0].text || '',
    }));

    return { chat, initialMessages };
};