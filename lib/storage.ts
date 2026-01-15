// lib/storage.ts
export interface Document {
    id: string;
    fileName: string;
    fileSize: number;
    status: 'uploaded' | 'processing' | 'completed' | 'failed';
    uploadedAt: string;
  }
  
  export const documents = new Map<string, Document>();