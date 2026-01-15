// tests/helpers/api/assertion-helpers.ts
// Assertion helpers for API tests

import path from 'path';

/**
 * Assertion helpers for common validation patterns in API tests
 */
export const assertions = {
  /**
   * Validates document ID format
   */
  isValidDocumentId(id: string): boolean {
    return /^doc_\d+_[a-z0-9]+$/.test(id);
  },

  /**
   * Validates ISO timestamp
   */
  isValidISOTimestamp(timestamp: string): boolean {
    const date = new Date(timestamp);
    return date.toString() !== 'Invalid Date' && !isNaN(date.getTime());
  },

  /**
   * Validates file size is within range
   */
  isFileSizeValid(size: number, maxMB: number = 5): boolean {
    return size > 0 && size <= maxMB * 1024 * 1024;
  },

  /**
   * Validates supported file extension
   */
  isSupportedFileType(filename: string): boolean {
    const ext = path.extname(filename).toLowerCase();
    return ['.pdf', '.png', '.jpg', '.jpeg'].includes(ext);
  }
};
