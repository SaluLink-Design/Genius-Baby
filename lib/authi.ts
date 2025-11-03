import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export interface Condition {
  condition: string;
  icdCode: string;
  icdDescription: string;
}

export interface DiagnosticProcedure {
  description: string;
  code: string;
  numberCovered: string;
}

export interface ManagementProcedure {
  description: string;
  code: string;
  numberCovered: string;
  specialistsPerYear?: string;
}

export interface Treatment {
  condition: string;
  diagnostic: DiagnosticProcedure[];
  management: ManagementProcedure[];
}

export interface Medicine {
  condition: string;
  cdaCore: string;
  cdaExecutive: string;
  medicineClass: string;
  activeIngredient: string;
  medicineName: string;
  excludedPlans?: string;
}

const csvDirectory = path.join(process.cwd(), 'public', 'data');

// Helper to read CSV files
function readCSV(filePath: string): any[] {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch (error) {
    console.error(`Error reading CSV file ${filePath}:`, error);
    return [];
  }
}

// Load conditions with ICD codes
export function getConditions(): Condition[] {
  const filePath = path.join(
    process.cwd(),
    'Cardiovascular and Endocrine Conditions.csv'
  );
  const records = readCSV(filePath);
  
  return records.map((record: any) => ({
    condition: record['CHRONIC CONDITIONS'] || '',
    icdCode: record['ICD-C0DE'] || record['ICD-CODE'] || '',
    icdDescription: record['ICD-CODE DESCRIPTION'] || '',
  }));
}

// Get ICD codes for a specific condition
export function getICDCodesForCondition(condition: string): Condition[] {
  const conditions = getConditions();
  return conditions.filter(c => c.condition === condition);
}

// Load treatments (diagnostic and management baskets)
export function getTreatmentsForCondition(condition: string): Treatment | null {
  const filePath = path.join(
    process.cwd(),
    'Cardiovascular and Endocrine Treatments.csv'
  );
  const records = readCSV(filePath);

  const conditionRecords = records.filter(
    (r: any) => r.CONDITION === condition
  );

  if (conditionRecords.length === 0) return null;

  const diagnostic: DiagnosticProcedure[] = [];
  const management: ManagementProcedure[] = [];

  conditionRecords.forEach((record: any) => {
    if (record['DIAGNOSTIC BASKET']) {
      const desc = record['DIAGNOSTIC BASKET'];
      if (desc && desc.trim()) {
        diagnostic.push({
          description: desc,
          code: record['DIAGNOSTIC BASKET.1'] || '',
          numberCovered: record['DIAGNOSTIC BASKET.2'] || '',
        });
      }
    }

    if (record['ONGOING MANAGEMENT BASKET']) {
      const desc = record['ONGOING MANAGEMENT BASKET'];
      if (desc && desc.trim()) {
        management.push({
          description: desc,
          code: record['ONGOING MANAGEMENT BASKET.1'] || '',
          numberCovered: record['ONGOING MANAGEMENT BASKET.2'] || '',
          specialistsPerYear: record['ONGOING MANAGEMENT BASKET.3'] || '',
        });
      }
    }
  });

  return {
    condition,
    diagnostic: diagnostic.filter(d => d.description),
    management: management.filter(m => m.description),
  };
}

// Load medicines for a condition
export function getMedicinesForCondition(condition: string): Medicine[] {
  const filePath = path.join(
    process.cwd(),
    'Cardiovascular and Endocrine Medicine.csv'
  );
  const records = readCSV(filePath);

  const conditionRecords = records.filter(
    (r: any) => r['CHRONIC DISEASE LIST CONDITION'] === condition
  );

  return conditionRecords.map((record: any) => {
    const medicineName = record['MEDICINE NAME AND STRENGTH'] || '';
    const excludedPlans = medicineName.includes('Not available on') 
      ? medicineName.match(/Not available on ([^)]+)/)?.[1] || ''
      : undefined;

    return {
      condition,
      cdaCore: record['CDA FOR CORE, PRIORITY AND SAVER PLANS'] || '',
      cdaExecutive: record['CDA FOR EXECUTIVE AND COMPREHENSIVE PLANS'] || '',
      medicineClass: record['MEDICINE CLASS'] || '',
      activeIngredient: record['ACTIVE INGREDIENT'] || '',
      medicineName: medicineName.split('\n')[0].trim(),
      excludedPlans,
    };
  });
}

// Get all available conditions
export function getAllConditions(): string[] {
  const conditions = getConditions();
  return Array.from(new Set(conditions.map(c => c.condition)));
}

