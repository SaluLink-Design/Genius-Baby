import { Case } from './types';

// In-memory storage (in production, use a database)
let cases: Case[] = [];

export function saveCase(caseData: Case): void {
  cases.push(caseData);
  // Also save to localStorage for persistence
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('cases');
    const storedCases = stored ? JSON.parse(stored) : [];
    storedCases.push(caseData);
    localStorage.setItem('cases', JSON.stringify(storedCases));
  }
}

export function getCases(): Case[] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('cases');
    if (stored) {
      return JSON.parse(stored);
    }
  }
  return cases;
}

export function getCaseById(id: string): Case | undefined {
  const allCases = getCases();
  return allCases.find(c => c.id === id);
}

export function deleteCase(id: string): void {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('cases');
    if (stored) {
      const cases = JSON.parse(stored);
      const filtered = cases.filter((c: Case) => c.id !== id);
      localStorage.setItem('cases', JSON.stringify(filtered));
    }
  }
}

