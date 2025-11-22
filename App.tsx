import React, { useState } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { ResultViewer } from './components/ResultViewer';
import { generateModelingData } from './services/gemini';
import { AppState, ImageRef, ModelingResponse } from './types';
import { Box, Wand2, Loader2, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [frontImage, setFrontImage] = useState<ImageRef | null>(null);
  const [sideImage, setSideImage] = useState<ImageRef | null>(null);
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<ModelingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = (file: File, type: 'front' | 'side') => {
    const url = URL.createObjectURL(file);
    const newImage: ImageRef = { file, previewUrl: url, type };
    if (type === 'front') setFrontImage(newImage);
    else setSideImage(newImage);
  };

  const handleClear = (type: 'front' | 'side') => {
    if (type === 'front') setFrontImage(null);
    else setSideImage(null);
    setState(AppState.IDLE);
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!frontImage && !sideImage) {
      setError("Please upload at least one reference image.");
      return;
    }

    setState(AppState.ANALYZING);
    setError(null);

    try {
      const data = await generateModelingData(
        frontImage ? frontImage.file : null,
        sideImage ? sideImage.file : null
      );
      setResult(data);
      setState(AppState.SUCCESS);
    } catch (err: any) {
      setState(AppState.ERROR);
      setError(err.message || "Failed to analyze images. Please check your API key and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-gray-200 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-[#1e1e1e] border-b border-gray-800 py-4 sticky top-0 z-50">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Box className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">PenguinMesh AI</h1>
              <p className="text-xs text-gray-400">Image to MaxScript Converter</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Sidebar: Inputs */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-[#1e1e1e] p-6 rounded-2xl border border-gray-800 shadow-xl">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-max-accent rounded-full"></span>
                Reference Images
              </h2>
              <p className="text-sm text-gray-400 mb-6">
                Upload front and side views for the best 3D reconstruction results.
              </p>
              
              <div className="flex flex-col gap-4">
                <ImageUpload 
                  label="Front View" 
                  image={frontImage} 
                  onUpload={(f) => handleUpload(f, 'front')}
                  onClear={() => handleClear('front')}
                />
                <ImageUpload 
                  label="Side View" 
                  image={sideImage} 
                  onUpload={(f) => handleUpload(f, 'side')}
                  onClear={() => handleClear('side')}
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={state === AppState.ANALYZING || (!frontImage && !sideImage)}
                className={`
                  w-full mt-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300
                  ${state === AppState.ANALYZING 
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                    : (!frontImage && !sideImage)
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-blue-900/20 transform hover:-translate-y-1 active:translate-y-0'
                  }
                `}
              >
                {state === AppState.ANALYZING ? (
                  <>
                    <Loader2 className="animate-spin" /> Analyzing Topology...
                  </>
                ) : (
                  <>
                    <Wand2 /> Generate 3D Script
                  </>
                )}
              </button>

              {error && (
                <div className="mt-4 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-300 text-sm flex items-start gap-2">
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                  {error}
                </div>
              )}
            </div>
            
            {/* Info Box */}
            <div className="bg-[#1e1e1e] p-6 rounded-2xl border border-gray-800">
              <h3 className="text-white font-semibold mb-2">How it works</h3>
              <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
                <li>Gemini 2.5 analyzes the shape and proportions.</li>
                <li>It identifies component primitives (spheres, capsules).</li>
                <li>It writes a <strong>MaxScript (.ms)</strong> program.</li>
                <li className="text-max-accent font-medium">Compatible with 3ds Max 9 - 2024.</li>
                <li>You run the script in 3ds Max to get the base mesh.</li>
              </ol>
            </div>
          </div>

          {/* Right Panel: Results */}
          <div className="lg:col-span-8 flex flex-col min-h-[600px]">
            {result ? (
              <ResultViewer data={result} />
            ) : (
              <div className="flex-grow bg-[#1e1e1e] rounded-2xl border border-gray-800 border-dashed flex flex-col items-center justify-center text-center p-12 opacity-50">
                <Box size={64} className="text-gray-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-500">Ready to Model</h3>
                <p className="text-gray-600 max-w-md mt-2">
                  Upload your penguin reference images and hit generate. The AI will create a blockout script for you.
                </p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;