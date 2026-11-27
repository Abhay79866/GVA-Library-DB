import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const rulesPath = path.join(process.cwd(), 'firestore.rules');
    const rules = await readFile(rulesPath, 'utf8');
    return new NextResponse(rules, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Could not read firestore.rules from project root.' },
      { status: 500 }
    );
  }
}
