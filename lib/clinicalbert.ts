// ClinicalBERT condition detection keywords
// These would be enhanced with actual ClinicalBERT outputs, but for now we'll use pattern matching

const conditionKeywords: Record<string, string[]> = {
  'Cardiac Failure': [
    'heart failure', 'cardiac failure', 'congestive heart failure',
    'chf', 'left ventricular failure', 'cardiac decompensation',
    'cardiomyopathy', 'reduced ejection fraction'
  ],
  'Hypertension': [
    'hypertension', 'high blood pressure', 'htn', 'elevated bp',
    'hypertensive', 'blood pressure elevated'
  ],
  'Diabetes Insipidus': [
    'diabetes insipidus', 'di', 'polyuria', 'polydipsia',
    'nephrogenic diabetes insipidus'
  ],
  'Diabetes Mellitus Type 1': [
    'type 1 diabetes', 't1dm', 'insulin dependent diabetes',
    'diabetes type 1', 'iddm', 'type i diabetes'
  ],
  'Diabetes Mellitus Type 2': [
    'type 2 diabetes', 't2dm', 'non-insulin dependent diabetes',
    'diabetes type 2', 'niddm', 'type ii diabetes', 'adult onset diabetes'
  ],
};

export interface DetectedCondition {
  condition: string;
  confidence: number;
  matchedKeywords: string[];
}

export async function detectConditionsFromNote(
  note: string,
  clinicalBertResults?: any
): Promise<DetectedCondition[]> {
  const lowerNote = note.toLowerCase();
  const detected: DetectedCondition[] = [];

  for (const [condition, keywords] of Object.entries(conditionKeywords)) {
    const matched: string[] = [];
    for (const keyword of keywords) {
      if (lowerNote.includes(keyword.toLowerCase())) {
        matched.push(keyword);
      }
    }

    if (matched.length > 0) {
      // Calculate confidence based on number of matched keywords
      const confidence = Math.min(0.7 + (matched.length * 0.1), 0.95);
      detected.push({
        condition,
        confidence,
        matchedKeywords: matched,
      });
    }
  }

  // Sort by confidence (highest first)
  return detected.sort((a, b) => b.confidence - a.confidence);
}

