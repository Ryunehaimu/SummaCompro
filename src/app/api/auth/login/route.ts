import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { signIn } from '@/auth';
import { loginSchema } from '@/lib/validations';
import { apiHandler } from '@/lib/api-handler';

// 🔒 SECURITY: Simple in-memory rate limiter (replace with Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (record.count >= MAX_ATTEMPTS) return true;

  record.count++;
  return false;
}

export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    // 🔒 SECURITY: Rate limiting by IP address
    const ip = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const rawBody = await request.json();

    // 🔒 SECURITY: Zod validation before touching the database
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Use NextAuth signIn from the client.' }, { status: 405 });
  });
}
