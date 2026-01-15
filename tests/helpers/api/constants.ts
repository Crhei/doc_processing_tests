// tests/helpers/api/constants.ts
// Shared constants for API tests

/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
} as const;

/**
 * Document Status Values
 */
export const DOCUMENT_STATUS = {
  UPLOADED: 'uploaded',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

/**
 * File Validation Constants
 */
export const FILE_CONSTRAINTS = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB in bytes
} as const;

/**
 * Error Messages (for assertions)
 */
export const ERROR_MESSAGES = {
  FILE_TYPE_NOT_SUPPORTED: 'Only PDF, PNG, and JPEG files are supported.',
  FILE_SIZE_EXCEEDED: 'File size exceeds 5MB limit.',
  EMPTY_FILE: 'Cannot upload empty file.',
  DOCUMENT_ID_REQUIRED: 'Document ID is required',
  DOCUMENT_NOT_FOUND: 'Document not found',
} as const;
