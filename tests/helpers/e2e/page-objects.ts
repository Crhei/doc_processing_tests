// tests/helpers/e2e/page-objects.ts
// Page Object Models for E2E tests

import { expect, Page } from '@playwright/test';
import path from 'path';

/**
 * Page Object Model for Home Page
 */
export class HomePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  async clickGoToUpload() {
    await this.page.getByRole('button', { name: 'Go to Upload' }).click();
  }
}

/**
 * Page Object Model for Upload Page
 * Encapsulates page interactions and selectors
 */
export class UploadPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/upload');
  }

  async uploadFile(filename: string) {
    const filePath = path.join(__dirname, '../../fixtures', filename);
    // Fallback: file input has no label/placeholder/test id on the page.
    await this.page.setInputFiles('input[type="file"]', filePath);
    await this.page.getByRole('button', { name: 'Upload' }).click();
  }

  async clickViewStatus() {
    await this.page.getByRole('button', { name: 'View Status' }).click();
  }

  async getErrorMessage() {
    return this.page.getByTestId('error-message').textContent();
  }

  async getDocumentId() {
    return this.page.getByTestId('document-id').textContent();
  }

  /**
   * Extracts and validates document ID from the upload success message
   * Returns the cleaned document ID string
   */
  async extractDocumentId(): Promise<string> {
    await expect(this.page.getByTestId('document-id')).toContainText('doc_', {
      timeout: 5000,
    });
    const documentIdText = await this.getDocumentId();
    if (!documentIdText || !documentIdText.includes('doc_')) {
      throw new Error('Document ID not found in upload success message');
    }
    const documentId = documentIdText.replace('Document ID: ', '').trim();
    const docIdPattern = /^doc_\d+_[a-z0-9]+$/;
    if (!docIdPattern.test(documentId)) {
      throw new Error(`Invalid document ID format: ${documentId}`);
    }
    return documentId;
  }

  async getStatus() {
    return this.page.getByTestId('status').textContent();
  }

  async waitForUploadSuccess() {
    await expect(this.page.getByTestId('upload-success')).toBeVisible({
      timeout: 5000,
    });
  }

  async waitForUploadError() {
    await expect(this.page.getByTestId('error-message')).toBeVisible({
      timeout: 5000,
    });
  }

  async isUploadButtonDisabled() {
    return this.page.getByRole('button', { name: 'Upload' }).isDisabled();
  }
}

/**
 * Page Object Model for Status Page
 */
export class StatusPage {
  constructor(private page: Page) {}

  async goto(documentId: string) {
    await this.page.goto(`/status/${documentId}`);
  }

  async getDocumentInfo() {
    return {
      id: await this.page.getByTestId('doc-id').textContent(),
      fileName: await this.page.getByTestId('file-name').textContent(),
      status: await this.page.getByTestId('status').textContent(),
      fileSize: await this.page.getByTestId('file-size').textContent(),
    };
  }

  /**
   * Wait for status text to match expected value (case-insensitive).
   * Uses Playwright's built-in auto-waiting assertions.
   */
  async waitForStatus(expectedStatus: string, timeout = 30000) {
    const escapedExpectedStatus = expectedStatus.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(this.page.getByTestId('status')).toContainText(
      new RegExp(escapedExpectedStatus, 'i'),
      { timeout }
    );
  }

  async hasErrorMessage() {
    return this.page.getByTestId('error-message').isVisible();
  }

  /**
   * Click "Upload Another Document" button to navigate back to upload page
   */
  async clickUploadAnotherDocument() {
    await this.page.getByRole('button', { name: 'Upload Another Document' }).click();
  }
}
