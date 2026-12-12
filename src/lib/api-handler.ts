import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * 🔒 SECURITY: Wraps an API handler with safe, generic error responses.
 * Prevents stack traces and server internals from leaking to the client.
 */
export async function apiHandler(
  request: NextRequest,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    return await handler();
  } catch (error) {
    // 🔒 SECURITY: Log full error server-side ONLY (redact any sensitive fields)
    const safeLog = {
      timestamp: new Date().toISOString(),
      method: request.method,
      path: request.nextUrl.pathname,
      // Deliberately NOT logging request body or headers to avoid capturing PII/tokens
    };
    console.error('[API Error]', safeLog, error instanceof Error ? error.message : 'Unknown error');

    // 🔒 SECURITY: Return generic message — no stack trace, no internal paths
    return NextResponse.json(
      { error: 'An unexpected server error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}
