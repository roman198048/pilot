// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { login, createToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { t } from '@/i18n/t';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = schema.parse(body);

    const user = await login(email, password);
    if (!user) {
      return NextResponse.json(
        { error: t('auth.invalid') },
        { status: 401 }
      );
    }

    const token = createToken(user);
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 дней
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: t('api.invalidRequest') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: t('api.serverError') },
      { status: 500 }
    );
  }
}

