import React, { useState } from 'react';
import { ModelingResponse } from '../types';
import { Copy, FileText, Code, Check } from 'lucide-react';

interface ResultViewerProps {
  data: ModelingResponse;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'script' | 'guide'>('script');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(data.maxScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-max-panel rounded-xl overflow-hidden shadow-2xl border border-gray-700 flex flex-col h-full">
      {/* Header Tabs */}
      <div className="flex items-center bg-max-dark border-b border-gray-700">
        <button
          onClick={() => setActiveTab('script')}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-colors border-b-2 ${
            activeTab === 'script' 
              ? 'border-max-accent text-white bg-gray-800' 
              : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
          }`}
        >
          <Code size={18} />
          MaxScript Code
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-colors border-b-2 ${
            activeTab === 'guide' 
              ? 'border-max-accent text-white bg-gray-800' 
              : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
          }`}
        >
          <FileText size={18} />
          Modeling Guide
        </button>
      </div>

      {/* Content */}
      <div className="p-0 flex-grow overflow-hidden flex flex-col relative h-[500px] md:h-auto">
        {activeTab === 'script' && (
          <div className="relative h-full flex flex-col">
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 bg-max-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Script'}
              </button>
            </div>
            <div className="flex-grow overflow-auto p-6 bg-[#1e1e1e]">
              <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap">
                {data.maxScriptCode}
              </pre>
            </div>
            <div className="bg-yellow-900/30 border-t border-yellow-700/50 p-3 text-xs text-yellow-200/80 text-center">
              ⚠️ Paste this code into the MaxScript Listener (F11) in 3ds Max to generate the blockout.
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="h-full overflow-auto p-8 bg-max-panel">
            <div className="prose prose-invert max-w-none">
              <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Topology Analysis</h3>
              <p className="text-gray-300 whitespace-pre-line mb-8">{data.topologyNotes}</p>
              
              <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Step-by-Step Instructions</h3>
              <div className="text-gray-300 whitespace-pre-line space-y-2">
                {data.stepByStepGuide}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
