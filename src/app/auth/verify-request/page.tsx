// src/app/auth/verify-request/page.tsx
export default function VerifyRequest() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '20px' }}>
      <div style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <div style={{ marginBottom: '30px' }}>
          <div style={{ width: '60px', height: '60px', margin: '0 auto 20px', background: '#007bff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontSize: '24px' }}>📧</span>
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', marginBottom: '10px' }}>
            Check your email
          </h2>
          <p style={{ color: '#666', fontSize: '16px', marginBottom: '30px' }}>
            We sent you a sign-in link. Be sure to check your spam folder.
          </p>
          <a
            href="/auth/signin"
            style={{ color: '#007bff', textDecoration: 'none', fontSize: '16px' }}
          >
            ← Back to sign in
          </a>
        </div>
      </div>
    </div>
  );
}