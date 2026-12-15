import { NextResponse } from 'next/server';
import { getAdminAuthContext } from '@/lib/authCheck';

export async function GET(request: Request) {
  try {
    const auth = getAdminAuthContext(request);
    if (auth.authenticated) {
      return NextResponse.json({
        authenticated: true,
        scope: auth.scope,
      });
    }

    return NextResponse.json({ authenticated: false }, { status: 401 });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
