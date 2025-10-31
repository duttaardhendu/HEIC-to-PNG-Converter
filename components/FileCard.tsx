
import React from 'react';
import { ConvertedFile, ConversionStatus } from '../types';
import { DownloadIcon, CheckCircleIcon, XCircleIcon, SpinnerIcon } from './Icons';

interface FileCardProps {
  file: ConvertedFile;
}

const StatusBadge: React.FC<{ status: ConversionStatus }> = ({ status }) => {
  switch (status) {
    case ConversionStatus.PENDING:
      return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300">Pending</span>;
    case ConversionStatus.CONVERTING:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-yellow-900 text-yellow-300">
          <SpinnerIcon className="w-3 h-3 animate-spin" />
          Converting
        </span>
      );
    case ConversionStatus.SUCCESS:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-900 text-green-300">
          <CheckCircleIcon className="w-3 h-3" />
          Success
        </span>
      );
    case ConversionStatus.ERROR:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-900 text-red-300">
          <XCircleIcon className="w-3 h-3" />
          Error
        </span>
      );
    default:
      return null;
  }
};

const FileCard: React.FC<FileCardProps> = ({ file }) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4 flex flex-col justify-between border border-slate-700 shadow-md transition-all hover:border-blue-500">
      <div>
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-medium text-slate-200 break-all pr-2">{file.originalFile.name}</p>
          <StatusBadge status={file.status} />
        </div>
        <p className="text-xs text-slate-400 mb-4">
          {(file.originalFile.size / 1024 / 1024).toFixed(2)} MB
        </p>
        {file.status === ConversionStatus.ERROR && (
          <p className="text-xs text-red-400 bg-red-900/50 p-2 rounded-md break-words">{file.errorMessage}</p>
        )}
      </div>
      
      <div className="mt-4">
        {file.status === ConversionStatus.SUCCESS && file.convertedBlobUrl && (
          <a
            href={file.convertedBlobUrl}
            download={file.convertedFileName}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 transition-colors"
          >
            <DownloadIcon className="w-4 h-4" />
            Download PNG
          </a>
        )}
      </div>
    </div>
  );
};

export default FileCard;
