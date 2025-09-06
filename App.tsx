import React, { useState, useCallback } from 'react';
import { simplifyDocs, createChat } from './services/geminiService';
import type { AnalysisResult, DocInput, ViewType, ChatMessage, AppChat, ProcessedDoc, AppContextInput } from './types';
import InputArea from './components/InputArea';
import OutputArea from './components/OutputArea';
import ThemeToggle from './components/ThemeToggle';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });


const App: React.FC = () => {
  const [appContext, setAppContext] = useState<AppContextInput>({ type: 'text', content: '' });
  const [devDocs, setDevDocs] = useState<DocInput[]>([{ id: Date.now(), type: 'text', content: '' }]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('analysis');

  const [chat, setChat] = useState<AppChat | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState<boolean>(false);


  const handleSimplify = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setChat(null);
    setChatMessages([]);
    setCurrentView('analysis');

    let processingError: string | null = null;
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    // Process App Context
    const processedAppContext = { ...appContext };
    if (appContext.type === 'file' && appContext.file) {
        if (appContext.file.size > MAX_FILE_SIZE) {
            processingError = `App context file "${appContext.file.name}" is too large (max 10MB).`;
        } else {
            try {
                processedAppContext.content = await fileToBase64(appContext.file); // content becomes base64
            } catch (e) {
                processingError = `Could not read app context file "${appContext.file.name}".`;
            }
        }
    }
    
    // Process Dev Docs
    const processedDocsPromises = devDocs.map(async (doc): Promise<ProcessedDoc | null> => {
      if (processingError) return null;
      if (doc.type === 'file' && doc.file) {
        if (doc.file.size > MAX_FILE_SIZE) { 
          processingError = `File "${doc.file.name}" is too large (max 10MB).`;
          return null;
        }
        try {
          const data = await fileToBase64(doc.file);
          return { type: 'file', mimeType: doc.file.type, data };
        } catch (e) {
          processingError = `Could not read file "${doc.file.name}".`;
          return null;
        }
      }
      if ((doc.type === 'text' || doc.type === 'url') && doc.content.trim()) {
        return { type: doc.type, content: doc.content };
      }
      return null;
    });

    if (processingError) {
        setError(processingError);
        setIsLoading(false);
        return;
    }

    const processedDocs = (await Promise.all(processedDocsPromises)).filter((d): d is ProcessedDoc => d !== null);
    
    const isAppContextEmpty = appContext.type === 'text' ? !appContext.content.trim() : !appContext.file;
    if (isAppContextEmpty || processedDocs.length === 0) {
      setError("Please provide both your app context and at least one document source.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await simplifyDocs(processedAppContext, processedDocs);
      setAnalysisResult(result);
      
      const appContextForChat = appContext.type === 'text' ? appContext.content : `[App context provided via file: ${appContext.file?.name}]`;
      const textForChat = devDocs
        .filter(d => (d.type === 'text' || d.type === 'url') && d.content.trim())
        .map(d => `Type: ${d.type.toUpperCase()}\nContent: ${d.content}`)
        
      const { chat: newChat, initialMessages } = createChat(appContextForChat, textForChat);
      setChat(newChat);
      setChatMessages(initialMessages);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [appContext, devDocs]);
  
  const handleSendMessage = useCallback(async (message: string) => {
    if (!chat) return;

    // Add user message to state immediately
    setChatMessages(prev => [...prev, { role: 'user', text: message }]);
    setIsChatStreaming(true);

    try {
      const stream = await chat.sendMessageStream({ message });

      // Add a placeholder for the model's response
      setChatMessages(prev => [...prev, { role: 'model', text: '' }]);

      // Stream in the response
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        setChatMessages(prev => {
          const newMessages = [...prev];
          const lastMessageIndex = newMessages.length - 1;
          // Append chunk to the last message (which is the model's response)
          newMessages[lastMessageIndex].text += chunkText;
          return newMessages;
        });
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Failed to get a response.';
      // Replace placeholder with error message or add a new error message
      setChatMessages(prev => {
         const lastMessage = prev[prev.length - 1];
         if (lastMessage && lastMessage.role === 'model' && lastMessage.text === '') {
             // If the last message is an empty placeholder, replace it.
             const updatedMessages = [...prev.slice(0, -1)];
             updatedMessages.push({ role: 'model', text: `Sorry, an error occurred: ${errorMsg}`});
             return updatedMessages;
         }
         // Otherwise, just append the error.
         return [...prev, { role: 'model', text: `Sorry, an error occurred: ${errorMsg}` }];
      });
    } finally {
      setIsChatStreaming(false);
    }
  }, [chat]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <header className="py-4 px-8 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Developer Docs Simplifier</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Your AI assistant for decoding technical jargon.</p>
        </div>
        <ThemeToggle />
      </header>
      <main className="grid grid-cols-1 md:grid-cols-2 h-[calc(100vh-89px)]">
        <div className="h-full overflow-hidden border-r border-gray-200 dark:border-gray-800">
          <InputArea
            appContext={appContext}
            setAppContext={setAppContext}
            devDocs={devDocs}
            setDevDocs={setDevDocs}
            onSimplify={handleSimplify}
            isLoading={isLoading}
          />
        </div>
        <div className="h-full overflow-hidden">
          <OutputArea 
            result={analysisResult}
            isLoading={isLoading}
            error={error}
            view={currentView}
            setView={setCurrentView}
            chatMessages={chatMessages}
            onSendMessage={handleSendMessage}
            isChatStreaming={isChatStreaming}
          />
        </div>
      </main>
    </div>
  );
};

export default App;