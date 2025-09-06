import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface FlowchartViewProps {
  chart: string;
}

const FlowchartView: React.FC<FlowchartViewProps> = ({ chart }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  // Observe theme changes on the html element
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    if (chart && ref.current) {
      mermaid.initialize({ 
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          flowchart: {
              useMaxWidth: true,
              htmlLabels: true
          }
      });
      
      const renderFlowchart = async () => {
        try {
          const { svg: renderedSvg } = await mermaid.render(`mermaid-svg-${Date.now()}`, chart);
          setSvg(renderedSvg);
          setError(null);
        } catch (e) {
          console.error("Mermaid rendering error:", e);
          setError("Failed to render flowchart. The generated syntax might be invalid.");
          setSvg('');
        }
      };

      renderFlowchart();
    }
  }, [chart, isDark]); // Re-render when chart or theme changes

  if (error) {
      return <div className="text-red-400 bg-red-900/20 p-4 rounded-md">{error}</div>
  }

  return (
    <div
      ref={ref}
      className="w-full flex justify-center items-center mermaid"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export default FlowchartView;