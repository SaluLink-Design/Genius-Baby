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
      'Cardiovascular and Endocrine Treatments.csv'
    );
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    // Parse CSV - skip header rows (first 2 rows are headers)
    const records = parse(fileContent, {
      skip_empty_lines: true,
      trim: true,
      from_line: 3, // Start from line 3 (skip header rows)
    });

    // Column mapping: CONDITION, DIAG_DESC, DIAG_CODE, DIAG_NUM, MGMT_DESC, MGMT_CODE, MGMT_NUM, MGMT_SPEC
    const conditionRecords = records.filter(
      (r: any[]) => r[0] === condition
    );

    if (conditionRecords.length === 0) {
      return NextResponse.json({ diagnostic: [], management: [] });
    }

    const diagnostic: any[] = [];
    const management: any[] = [];

    conditionRecords.forEach((record: any[]) => {
      // Diagnostic basket: columns 1, 2, 3 (0-indexed: 1, 2, 3)
      const diagDesc = record[1] || '';
      const diagCode = record[2] || '';
      const diagNum = record[3] || '';

      if (diagDesc && diagDesc.trim() && diagDesc !== condition) {
        diagnostic.push({
          description: diagDesc,
          code: diagCode,
          numberCovered: diagNum,
        });
      }

      // Management basket: columns 4, 5, 6, 7 (0-indexed: 4, 5, 6, 7)
      const mgmtDesc = record[4] || '';
      const mgmtCode = record[5] || '';
      const mgmtNum = record[6] || '';
      const mgmtSpec = record[7] || '';

      if (mgmtDesc && mgmtDesc.trim() && mgmtDesc !== condition) {
        management.push({
          description: mgmtDesc,
          code: mgmtCode,
          numberCovered: mgmtNum,
          specialistsPerYear: mgmtSpec,
        });
      }
    });

    // Remove duplicates
    const uniqueDiagnostic = diagnostic.filter((item, index, self) =>
      index === self.findIndex((t) => t.description === item.description)
    );
    const uniqueManagement = management.filter((item, index, self) =>
      index === self.findIndex((t) => t.description === item.description)
    );

    return NextResponse.json({
      diagnostic: uniqueDiagnostic,
      management: uniqueManagement,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to load treatments' },
      { status: 500 }
    );
  }
}

