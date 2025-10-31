
import React, { useState, useCallback, useMemo } from 'react';
import { ConvertedFile, ConversionStatus } from './types';
import FileCard from './components/FileCard';
import { UploadIcon, TrashIcon } from './components/Icons';

const App: React.FC = () => {
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [isConverting, setIsConverting] = useState<boolean>(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    // FIX: Explicitly type `file` as `File` in filter and map callbacks to resolve type inference issues.
    const newFiles: ConvertedFile[] = Array.from(selectedFiles)
      .filter((file: File) => /\.(heic|heif)$/i.test(file.name))
      .map((file: File) => ({
        id: `${file.name}-${file.lastModified}`,
        originalFile: file,
        status: ConversionStatus.PENDING,
      }));

    setFiles(prevFiles => {
      const existingIds = new Set(prevFiles.map(f => f.id));
      const uniqueNewFiles = newFiles.filter(f => !existingIds.has(f.id));
      return [...prevFiles, ...uniqueNewFiles];
    });

    // Reset file input to allow selecting the same file again
    event.target.value = '';
  };
  
  const updateFileStatus = (id: string, newStatus: Partial<ConvertedFile>) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, ...newStatus } : f));
  };

  const handleConvertAll = useCallback(async () => {
    if (!files.some(f => f.status === ConversionStatus.PENDING)) return;
    setIsConverting(true);

    const conversionPromises = files
      .filter(f => f.status === ConversionStatus.PENDING)
      .map(async (file) => {
        updateFileStatus(file.id, { status: ConversionStatus.CONVERTING });
        try {
          const resultBlob = await heic2any({
            blob: file.originalFile,
            toType: "image/png",
            quality: 0.9,
          });

          const convertedFileName = file.originalFile.name.replace(/\.(heic|heif)$/i, '.png');
          
          updateFileStatus(file.id, {
            status: ConversionStatus.SUCCESS,
            convertedBlobUrl: URL.createObjectURL(resultBlob),
            convertedFileName,
          });
        } catch (error) {
          console.error("Conversion error:", error);
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
          updateFileStatus(file.id, { status: ConversionStatus.ERROR, errorMessage });
        }
      });
      
    await Promise.all(conversionPromises);
    setIsConverting(false);
  }, [files]);
  
  const handleDownloadAll = useCallback(() => {
    const successfulFiles = files.filter(f => f.status === ConversionStatus.SUCCESS && f.convertedBlobUrl);
    successfulFiles.forEach(file => {
      const a = document.createElement('a');
      a.href = file.convertedBlobUrl!;
      a.download = file.convertedFileName!;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }, [files]);
  
  const handleClearAll = () => {
    // Revoke object URLs to prevent memory leaks
    files.forEach(file => {
      if (file.convertedBlobUrl) {
        URL.revokeObjectURL(file.convertedBlobUrl);
      }
    });
    setFiles([]);
  };

  const pendingCount = useMemo(() => files.filter(f => f.status === ConversionStatus.PENDING).length, [files]);
  const successCount = useMemo(() => files.filter(f => f.status === ConversionStatus.SUCCESS).length, [files]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">HEIC to PNG Converter</h1>
          <p className="mt-2 text-lg text-slate-400">Convert HEIC/HEIF files to PNG right in your browser.</p>
        </header>

        <div className="bg-slate-800 rounded-xl shadow-2xl p-6 mb-8 border border-slate-700">
          <label htmlFor="file-upload" className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-700/50 hover:bg-slate-700 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
              <p className="mb-2 text-sm text-slate-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-slate-500">Select multiple .HEIC or .HEIF files</p>
            </div>
            <input id="file-upload" type="file" className="hidden" multiple accept=".heic,.heif" onChange={handleFileChange} />
          </label>
        </div>

        {files.length > 0 && (
          <>
            <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold text-slate-200">Conversion Queue</h2>
                <p className="text-slate-400 truncate">{files.length} file(s) selected.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleConvertAll}
                  disabled={isConverting || pendingCount === 0}
                  className="px-5 py-2.5 font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-lg text-sm text-center transition-all focus:ring-4 focus:outline-none focus:ring-blue-300"
                >
                  {isConverting ? 'Converting...' : `Convert ${pendingCount > 0 ? pendingCount : ''} Files`}
                </button>
                 <button
                  onClick={handleDownloadAll}
                  disabled={isConverting || successCount === 0}
                  className="px-5 py-2.5 font-medium bg-green-600 hover:bg-green-700 disabled:bg-green-900 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-lg text-sm text-center transition-all focus:ring-4 focus:outline-none focus:ring-green-300"
                >
                  Download {successCount > 0 ? successCount : ''} Converted
                </button>
                <button onClick={handleClearAll} disabled={isConverting} className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50">
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map(file => (
                <FileCard key={file.id} file={file} />
              ))}
            </div>
          </>
        )}
        
        {files.length === 0 && (
            <div className="text-center py-16 text-slate-500">
                <p>No files selected.</p>
                <p>Start by uploading some HEIC files above.</p>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
