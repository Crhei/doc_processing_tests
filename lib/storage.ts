// lib/storage.ts
export interface Document {
    id: string;
    fileName: string;
    fileSize: number;
    status: 'uploaded' | 'processing' | 'completed' | 'failed';
    uploadedAt: string;
  }

type GlobalWithDocuments = typeof globalThis & {
  __qaDocuments?: Map<string, Document>;
};

const globalForDocuments = globalThis as GlobalWithDocuments;

/**
 * Keep storage stable across Next.js dev hot reloads/module re-evaluation.
 * This avoids losing uploaded document state between sequential API calls.
 */
export const documents =
  globalForDocuments.__qaDocuments ?? new Map<string, Document>();

if (!globalForDocuments.__qaDocuments) {
  globalForDocuments.__qaDocuments = documents;
}