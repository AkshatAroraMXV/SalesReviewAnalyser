import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
  onFilesAdded: (files: File[]) => void;
}

const ACCEPTED_FILE_TYPES = '.pdf,application/pdf';

const FileUpload: React.FC<FileUploadProps> = ({ onFilesAdded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileFilter = (files: FileList | null): File[] => {
    if (!files) return [];
    
    const acceptedMimeTypes = ['application/pdf'];
    const acceptedExtensions = ['.pdf'];

    return Array.from(files).filter(file => {
      const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
      return acceptedMimeTypes.includes(file.type) || acceptedExtensions.includes(fileExtension);
    });
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const validFiles = handleFileFilter(e.dataTransfer.files);
    if (validFiles.length > 0) {
      onFilesAdded(validFiles);
    }
  }, [onFilesAdded]);

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const validFiles = handleFileFilter(e.target.files);
    if (validFiles.length > 0) {
      onFilesAdded(validFiles);
    }
    // Reset input value to allow selecting the same file again
    if(e.target) {
      e.target.value = '';
    }
  };
  
  const onAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={onAreaClick}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      className={`flex flex-col items-center justify-center p-10 text-center border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${
        isDragging
          ? 'border-[#00FF85] bg-gray-800/50'
          : 'border-gray-700 hover:border-[#00FF85] hover:bg-gray-800/30'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={onFileSelect}
        accept={ACCEPTED_FILE_TYPES}
      />
      <UploadIcon className={`w-12 h-12 mb-4 transition-transform duration-300 ${isDragging ? 'scale-110 text-[#00FF85]' : 'text-gray-500'}`} />
      <p className="font-semibold text-gray-300">
        Drag & drop PDF files here, or <span className="text-[#00FF85]">click to browse</span>
      </p>
      <p className="text-xs text-gray-500 mt-1">Supports: .pdf</p>
    </div>
  );
};

export default FileUpload;