import Link from 'next/link';

export default function Home() {
  return (
    <main className="container" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px', width: '100%' }}>
        <h1 className="title">Task Management</h1>
        <p className="subtitle">
          A premium, fully functional application featuring secure authentication, 
          a robust backend, and seamless database integration.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2.5rem' }}>
          <Link href="/login" className="btn btn-outline">
            Sign In
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Get Started
          </Link>
        </div>
      </div>
    </main>
  );
}
