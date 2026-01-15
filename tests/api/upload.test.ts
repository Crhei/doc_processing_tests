// tests/api/upload.test.ts
// API tests for document upload endpoint

import { storageHelpers, UploadTestHelpers, UploadAssertions } from '../helpers/api/api-helpers';
import { assertions } from '../helpers/api/assertion-helpers';
import { FILE_CONSTRAINTS, ERROR_MESSAGES } from '../helpers/api/constants';
import formidable from 'formidable';

/**
 * Mock formidable library for testing
 * Allows us to simulate file uploads without actual file system operations
 */
jest.mock('formidable', () => {
    const actualFormidable = jest.requireActual('formidable');
    return {
        ...actualFormidable,
        __esModule: true,
        default: jest.fn(),
    };
});

/**
 * Test suite for POST /api/upload endpoint
 */
describe('POST /api/upload', () => {
    /**
     * Setup: Clear storage and mocks before each test to ensure test isolation
     */
    beforeEach(() => {
        storageHelpers.clearAllDocuments();
        jest.clearAllMocks();
    });

    /**
     * Cleanup: Clear storage after each test
     */
    afterEach(() => {
        storageHelpers.clearAllDocuments();
    });

    /**
     * Test group for successful file upload scenarios
     */
    describe('Successful file upload', () => {
        /**
         * Test data for parameterized tests
         */
        const validFileTypes = [
            { filename: 'sample.png', mimetype: 'image/png', description: 'PNG' },
            { filename: 'sample.pdf', mimetype: 'application/pdf', description: 'PDF' },
            { filename: 'sample.jpeg', mimetype: 'image/jpeg', description: 'JPEG' },
        ];

        /**
         * Parameterized test: Upload valid files of all supported types
         * Tests PNG, PDF, and JPEG files in a single test definition
         */
        it.each(validFileTypes)(
            'should upload a valid $description file and return all required fields',
            async ({ filename, mimetype }) => {
                const response = await UploadTestHelpers.uploadFile({
                    filename,
                    mimetype,
                    useActualSize: true,
                });

                UploadAssertions.assertSuccessfulUpload(response);
                expect(assertions.isValidDocumentId(response.body.documentId)).toBe(true);
                expect(assertions.isSupportedFileType(filename)).toBe(true);
            }
        );

        /**
         * Tests that document status transitions from 'uploaded' to 'completed'
         * Waits for async processing to finish before asserting final state
         * Timeout: 15 seconds (max wait: 20 attempts × 500ms = 10 seconds)
         */
        it('should upload a file and wait for processing to complete', async () => {
            const response = await UploadTestHelpers.uploadFile({
                filename: 'sample.png',
                mimetype: 'image/png',
                useActualSize: true,
            });

            // Verify initial upload success
            UploadAssertions.assertSuccessfulUpload(response);
            const documentId = response.body.documentId;

            // Poll storage until document reaches 'completed' status
            const finalDocument = await UploadTestHelpers.waitForDocumentCompletion(documentId);

            // Assert final state
            expect(finalDocument).not.toBeNull();
            expect(finalDocument.status).toBe('completed');
            expect(finalDocument.id).toBe(documentId);
            expect(finalDocument.fileName).toBe('sample.png');
            
            // Validate field formats using assertion helpers
            expect(assertions.isValidISOTimestamp(finalDocument.uploadedAt)).toBe(true);
            expect(assertions.isFileSizeValid(finalDocument.fileSize)).toBe(true);
            expect(assertions.isSupportedFileType(finalDocument.fileName)).toBe(true);
        }, 15000);
    });

    /**
     * Test group for file size validation
     */
    describe('File size validation', () => {
        /**
         * Test data for parameterized large file tests
         */
        const largeFiles = [
            { filename: 'large-file.pdf', mimetype: 'application/pdf', description: 'PDF' },
            { filename: 'large-file.png', mimetype: 'image/png', description: 'PNG' },
            { filename: 'large-file.jpeg', mimetype: 'image/jpeg', description: 'JPEG' },
        ];

        /**
         * Parameterized test: Reject files larger than 5MB
         * Tests all supported file types in a single test definition
         */
        it.each(largeFiles)(
            'should reject $description files larger than 5MB',
            async ({ filename, mimetype }) => {
                // Verify the fixture file is actually larger than 5MB
                const filePath = UploadTestHelpers.getFixturePath(filename);
                const fileSize = UploadTestHelpers.getFileSize(filePath);
                expect(fileSize).toBeGreaterThan(FILE_CONSTRAINTS.MAX_SIZE_BYTES);
                expect(assertions.isFileSizeValid(fileSize)).toBe(false); // Should be invalid (>5MB)
                expect(assertions.isSupportedFileType(filename)).toBe(true); // But file type is valid

                const response = await UploadTestHelpers.uploadFile({
                    filename,
                    mimetype,
                    useActualSize: true,
                });

                UploadAssertions.assertRejectedUpload(response, ERROR_MESSAGES.FILE_SIZE_EXCEEDED);
            }
        );
    });

    /**
   * Test group for file type validation
   */
    describe('File type validation', () => {
        /**
         * Tests that uploading an unsupported file type (TIFF) is rejected
         * Verifies: 400 status code and appropriate error message
         */
        it('should reject unsupported TIFF files', async () => {
            const filename = 'unsupported-file.tiff';
            
            // Verify the file type is unsupported
            expect(assertions.isSupportedFileType(filename)).toBe(false);
            
            const response = await UploadTestHelpers.uploadFile({
                filename,
                mimetype: 'image/tiff',
                useActualSize: true,
            });

            UploadAssertions.assertRejectedUpload(response, ERROR_MESSAGES.FILE_TYPE_NOT_SUPPORTED);
        });
    });

    /**
     * Test group for edge cases
     */
    describe('Edge cases', () => {
        /**
         * Tests that empty files (0 bytes) are rejected
         */
        it('should reject empty files', async () => {
            const response = await UploadTestHelpers.uploadFile({
                filename: 'sample.pdf',
                mimetype: 'application/pdf',
                customSize: 0,
            });

            UploadAssertions.assertRejectedUpload(response, ERROR_MESSAGES.EMPTY_FILE);
        });

        /**
         * Tests that files at exactly 5MB boundary are accepted
         */
        it('should accept files at exactly 5MB boundary', async () => {
            const response = await UploadTestHelpers.uploadFile({
                filename: 'sample.pdf',
                mimetype: 'application/pdf',
                customSize: FILE_CONSTRAINTS.MAX_SIZE_BYTES,
            });

            UploadAssertions.assertSuccessfulUpload(response);
            expect(assertions.isValidDocumentId(response.body.documentId)).toBe(true);
            expect(assertions.isFileSizeValid(FILE_CONSTRAINTS.MAX_SIZE_BYTES)).toBe(true);
        });

        /**
         * Tests that files just over 5MB are rejected
         */
        it('should reject files just over 5MB (5MB + 1 byte)', async () => {
            const invalidFileSize = FILE_CONSTRAINTS.MAX_SIZE_BYTES + 1;
            
            // Verify the file size is invalid
            expect(assertions.isFileSizeValid(invalidFileSize)).toBe(false);
            
            const response = await UploadTestHelpers.uploadFile({
                filename: 'sample.pdf',
                mimetype: 'application/pdf',
                customSize: invalidFileSize,
            });

            UploadAssertions.assertRejectedUpload(response, ERROR_MESSAGES.FILE_SIZE_EXCEEDED);
        });
    });

});
