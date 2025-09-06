import type { Chat } from "@google/genai";

export interface GlossaryItem {
  term: string;
  definition: string;
}

export interface AnalysisResult {
  summary: string;
  actionPlan: string[];
  glossary: GlossaryItem[];
  flowchart?: string;
}

export type DocInputType = 'text' | 'file' | 'url';

export interface DocInput {
  id: number;
  type: DocInputType;
  content: string; // for text and url
  file?: File; // for file
}

export interface AppContextInput {
    type: 'text' | 'file';
    content: string;
    file?: File;
}

export type ViewType = 'analysis' | 'chat';

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export type AppChat = Chat;


// For passing processed data to Gemini service
export type ProcessedDoc = {
    type: 'text';
    content: string;
} | {
    type: 'url';
    content: string;
} | {
    type: 'file';
    mimeType: string;
    data: string; // base64
};