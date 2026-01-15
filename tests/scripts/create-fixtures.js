// tests/scripts/create-fixtures.js
// Script to create test fixture files for automated tests
//
// Usage: node tests/scripts/create-fixtures.js
//
// This script generates test fixture files needed for API and E2E tests:
// - sample.pdf: A minimal valid PDF file (< 5MB) for testing successful uploads
// - large-file.pdf: A PDF file > 5MB for testing file size validation
//
// Note: PNG and JPEG files need to be created/downloaded manually as they
// require proper binary encoding that's difficult to generate programmatically.

const fs = require('fs');
const path = require('path');

// Target fixtures directory
const fixturesDir = path.join(__dirname, '../tests/fixtures');

/**
 * Ensures the fixtures directory exists, creates it if it doesn't
 */
function ensureFixturesDir() {
  if (!fs.existsSync(fixturesDir)) {
    fs.mkdirSync(fixturesDir, { recursive: true });
    console.log(`Created fixtures directory: ${fixturesDir}`);
  }
}

/**
 * Creates a minimal valid PDF file
 * This is a simplified PDF structure that's valid but minimal in size
 */
function createMinimalPDF(filename) {
  const filePath = path.join(fixturesDir, filename);
  
  // Minimal valid PDF content
  // This creates a PDF with a single page containing minimal content
  const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj
4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Test Document) Tj
ET
endstream
endobj
5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000270 00000 n
0000000366 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
445
%%EOF`;

  fs.writeFileSync(filePath, pdfContent);
  return filePath;
}

/**
 * Creates a large PDF file (> 5MB) for testing file size validation
 * Strategy: Creates a minimal PDF, then pads it with comments to reach > 5MB
 */
function createLargePDF(filename, targetSizeMB = 5.5) {
  const filePath = path.join(fixturesDir, filename);
  
  // Start with minimal PDF
  const basePDF = createMinimalPDF('temp-base.pdf');
  let pdfContent = fs.readFileSync(basePDF, 'utf8');
  
  // Calculate padding needed
  const targetSizeBytes = targetSizeMB * 1024 * 1024; // Convert MB to bytes
  const currentSize = Buffer.byteLength(pdfContent, 'utf8');
  const paddingNeeded = targetSizeBytes - currentSize;
  
  // Add padding using PDF comments (lines starting with %)
  // PDF comments are ignored by parsers, so they're safe to add
  const paddingLines = Math.floor(paddingNeeded / 100); // ~100 bytes per line
  const padding = Array(paddingLines)
    .fill(null)
    .map(() => '%' + 'x'.repeat(98)) // 98 x's + % = ~100 bytes
    .join('\n');
  
  // Insert padding before the EOF marker
  pdfContent = pdfContent.replace(/%%EOF$/, padding + '\n%%EOF');
  
  // Write the large PDF
  fs.writeFileSync(filePath, pdfContent);
  
  // Clean up temporary file
  fs.unlinkSync(basePDF);
  
  // Verify the size
  const actualSize = fs.statSync(filePath).size;
  const actualSizeMB = (actualSize / 1024 / 1024).toFixed(2);
  
  if (actualSize < targetSizeBytes) {
    console.warn(`Warning: ${filename} is ${actualSizeMB}MB, which may be less than expected`);
  }
  
  return filePath;
}

// Main execution
console.log('Creating test fixture files...\n');
ensureFixturesDir();

try {
  // 1. Create sample.pdf (small, valid PDF for successful upload tests)
  const samplePDFPath = createMinimalPDF('sample.pdf');
  const sampleSize = fs.statSync(samplePDFPath).size;
  console.log(`✅ Created sample.pdf (${(sampleSize / 1024).toFixed(2)} KB)`);
  
  // 2. Create large-file.pdf (for testing file size limits)
  const largePDFPath = createLargePDF('large-file.pdf', 5.5);
  const largeSize = fs.statSync(largePDFPath).size;
  console.log(`✅ Created large-file.pdf (${(largeSize / 1024 / 1024).toFixed(2)} MB)`);
  
  console.log('\n⚠️  Manual Steps Required:');
  console.log('   The following files need to be downloaded/created manually:');
  console.log('   - sample.png (small PNG image, < 5MB)');
  console.log('   - sample.jpeg (small JPEG image, < 5MB)');
  console.log('   - large-file.png (PNG image > 5MB)');
  console.log('   - large-file.jpeg (JPEG image > 5MB)');
  console.log('   - unsupported-file.tiff (TIFF file for testing unsupported formats)');
  console.log('\n   Suggested sources:');
  console.log('   - Use image editing tools to create/resize images');
  console.log('   - Download sample images from placeholder services');
  console.log('   - Use online tools to convert/resize existing images');
  
  console.log('\n✅ Fixture file generation complete!');
} catch (error) {
  console.error('❌ Error creating fixture files:', error);
  process.exit(1);
}
