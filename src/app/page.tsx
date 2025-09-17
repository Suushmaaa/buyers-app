// src/app/page.tsx
'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export default function Home() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '18px' }}>Loading...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="main-content">
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#333', marginBottom: '20px' }}>
            Buyer Leads App
          </h1>
          <p style={{ fontSize: '20px', color: '#666', marginBottom: '40px' }}>
            Manage your buyer leads efficiently
          </p>
          <Link href="/auth/signin" className="btn" style={{ fontSize: '18px', padding: '15px 30px' }}>
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <h1 style={{ fontSize: '24px', fontWeight: '600' }}>Buyer Leads</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <span style={{ color: '#666' }}>
                Welcome, {session.user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="btn btn-red"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="main-content">
        <div className="container">
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#333', marginBottom: '40px' }}>
              Dashboard
            </h2>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/buyers" className="btn" style={{ fontSize: '16px', padding: '12px 24px' }}>
                View All Buyers
              </Link>
              <Link href="/buyers/new" className="btn btn-green" style={{ fontSize: '16px', padding: '12px 24px' }}>
                Add New Buyer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}