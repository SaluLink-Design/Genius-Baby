export interface Case {
  id: string;
  createdAt: Date;
  patientNote: string;
  confirmedCondition?: string;
  selectedICDCodes?: Array<{
    code: string;
    description: string;
  }>;
  diagnosticProcedures?: Array<{
    description: string;
    code: string;
    numberCovered: string;
    quantity?: number;
    documentation?: string;
    attachments?: File[];
  }>;
  managementProcedures?: Array<{
    description: string;
    code: string;
    numberCovered: string;
    quantity?: number;
    documentation?: string;
    attachments?: File[];
  }>;
  selectedMedications?: Array<{
    medicineName: string;
    medicineClass: string;
    activeIngredient: string;
    cdaCore: string;
    cdaExecutive: string;
  }>;
  medicationRegistrationNote?: string;
}

export type WorkflowStep = 
  | 'note-input'
  | 'condition-confirmation'
  | 'icd-selection'
  | 'diagnostic-basket'
  | 'management-basket'
  | 'treatment-documentation'
  | 'medication-selection'
  | 'medication-registration'
  | 'claim-compilation';

