import { NextRequest, NextResponse } from 'next/server';
import { analyzeCodebase } from '@/lib/analysis/analyzer';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { files, projectName, languages } = body;

    if (!files || typeof files !== 'object') {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const fileCount = Object.keys(files).length;
    if (fileCount === 0) {
      return NextResponse.json({ error: 'No files to analyze' }, { status: 400 });
    }

    if (fileCount > 2000) {
      return NextResponse.json({ error: 'Too many files. Maximum 2000 files supported.' }, { status: 400 });
    }

    const result = await analyzeCodebase(files, projectName || 'Analyzed Project', languages || {});

    return NextResponse.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
