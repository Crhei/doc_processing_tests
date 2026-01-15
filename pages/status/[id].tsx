import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DocumentStatus {
  id: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadedAt: string;
}

export default function Status() {
  const router = useRouter();
  const { id } = router.query;
  const [status, setStatus] = useState<DocumentStatus | null>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchStatus = async () => {
      try {
        const response = await fetch(`/api/status/${id}`);
        const data = await response.json();

        if (response.ok) {
          setStatus(data);
          setError('');
          
          // Poll for updates if still processing
          if (data.status === 'processing' || data.status === 'uploaded') {
            setTimeout(fetchStatus, 2000);
          }
        } else {
          setError(data.error || 'Failed to fetch status');
        }
      } catch (err) {
        setError('Failed to fetch status');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h1>Loading...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h1>Error</h1>
        <p data-testid="error-message" style={{ color: '#c00' }}>{error}</p>
        <Link href="/upload">
          <button style={{
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
          }}>
            Back to Upload
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Document Status</h1>
      
      {status && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Document ID:</strong>
            <br />
            <span data-testid="doc-id">{status.id}</span>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <strong>File Name:</strong>
            <br />
            <span data-testid="file-name">{status.fileName}</span>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <strong>File Size:</strong>
            <br />
            <span data-testid="file-size">
              {(status.fileSize / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <strong>Status:</strong>
            <br />
            <span 
              data-testid="status"
              style={{
                padding: '0.25rem 0.75rem',
                borderRadius: '3px',
                backgroundColor: 
                  status.status === 'completed' ? '#efe' :
                  status.status === 'failed' ? '#fee' :
                  '#ffc',
                color:
                  status.status === 'completed' ? '#050' :
                  status.status === 'failed' ? '#c00' :
                  '#660',
              }}
            >
              {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
            </span>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <strong>Uploaded At:</strong>
            <br />
            {new Date(status.uploadedAt).toLocaleString()}
          </div>
        </div>
      )}
      
      <Link href="/upload">
        <button style={{
          marginTop: '2rem',
          padding: '0.75rem 1.5rem',
          cursor: 'pointer',
          backgroundColor: '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
        }}>
          Upload Another Document
        </button>
      </Link>
    </div>
  );
}