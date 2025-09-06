import React from 'react';
import type { DocInput, DocInputType, AppContextInput } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { TextIcon } from './icons/TextIcon';
import { FileIcon } from './icons/FileIcon';
import { LinkIcon } from './icons/LinkIcon';

interface InputAreaProps {
  appContext: AppContextInput;
  setAppContext: (value: AppContextInput) => void;
  devDocs: DocInput[];
  setDevDocs: (docs: DocInput[]) => void;
  onSimplify: () => void;
  isLoading: boolean;
}

const TypeButton: React.FC<{
  label: string;
  type: string;
  activeType: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, activeType, type, onClick, children }) => (
    <button
        onClick={onClick}
        className={`flex items-center px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
            activeType === type
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500'
        }`}
        aria-label={`Switch to ${label} input`}
    >
        {children}
        <span className="ml-2">{label}</span>
    </button>
);

const InputArea: React.FC<InputAreaProps> = ({
  appContext,
  setAppContext,
  devDocs,
  setDevDocs,
  onSimplify,
  isLoading,
}) => {
  const addDocInput = () => {
    setDevDocs([...devDocs, { id: Date.now(), type: 'text', content: '' }]);
  };

  const removeDocInput = (id: number) => {
    setDevDocs(devDocs.filter((doc) => doc.id !== id));
  };

  const updateDoc = (id: number, updatedFields: Partial<DocInput>) => {
    setDevDocs(devDocs.map((doc) => (doc.id === id ? { ...doc, ...updatedFields } : doc)));
  };

  const handleDocFileChange = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      updateDoc(id, { file, content: file.name });
    }
  };
  
  const handleAppContextFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setAppContext({ ...appContext, file, content: file.name });
      }
  };

  return (
    <div className="flex flex-col h-full p-6 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 space-y-6 overflow-y-auto">
      <div>
        <label htmlFor="appContext" className="block text-sm font-medium text-indigo-600 dark:text-indigo-300 mb-2">
          1. Your App's Context
        </label>
        <div className="bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg p-4 space-y-3">
             <div className="p-1 bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex items-center space-x-1">
                 <TypeButton label="Text" type="text" activeType={appContext.type} onClick={() => setAppContext({ type: 'text', content: '', file: undefined })}>
                   <TextIcon className="w-4 h-4" />
                 </TypeButton>
                 <TypeButton label="File" type="file" activeType={appContext.type} onClick={() => setAppContext({ type: 'file', content: '', file: undefined })}>
                   <FileIcon className="w-4 h-4" />
                 </TypeButton>
             </div>
             {appContext.type === 'text' ? (
                 <textarea
                    id="appContext"
                    rows={6}
                    className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md p-3 text-gray-800 dark:text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    placeholder="Describe your tech stack, current integrations, architecture, and goals..."
                    value={appContext.content}
                    onChange={(e) => setAppContext({...appContext, content: e.target.value})}
                  />
             ) : (
                <div className="w-full h-36 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center text-center">
                    <input
                        type="file"
                        id="context-file-upload"
                        className="sr-only"
                        onChange={handleAppContextFileChange}
                        accept=".pdf,.txt,.md"
                    />
                    <label htmlFor="context-file-upload" className="cursor-pointer text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-300">
                        {appContext.file ? (
                             <p className="font-medium text-indigo-600 dark:text-indigo-300">{appContext.file.name}</p>
                        ) : (
                            <>
                                <FileIcon className="w-8 h-8 mx-auto mb-2"/>
                                <p className="font-medium">Click to upload a context file</p>
                                <p className="text-xs">PDF, TXT, or MD (Max 10MB)</p>
                            </>
                        )}
                    </label>
                </div>
             )}
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-indigo-600 dark:text-indigo-300">
          2. Developer Docs, Videos, etc.
        </label>
        {devDocs.map((doc, index) => (
          <div key={doc.id} className="bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-600 rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
               <div className="p-1 bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex items-center space-x-1">
                 <TypeButton label="Text" type="text" activeType={doc.type} onClick={() => updateDoc(doc.id, { type: 'text', file: undefined, content: '' })}>
                   <TextIcon className="w-4 h-4" />
                 </TypeButton>
                 <TypeButton label="File" type="file" activeType={doc.type} onClick={() => updateDoc(doc.id, { type: 'file', file: undefined, content: '' })}>
                   <FileIcon className="w-4 h-4" />
                 </TypeButton>
                 <TypeButton label="URL" type="url" activeType={doc.type} onClick={() => updateDoc(doc.id, { type: 'url', file: undefined, content: '' })}>
                   <LinkIcon className="w-4 h-4" />
                 </TypeButton>
               </div>
              {devDocs.length > 1 && (
                <button
                  onClick={() => removeDocInput(doc.id)}
                  className="p-1 text-gray-500 hover:text-red-500 dark:hover:text-red-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                  aria-label="Remove document"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              )}
            </div>

            {doc.type === 'text' && (
              <textarea
                rows={8}
                className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md p-3 text-gray-800 dark:text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder={`Paste content from Doc #${index + 1} here...`}
                value={doc.content}
                onChange={(e) => updateDoc(doc.id, { content: e.target.value })}
              />
            )}
            {doc.type === 'url' && (
                 <input
                    type="url"
                    className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md p-3 text-gray-800 dark:text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    placeholder={`Paste YouTube URL #${index + 1} here...`}
                    value={doc.content}
                    onChange={(e) => updateDoc(doc.id, { content: e.target.value })}
                />
            )}
            {doc.type === 'file' && (
                <div className="w-full h-36 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center text-center">
                    <input
                        type="file"
                        id={`file-upload-${doc.id}`}
                        className="sr-only"
                        onChange={(e) => handleDocFileChange(doc.id, e)}
                        accept=".pdf,.txt,.md"
                    />
                    <label htmlFor={`file-upload-${doc.id}`} className="cursor-pointer text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-300">
                        {doc.file ? (
                             <p className="font-medium text-indigo-600 dark:text-indigo-300">{doc.file.name}</p>
                        ) : (
                            <>
                                <FileIcon className="w-8 h-8 mx-auto mb-2"/>
                                <p className="font-medium">Click to upload a file</p>
                                <p className="text-xs">PDF, TXT, or MD (Max 10MB)</p>
                            </>
                        )}
                    </label>
                </div>
            )}
          </div>
        ))}
        <button
          onClick={addDocInput}
          className="w-full flex items-center justify-center py-2 px-4 border-2 border-dashed border-gray-400 dark:border-gray-600 rounded-md text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:border-indigo-500 dark:hover:border-indigo-500 transition"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Another Source
        </button>
      </div>

      <div className="pt-4">
        <button
          onClick={onSimplify}
          disabled={isLoading || (appContext.type === 'text' && !appContext.content.trim()) || (appContext.type === 'file' && !appContext.file) || devDocs.every(d => !d.content.trim() && !d.file)}
          className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 dark:disabled:bg-indigo-900/50 disabled:text-gray-100 dark:disabled:text-gray-400 disabled:cursor-not-allowed transition"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Simplifying...
            </>
          ) : (
            <>
              <SparklesIcon className="w-5 h-5 mr-2" />
              Simplify Docs
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default InputArea;