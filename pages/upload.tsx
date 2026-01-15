import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const [documentId, setDocumentId] = useState<string>('');
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setDocumentId('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('document', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setDocumentId(data.documentId);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Upload Document</h1>
      
      <div style={{ marginTop: '2rem' }}>
        <input
          type="file"
          onChange={handleFileChange}
          accept=".pdf,.png,.jpg,.jpeg"
          style={{ marginBottom: '1rem', display: 'block' }}
          disabled={uploading}
        />
        
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            cursor: !file || uploading ? 'not-allowed' : 'pointer',
            backgroundColor: !file || uploading ? '#ccc' : '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            position: 'relative',
          }}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {/* Loading spinner - THIS IS THE KEY PART */}
      {uploading && (
        <div 
          data-testid="upload-spinner" 
          style={{ 
            marginTop: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <div style={{
            width: '20px',
            height: '20px',
            border: '3px solid #f3f3f3',
            borderTop: '3px solid #0070f3',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <span>Uploading your document...</span>
          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {error && (
        <div 
          data-testid="error-message"
          style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            backgroundColor: '#fee', 
            color: '#c00',
            borderRadius: '5px'
          }}
        >
          {error}
        </div>
      )}

      {documentId && !uploading && (
        <div 
          data-testid="upload-success"
          style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            backgroundColor: '#efe', 
            color: '#050',
            borderRadius: '5px'
          }}
        >
          <p>Upload successful!</p>
          <p data-testid="document-id">Document ID: {documentId}</p>
          <p data-testid="status">Status: Processing</p>
          
          <button
            onClick={() => router.push(`/status/${documentId}`)}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              backgroundColor: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
            }}
          >
            View Status
          </button>
          
          <button
            onClick={() => {
              setFile(null);
              setDocumentId('');
              setError('');
            }}
            style={{
              marginTop: '1rem',
              marginLeft: '1rem',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              backgroundColor: '#666',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
            }}
          >
            Upload Another
          </button>
        </div>
      )}
    </div>
  );
}