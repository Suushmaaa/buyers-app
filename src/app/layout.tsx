// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import AuthProvider from '@/components/auth/auth-provider';

export const metadata: Metadata = {
  title: 'Buyer Leads App',
  description: 'Manage your buyer leads efficiently',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}