// tests/api/status.test.ts
// API tests for document status endpoint

import { NextApiRequest, NextApiResponse } from 'next';
import handler from '../../pages/api/status/[id]';
import { storageHelpers } from '../helpers/api/api-helpers';
import { assertions } from '../helpers/api/assertion-helpers';
import { HTTP_STATUS, ERROR_MESSAGES, DOCUMENT_STATUS } from '../helpers/api/constants';
import { Document } from '../../lib/storage';

/**
 * Test suite for GET /api/status/:id endpoint
 */
describe('GET /api/status/:id', () => {
  /**
   * Helper to create mock request with document ID
   */
  const createMockRequest = (documentId: string, method: string = 'GET'): NextApiRequest => {
    return {
      method,
      query: { id: documentId },
    } as unknown as NextApiRequest;
  };

  /**
   * Helper to create mock response
   */
  const createMockResponse = (): NextApiResponse => {
    return {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as NextApiResponse;
  };

  /**
   * Helper to create and store a test document
   */
  const createTestDocument = (overrides?: Partial<Document>): Document => {
    const doc: Document = {
      id: `doc_${Date.now()}_test123`,
      fileName: 'test-file.pdf',
      fileSize: 1024,
      status: 'uploaded',
      uploadedAt: new Date().toISOString(),
      ...overrides,
    };

    const { documents } = require('../../lib/storage');
    documents.set(doc.id, doc);
    
    return doc;
  };

  /**
   * Setup: Clear storage before each test
   */
  beforeEach(() => {
    storageHelpers.clearAllDocuments();
  });

  /**
   * Cleanup: Clear storage after each test
   */
  afterEach(() => {
    storageHelpers.clearAllDocuments();
  });

  /**
   * Test group for successful status retrieval
   */
  describe('Successful status retrieval', () => {
    /**
     * Test data for different document statuses
     */
    const documentStatuses = [
      { status: DOCUMENT_STATUS.UPLOADED, description: 'uploaded' },
      { status: DOCUMENT_STATUS.PROCESSING, description: 'processing' },
      { status: DOCUMENT_STATUS.COMPLETED, description: 'completed' },
      { status: DOCUMENT_STATUS.FAILED, description: 'failed' },
    ];

    /**
     * Parameterized test: Return document status for valid ID
     */
    it.each(documentStatuses)(
      'should return document with $description status',
      async ({ status }) => {
        const testDoc = createTestDocument({ status });
        const req = createMockRequest(testDoc.id);
        const res = createMockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
        
        const responseBody = (res.json as jest.Mock).mock.calls[0][0];
        expect(responseBody).toEqual({
          id: testDoc.id,
          fileName: testDoc.fileName,
          fileSize: testDoc.fileSize,
          status: testDoc.status,
          uploadedAt: testDoc.uploadedAt,
        });
        
        // Validate field formats using assertion helpers
        expect(assertions.isValidISOTimestamp(responseBody.uploadedAt)).toBe(true);
        expect(assertions.isFileSizeValid(responseBody.fileSize)).toBe(true);
      }
    );

    /**
     * Tests that status endpoint returns all required fields
     */
    it('should return all required fields in response', async () => {
      const testDoc = createTestDocument();
      const req = createMockRequest(testDoc.id);
      const res = createMockResponse();

      await handler(req, res);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      
      const responseBody = (res.json as jest.Mock).mock.calls[0][0];
      expect(responseBody).toHaveProperty('id');
      expect(responseBody).toHaveProperty('fileName');
      expect(responseBody).toHaveProperty('fileSize');
      expect(responseBody).toHaveProperty('status');
      expect(responseBody).toHaveProperty('uploadedAt');
      
      // Validate field formats using assertion helpers
      expect(assertions.isValidISOTimestamp(responseBody.uploadedAt)).toBe(true);
      expect(assertions.isFileSizeValid(responseBody.fileSize)).toBe(true);
      expect(assertions.isSupportedFileType(responseBody.fileName)).toBe(true);
    });
  });

  /**
   * Test group for error handling
   */
  describe('Error handling', () => {
    /**
     * Tests that non-existent document ID returns 404
     */
    it('should return 404 for non-existent document ID', async () => {
      const nonExistentId = 'doc_999999_nonexistent';
      const req = createMockRequest(nonExistentId);
      const res = createMockResponse();

      await handler(req, res);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.NOT_FOUND);
      
      const responseBody = (res.json as jest.Mock).mock.calls[0][0];
      expect(responseBody).toEqual({
        error: ERROR_MESSAGES.DOCUMENT_NOT_FOUND,
      });
    });

    /**
     * Tests that missing document ID returns 400
     */
    it('should return 400 when document ID is not provided', async () => {
      const req = createMockRequest('');
      const res = createMockResponse();

      await handler(req, res);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
      
      const responseBody = (res.json as jest.Mock).mock.calls[0][0];
      expect(responseBody).toEqual({
        error: ERROR_MESSAGES.DOCUMENT_ID_REQUIRED,
      });
    });

    /**
     * Tests that array of IDs (edge case) uses first value
     */
    it('should use first ID when multiple IDs provided in array', async () => {
      const testDoc = createTestDocument();
      const req = {
        method: 'GET',
        query: { id: [testDoc.id, 'other_id'] }, // Array of IDs
      } as unknown as NextApiRequest;
      const res = createMockResponse();

      await handler(req, res);

      expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
      
      const responseBody = (res.json as jest.Mock).mock.calls[0][0];
      expect(responseBody.id).toBe(testDoc.id);
    });
  });
});
