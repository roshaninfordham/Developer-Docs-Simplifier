import React from 'react';
import type { AnalysisResult, ViewType, ChatMessage } from '../types';
import AnalysisView from './AnalysisView';
import ChatView from './ChatView';
import { SparklesIcon } from './icons/SparklesIcon';


interface OutputAreaProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  view: ViewType;
  setView: (view: ViewType) => void;
  chatMessages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isChatStreaming: boolean;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            active
                ? 'bg-indigo-600 text-white'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-gray-200'
        }`}
    >
        {children}
    </button>
);


const OutputArea: React.FC<OutputAreaProps> = ({ result, isLoading, error, view, setView, chatMessages, onSendMessage, isChatStreaming }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
          <SparklesIcon className="w-12 h-12 text-indigo-500 dark:text-indigo-400 animate-pulse mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Simplifying your docs...</h3>
          <p className="mt-2">The AI is analyzing the context and documentation. This might take a moment.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full text-center">
            <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-500 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
                <h3 className="font-bold">An Error Occurred</h3>
                <p>{error}</p>
            </div>
        </div>
      );
    }
    
    if (!result) {
        return (
             <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 dark:text-gray-500">
                <div className="w-24 h-24 border-4 border-dashed border-gray-300 dark:border-gray-700 rounded-full flex items-center justify-center mb-4">
                  <SparklesIcon className="w-10 h-10 text-gray-400 dark:text-gray-600"/>
                </div>
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300">Ready to Simplify</h3>
                <p className="mt-2 max-w-md">Provide your app's context and some developer docs, then click "Simplify Docs" to generate your plain-English guide.</p>
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col">
            <div className="flex-shrink-0 mb-6">
                <div className="inline-flex bg-gray-100 dark:bg-gray-900/70 p-1 rounded-lg border border-gray-200 dark:border-gray-700 space-x-1">
                    <TabButton active={view === 'analysis'} onClick={() => setView('analysis')}>Analysis</TabButton>
                    <TabButton active={view === 'chat'} onClick={() => setView('chat')}>Chat</TabButton>
                </div>
            </div>
            <div className="flex-grow overflow-y-auto pr-2 -mr-4">
               {view === 'analysis' ? <AnalysisView result={result} /> : <ChatView messages={chatMessages} onSendMessage={onSendMessage} isStreaming={isChatStreaming} />}
            </div>
        </div>
    );
  };

  return <div className="p-6 h-full overflow-hidden">{renderContent()}</div>;
};

export default OutputArea;