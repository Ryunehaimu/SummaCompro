import { handlers } from '@/auth';

// 🔒 SECURITY: NextAuth handles CSRF protection automatically for all auth routes
export const { GET, POST } = handlers;
