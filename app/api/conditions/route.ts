import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export async function GET() {
  try {
    const filePath = path.join(
      process.cwd(),
      'Cardiovascular and Endocrine Conditions.csv'
    );
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const conditions = records.map((record: any) => ({
      condition: record['CHRONIC CONDITIONS'] || '',
      icdCode: record['ICD-C0DE'] || record['ICD-CODE'] || '',
      icdDescription: record['ICD-CODE DESCRIPTION'] || '',
    }));

    return NextResponse.json(conditions);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to load conditions' },
      { status: 500 }
    );
  }
}

