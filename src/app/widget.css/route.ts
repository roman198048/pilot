// src/app/widget.css/route.ts
import { NextResponse } from 'next/server';

const widgetCSS = `
/* Виджет уже встроен в widget.js, этот файл для дополнительных стилей если нужно */
`;

export async function GET() {
  return new NextResponse(widgetCSS, {
    headers: {
      'Content-Type': 'text/css',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

