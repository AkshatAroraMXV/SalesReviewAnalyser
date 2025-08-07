
import React from 'react';
import { FileIcon, TrashIcon } from './Icons';

interface FileListProps {
  files: File[];
  onRemoveFile: (file: File) => void;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const FileList: React.FC<FileListProps> = ({ files, onRemoveFile }) => {
  return (
    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
      {files.map((file, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-3 transition-colors bg-gray-800 rounded-md group"
        >
          <div className="flex items-center min-w-0">
            <FileIcon className="w-6 h-6 mr-3 text-gray-400 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-200 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRemoveFile(file)}
            className="p-1 ml-2 text-gray-500 rounded-full hover:bg-gray-700 hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800"
            aria-label={`Remove ${file.name}`}
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default FileList;