import Link from 'next/link';

export default function Home() {
  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Document Upload Portal</h1>
      <p>Healthcare document processing system</p>
      <div style={{ marginTop: '2rem' }}>
        <Link href="/upload">
          <button style={{ 
            padding: '1rem 2rem', 
            fontSize: '1rem',
            cursor: 'pointer',
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}>
            Go to Upload
          </button>
        </Link>
      </div>
    </div>
  );
}