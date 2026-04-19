"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";

export default function Navbar({ user }: { user: any }) {
  return (
    <nav className="navbar">
      <Link href="/dashboard" className="logo">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
        </svg>
        DekNek Apps
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'none' }} className="d-md-block">
          Welcome, {user?.name}
        </span>
        <button 
          onClick={() => signOut({ callbackUrl: '/' })} 
          className="btn btn-outline"
          style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
        >
          Sign Out
        </button>
      </div>
      <style jsx>{`
        @media (min-width: 768px) {
          .d-md-block { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
