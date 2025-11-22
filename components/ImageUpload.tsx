import React, { useCallback } from 'react';
import { ImageRef } from '../types';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
  label: string;
  image: ImageRef | null;
  onUpload: (file: File) => void;
  onClear: () => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ label, image, onUpload, onClear }) => {
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  }, [onUpload]);

  return (
    <div className="flex flex-col gap-2 w-full">
      <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
      <div className={`
        relative h-64 w-full rounded-xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center overflow-hidden
        ${image ? 'border-max-accent bg-max-panel' : 'border-gray-600 bg-max-dark hover:border-gray-500'}
      `}>
        {image ? (
          <>
            <img src={image.previewUrl} alt={label} className="w-full h-full object-contain p-2" />
            <button 
              onClick={onClear}
              className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 p-1.5 rounded-full text-white transition-colors shadow-lg"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full p-4 group">
            <div className="p-4 rounded-full bg-max-panel group-hover:bg-gray-700 transition-colors mb-3">
              <Upload size={24} className="text-max-accent" />
            </div>
            <span className="text-gray-400 text-sm text-center group-hover:text-white transition-colors">
              Click to upload<br/>{label} Image
            </span>
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange}
            />
          </label>
        )}
      </div>
    </div>
  );
};
