import React from 'react';
import type { AnalysisResult } from '../types';
import FlowchartView from './FlowchartView';

interface AnalysisViewProps {
  result: AnalysisResult | null;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result }) => {
  if (!result) return null;

  const generateMarkdown = (res: AnalysisResult) => {
    let md = `# Simplified Documentation\n\n`;
    md += `## Summary\n${res.summary}\n\n`;
    md += `## Action Plan\n`;
    res.actionPlan.forEach((step, index) => {
        md += `${index + 1}. ${step}\n`;
    });
    md += `\n## Glossary\n`;
    res.glossary.forEach(item => {
        md += `**${item.term}**: ${item.definition}\n\n`;
    });
    if (res.flowchart) {
        md += `\n## Flowchart (Mermaid Syntax)\n`;
        md += '```mermaid\n'
        md += res.flowchart;
        md += '\n```'
    }
    return md;
  };

  const downloadMarkdown = () => {
    if (!result) return;
    const content = generateMarkdown(result);
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'simplified-docs.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="flex justify-between items-center">
         <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Simplified Guide</h2>
         <button
           onClick={downloadMarkdown}
           className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-sm font-medium text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition"
         >
           Export as Markdown
         </button>
       </div>
      
      {/* Summary Card */}
      <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-indigo-600 dark:text-indigo-300 mb-4">Summary</h3>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.summary}</p>
      </div>

      {/* Action Plan Card */}
      <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-indigo-600 dark:text-indigo-300 mb-4">Action Plan</h3>
        <ol className="list-decimal list-inside space-y-3 text-gray-700 dark:text-gray-300">
          {result.actionPlan.map((step, index) => (
            <li key={index} className="pl-2 leading-relaxed">{step}</li>
          ))}
        </ol>
      </div>
      
      {/* Flowchart Card */}
      {result.flowchart && (
          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-indigo-600 dark:text-indigo-300 mb-4">Integration Flowchart</h3>
            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-md">
              <FlowchartView chart={result.flowchart} />
            </div>
          </div>
      )}


      {/* Glossary Card */}
      <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-indigo-600 dark:text-indigo-300 mb-4">Glossary</h3>
        <div className="space-y-4">
          {result.glossary.map((item) => (
            <div key={item.term}>
              <dt className="font-semibold text-gray-800 dark:text-gray-100">{item.term}</dt>
              <dd className="mt-1 text-gray-600 dark:text-gray-400">{item.definition}</dd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;