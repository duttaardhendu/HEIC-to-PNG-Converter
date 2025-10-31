
// Declare heic2any for TypeScript since it's loaded from a CDN
declare global {
  function heic2any(options: {
    blob: Blob;
    toType?: string;
    quality?: number;
  }): Promise<Blob>;
}

export enum ConversionStatus {
  PENDING = 'pending',
  CONVERTING = 'converting',
  SUCCESS = 'success',
  ERROR = 'error',
}

export interface ConvertedFile {
  id: string; // unique id for react key
  originalFile: File;
  status: ConversionStatus;
  convertedBlobUrl?: string;
  convertedFileName?: string;
  errorMessage?: string;
}
