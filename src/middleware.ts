// src/middleware.ts
import { withAuth } from 'next-auth/middleware';

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to auth pages
        if (req.nextUrl.pathname.startsWith('/auth/')) {
          return true;
        }
        // For protected routes, check if user is authenticated
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    '/buyers/:path*',
    '/api/buyers/:path*',
    // Don't protect auth pages and static files
    '/((?!api/auth|auth|_next/static|_next/image|favicon.ico).*)',
  ],
};