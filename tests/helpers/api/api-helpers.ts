// tests/helpers/api/api-helpers.ts
// API test helper utilities

import path from 'path';
import fs from 'fs';
import { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import handler from '../../../pages/api/upload';
import { documents, Document } from '../../../lib/storage';

/**
 * Storage helpers for API tests
 * These work with the actual storage from lib/storage.ts
 */
export const storageHelpers = {
  /**
   * Get all documents from storage (useful for debugging/inspection)
   */
  getAllDocuments(): Document[] {
    return Array.from(documents.values());
  },

  /**
   * Clear all documents from storage (useful for test cleanup)
   */
  clearAllDocuments(): void {
    documents.clear();
  }
};

/**
 * File configuration for mocking uploads
 */
export interface FileConfig {
  filename: string;
  mimetype: string;
  useActualSize?: boolean;
  customSize?: number;
}

/**
 * Upload response structure
 */
export interface UploadResponse {
  statusCode: number;
  body: any;
}

/**
 * Test fixture utilities and helper functions for upload tests
 */
export class UploadTestHelpers {
  private static readonly FIXTURES_DIR = path.join(__dirname, '../../fixtures');
  private static readonly WAIT_DELAY_MS = 100;

  /**
   * Get absolute path to a fixture file
   */
  static getFixturePath(filename: string): string {
    return path.join(this.FIXTURES_DIR, filename);
  }

  /**
   * Get file size in bytes
   */
  static getFileSize(filepath: string): number {
    return fs.statSync(filepath).size;
  }

  /**
   * Create a mock formidable form for testing file uploads
   */
  static createMockForm(fileConfig: FileConfig): any {
    const filePath = this.getFixturePath(fileConfig.filename);
    const fileSize = fileConfig.useActualSize 
      ? this.getFileSize(filePath)
      : (fileConfig.customSize ?? this.getFileSize(filePath));

    return {
      parse: jest.fn((req, callback) => {
        callback(null, {}, {
          document: {
            originalFilename: fileConfig.filename,
            mimetype: fileConfig.mimetype,
            size: fileSize,
            filepath: filePath,
          }
        });
      })
    };
  }

  /**
   * Create a mock Next.js API request
   */
  static createMockRequest(method: string = 'POST'): NextApiRequest {
    return { method } as NextApiRequest;
  }

  /**
   * Create a mock Next.js API response
   */
  static createMockResponse(): NextApiResponse {
    return {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as NextApiResponse;
  }

  /**
   * Upload a file using the handler and return the response
   */
  static async uploadFile(fileConfig: FileConfig): Promise<UploadResponse> {
    const mockForm = this.createMockForm(fileConfig);
    (formidable as jest.MockedFunction<typeof formidable>).mockReturnValue(mockForm as any);

    const req = this.createMockRequest();
    const res = this.createMockResponse();

    await handler(req, res);
    await new Promise(resolve => setTimeout(resolve, this.WAIT_DELAY_MS));

    const statusCode = (res.status as jest.Mock).mock.calls[0][0];
    const body = (res.json as jest.Mock).mock.calls[0][0];

    return { statusCode, body };
  }

  /**
   * Poll storage until document reaches completed or failed status
   */
  static async waitForDocumentCompletion(
    documentId: string,
    options: { maxAttempts?: number; intervalMs?: number } = {}
  ): Promise<any> {
    const { maxAttempts = 20, intervalMs = 500 } = options;

    for (let i = 0; i < maxAttempts; i++) {
      const documents = storageHelpers.getAllDocuments();
      const doc = documents.find(d => d.id === documentId);
      
      if (doc && (doc.status === 'completed' || doc.status === 'failed')) {
        return doc;
      }
      
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error(`Document ${documentId} did not complete within timeout`);
  }
}

/**
 * Common assertion helpers for upload tests
 */
export class UploadAssertions {
  /**
   * Assert successful upload response
   */
  static assertSuccessfulUpload(response: UploadResponse, expectedStatus: string = 'uploaded'): void {
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('documentId');
    expect(response.body).toHaveProperty('status', expectedStatus);
    expect(typeof response.body.documentId).toBe('string');
    expect(response.body.error).toBeUndefined();
  }

  /**
   * Assert rejected upload response
   */
  static assertRejectedUpload(
    response: UploadResponse,
    expectedError: string,
    expectedStatusCode: number = 400
  ): void {
    expect(response.statusCode).toBe(expectedStatusCode);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('error', expectedError);
    expect(response.body.documentId).toBeUndefined();
  }
}
