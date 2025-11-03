import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const condition = searchParams.get('condition');

    if (!condition) {
      return NextResponse.json(
        { error: 'Condition parameter is required' },
        { status: 400 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      'Cardiovascular and Endocrine Medicine.csv'
    );
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const conditionRecords = records.filter(
      (r: any) => r['CHRONIC DISEASE LIST CONDITION'] === condition
    );

    const medicines = conditionRecords.map((record: any) => {
      const medicineName = record['MEDICINE NAME AND STRENGTH'] || '';
      const excludedMatch = medicineName.match(/\(Not available on ([^)]+)\)/);
      const excludedPlans = excludedMatch ? excludedMatch[1] : undefined;
      const cleanName = medicineName.split('\n')[0].split('(')[0].trim();

      return {
        condition,
        cdaCore: record['CDA FOR CORE, PRIORITY AND SAVER PLANS'] || '',
        cdaExecutive: record['CDA FOR EXECUTIVE AND COMPREHENSIVE PLANS'] || '',
        medicineClass: record['MEDICINE CLASS'] || '',
        activeIngredient: record['ACTIVE INGREDIENT'] || '',
        medicineName: cleanName,
        excludedPlans,
      };
    });

    return NextResponse.json(medicines);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to load medicines' },
      { status: 500 }
    );
  }
}

