import { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import { documents, Document } from '../../lib/storage';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface UploadResponse {
  success: boolean;
  documentId?: string;
  status?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<UploadResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Method not allowed' 
    });
  }

  const form = formidable({
    maxFileSize: 5 * 1024 * 1024, // 5MB
    uploadDir: '/tmp',
    keepExtensions: true,
  });

  // Use callback-based parsing to catch errors properly
  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('Formidable parse error:', err);
      
      // Check if it's a file size error
      if (err.code === 1009 || err.message?.includes('maxFileSize')) {
        return res.status(400).json({
          success: false,
          error: 'File size exceeds 5MB limit.'
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'Upload failed. Please try again.'
      });
    }

    try {
      const file = Array.isArray(files.document) 
        ? files.document[0] 
        : files.document;
      
      if (!file) {
        return res.status(400).json({
          success: false,
          error: 'No file provided. Please upload a document.'
        });
      }

      const fileName = file.originalFilename || 'unknown';
      const fileSize = file.size;
      const mimeType = file.mimetype || '';
      
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'image/png',
        'image/jpeg'
      ];
      
      if (!allowedTypes.includes(mimeType)) {
        return res.status(400).json({
          success: false,
          error: 'Only PDF, PNG, and JPEG files are supported.'
        });
      }
      
      // Double-check file size
      if (fileSize > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: 'File size exceeds 5MB limit.'
        });
      }
      
      // Validate empty file
      if (fileSize === 0) {
        return res.status(400).json({
          success: false,
          error: 'Cannot upload empty file.'
        });
      }
      
      const documentId = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Store document BEFORE sending response
      const document: Document = {
        id: documentId,
        fileName,
        fileSize,
        status: 'uploaded',
        uploadedAt: new Date().toISOString(),
      };
      
      documents.set(documentId, document);
      
      // Simulate async processing
      setTimeout(() => {
        const doc = documents.get(documentId);
        if (doc) {
          doc.status = 'processing';
          
          setTimeout(() => {
            const processingDoc = documents.get(documentId);
            if (processingDoc) {
              processingDoc.status = 'completed';
            }
          }, 2000);
        }
      }, 500);
      
      return res.status(200).json({
        success: true,
        documentId,
        status: 'uploaded',
      });
      
    } catch (error: any) {
      console.error('Processing error:', error);
      return res.status(500).json({
        success: false,
        error: 'Upload failed. Please try again.'
      });
    }
  });
}