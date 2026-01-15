import { NextApiRequest, NextApiResponse } from 'next';
import { documents } from '../../../lib/storage';

interface StatusResponse {
  id: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadedAt: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StatusResponse | { error: string }>
) {
  // Only accept GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      error: 'Method not allowed' 
    });
  }

  // Extract document ID from query params
  const { id } = req.query;
  const documentId = Array.isArray(id) ? id[0] : id;

  // Validate document ID provided
  if (!documentId) {
    return res.status(400).json({ 
      error: 'Document ID is required' 
    });
  }

  // Retrieve document from storage
  const doc = documents.get(documentId);
  
  // Handle document not found
  if (!doc) {
    return res.status(404).json({ 
      error: 'Document not found' 
    });
  }
  
  // Return document status
  return res.status(200).json({
    id: doc.id,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    status: doc.status,
    uploadedAt: doc.uploadedAt,
  });
}