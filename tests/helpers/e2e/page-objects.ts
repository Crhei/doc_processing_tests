// tests/helpers/e2e/page-objects.ts
// Page Object Models for E2E tests

import { Page } from '@playwright/test';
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
    await this.page.click('button:has-text("Go to Upload")');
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
    await this.page.setInputFiles('input[type="file"]', filePath);
    await this.page.click('button:has-text("Upload")');
  }

  async clickViewStatus() {
    await this.page.click('button:has-text("View Status")');
  }

  async getErrorMessage() {
    return this.page.locator('[data-testid="error-message"]').textContent();
  }

  async getDocumentId() {
    return this.page.locator('[data-testid="document-id"]').textContent();
  }

  /**
   * Extracts and validates document ID from the upload success message
   * Returns the cleaned document ID string
   */
  async extractDocumentId(): Promise<string> {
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
    return this.page.locator('[data-testid="status"]').textContent();
  }

  async waitForUploadSuccess() {
    await this.page.locator('[data-testid="upload-success"]').waitFor({
      state: 'visible',
      timeout: 5000
    });
  }

  async waitForUploadError() {
    await this.page.locator('[data-testid="error-message"]').waitFor({
      state: 'visible',
      timeout: 5000
    });
  }

  async isUploadButtonDisabled() {
    return this.page.locator('button:has-text("Upload")').isDisabled();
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
      id: await this.page.locator('[data-testid="doc-id"]').textContent(),
      fileName: await this.page.locator('[data-testid="file-name"]').textContent(),
      status: await this.page.locator('[data-testid="status"]').textContent(),
      fileSize: await this.page.locator('[data-testid="file-size"]').textContent(),
    };
  }

  /**
   * Wait for status to match expected value (case-insensitive)
   * Polls until status matches or timeout is reached
   */
  async waitForStatus(expectedStatus: string, timeout = 30000) {
    const statusLocator = this.page.locator('[data-testid="status"]');
    await statusLocator.waitFor({ state: 'visible', timeout });
    
    // Poll until status matches (status page auto-refreshes every 2 seconds)
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      const statusText = await statusLocator.textContent();
      if (statusText?.toLowerCase().includes(expectedStatus.toLowerCase())) {
        return;
      }
      await this.page.waitForTimeout(1000); // Wait 1 second before checking again
    }
    
    // Final check
    const finalStatus = await statusLocator.textContent();
    if (!finalStatus?.toLowerCase().includes(expectedStatus.toLowerCase())) {
      throw new Error(`Expected status "${expectedStatus}" but got "${finalStatus}" after ${timeout}ms`);
    }
  }

  async hasErrorMessage() {
    return this.page.locator('[data-testid="error-message"]').isVisible();
  }

  /**
   * Click "Upload Another Document" button to navigate back to upload page
   */
  async clickUploadAnotherDocument() {
    await this.page.click('button:has-text("Upload Another Document")');
  }
}
