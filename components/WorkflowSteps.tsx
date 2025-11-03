'use client';

import { useState } from 'react';
import { Case, WorkflowStep } from '@/lib/types';
import { detectConditionsFromNote } from '@/lib/clinicalbert';

interface WorkflowStepsProps {
  currentCase: Case;
  updateCase: (updates: Partial<Case>) => void;
}

export default function WorkflowSteps({ currentCase, updateCase }: WorkflowStepsProps) {
  const [step, setStep] = useState<WorkflowStep>('note-input');
  const [patientNote, setPatientNote] = useState(currentCase.patientNote || '');
  const [detectedConditions, setDetectedConditions] = useState<Array<{ condition: string; confidence: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [icdCodes, setIcdCodes] = useState<Array<{ code: string; description: string }>>([]);
  const [selectedICDs, setSelectedICDs] = useState<string[]>([]);
  const [treatments, setTreatments] = useState<any>(null);
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<string[]>([]);
  const [selectedManagement, setSelectedManagement] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedMedicines, setSelectedMedicines] = useState<string[]>([]);
  const [medicationNote, setMedicationNote] = useState('');

  // Step 1: Analyze note
  const handleAnalyze = async () => {
    if (!patientNote.trim()) return;
    
    setLoading(true);
    try {
      // Call ClinicalBERT API
      const response = await fetch('/api/clinicalbert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs: patientNote }),
      });
      
      const clinicalBertData = await response.json();
      
      // Detect conditions
      const detected = await detectConditionsFromNote(patientNote, clinicalBertData);
      setDetectedConditions(detected);
      updateCase({ patientNote });
      setStep('condition-confirmation');
    } catch (error) {
      console.error('Error analyzing note:', error);
      alert('Failed to analyze note. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Confirm condition
  const handleConfirmCondition = async (condition: string) => {
    updateCase({ confirmedCondition: condition });
    try {
      const response = await fetch('/api/conditions');
      const allConditions = await response.json();
      const codes = allConditions.filter((c: any) => c.condition === condition);
      setIcdCodes(codes);
      setStep('icd-selection');
    } catch (error) {
      console.error('Error loading ICD codes:', error);
      alert('Failed to load ICD codes');
    }
  };

  // Step 3: Select ICD codes
  const handleConfirmICDs = async () => {
    const selected = icdCodes.filter((_, idx) => selectedICDs.includes(idx.toString()));
    updateCase({ selectedICDCodes: selected });
    try {
      const response = await fetch(`/api/treatments?condition=${encodeURIComponent(currentCase.confirmedCondition!)}`);
      const treatmentData = await response.json();
      setTreatments(treatmentData);
      setStep('diagnostic-basket');
    } catch (error) {
      console.error('Error loading treatments:', error);
      alert('Failed to load treatments');
    }
  };

  // Step 4: Diagnostic basket
  const handleConfirmDiagnostic = () => {
    const selected = treatments.diagnostic.filter((_: any, idx: number) => 
      selectedDiagnostic.includes(idx.toString())
    ).map((proc: any, idx: number) => ({
      ...proc,
      quantity: parseInt(proc.numberCovered) || 1,
    }));
    updateCase({ diagnosticProcedures: selected });
    setStep('management-basket');
  };

  // Step 5: Management basket
  const handleConfirmManagement = async () => {
    const selected = treatments.management.filter((_: any, idx: number) => 
      selectedManagement.includes(idx.toString())
    ).map((proc: any, idx: number) => ({
      ...proc,
      quantity: parseInt(proc.numberCovered) || 1,
    }));
    updateCase({ managementProcedures: selected });
    try {
      const response = await fetch(`/api/medicines?condition=${encodeURIComponent(currentCase.confirmedCondition!)}`);
      const meds = await response.json();
      setMedicines(meds);
      setStep('medication-selection');
    } catch (error) {
      console.error('Error loading medicines:', error);
      alert('Failed to load medicines');
    }
  };

  // Step 6: Medication selection
  const handleConfirmMedications = () => {
    const selected = medicines.filter((_, idx) => 
      selectedMedicines.includes(idx.toString())
    ).map((med: any) => ({
      medicineName: med.medicineName,
      medicineClass: med.medicineClass,
      activeIngredient: med.activeIngredient,
      cdaCore: med.cdaCore,
      cdaExecutive: med.cdaExecutive,
    }));
    updateCase({ selectedMedications: selected });
    setStep('medication-registration');
  };

  // Step 7: Medication registration
  const handleConfirmRegistration = () => {
    updateCase({ medicationRegistrationNote: medicationNote });
    setStep('claim-compilation');
  };

  return (
    <div className="flex-1 p-8">
      {/* Step 1: Note Input */}
      {step === 'note-input' && (
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Patient Notes</h2>
            <p className="text-gray-600">Enter or paste the clinical note below</p>
          </div>
          <textarea
            value={patientNote}
            onChange={(e) => setPatientNote(e.target.value)}
            className="w-full h-48 p-4 border border-gray-300 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-[#1C1C1C]"
            placeholder="Enter patient clinical notes here..."
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !patientNote.trim()}
            className="mt-4 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Analyzing...' : 'Analyse'}
          </button>
        </div>
      )}

      {/* Step 2: Condition Confirmation */}
      {step === 'condition-confirmation' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Detected Conditions</h2>
          <div className="space-y-3">
            {detectedConditions.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleConfirmCondition(item.condition)}
                className="w-full p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#1C1C1C] text-left"
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{item.condition}</span>
                  <span className="text-sm text-gray-500">
                    {(item.confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: ICD Code Selection */}
      {step === 'icd-selection' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Select ICD-10 Codes</h2>
          <div className="space-y-2">
            {icdCodes.map((icd, idx) => (
              <label
                key={idx}
                className="flex items-start p-4 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-[#1C1C1C]"
              >
                <input
                  type="checkbox"
                  checked={selectedICDs.includes(idx.toString())}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedICDs([...selectedICDs, idx.toString()]);
                    } else {
                      setSelectedICDs(selectedICDs.filter(i => i !== idx.toString()));
                    }
                  }}
                  className="mt-1 mr-3"
                />
                <div className="flex-1">
                  <span className="font-medium">{icd.code}</span>
                  <p className="text-sm text-gray-600 mt-1">{icd.description}</p>
                </div>
              </label>
            ))}
          </div>
          <button
            onClick={handleConfirmICDs}
            disabled={selectedICDs.length === 0}
            className="mt-6 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm ICD Codes
          </button>
        </div>
      )}

      {/* Step 4: Diagnostic Basket */}
      {step === 'diagnostic-basket' && treatments && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Diagnostic Basket</h2>
          <div className="space-y-3">
            {treatments.diagnostic.map((proc: any, idx: number) => (
              <label
                key={idx}
                className="flex items-start p-4 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-[#1C1C1C]"
              >
                <input
                  type="checkbox"
                  checked={selectedDiagnostic.includes(idx.toString())}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedDiagnostic([...selectedDiagnostic, idx.toString()]);
                    } else {
                      setSelectedDiagnostic(selectedDiagnostic.filter(i => i !== idx.toString()));
                    }
                  }}
                  className="mt-1 mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">{proc.description}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Code: {proc.code} | Covered: {proc.numberCovered}
                  </div>
                </div>
              </label>
            ))}
          </div>
          <button
            onClick={handleConfirmDiagnostic}
            disabled={selectedDiagnostic.length === 0}
            className="mt-6 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Diagnostic Procedures
          </button>
        </div>
      )}

      {/* Step 5: Management Basket */}
      {step === 'management-basket' && treatments && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Ongoing Management Basket</h2>
          <div className="space-y-3">
            {treatments.management.map((proc: any, idx: number) => (
              <label
                key={idx}
                className="flex items-start p-4 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-[#1C1C1C]"
              >
                <input
                  type="checkbox"
                  checked={selectedManagement.includes(idx.toString())}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedManagement([...selectedManagement, idx.toString()]);
                    } else {
                      setSelectedManagement(selectedManagement.filter(i => i !== idx.toString()));
                    }
                  }}
                  className="mt-1 mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">{proc.description}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Code: {proc.code} | Covered: {proc.numberCovered}
                    {proc.specialistsPerYear && ` | Specialists/year: ${proc.specialistsPerYear}`}
                  </div>
                </div>
              </label>
            ))}
          </div>
          <button
            onClick={handleConfirmManagement}
            disabled={selectedManagement.length === 0}
            className="mt-6 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Management Procedures
          </button>
        </div>
      )}

      {/* Step 6: Medication Selection */}
      {step === 'medication-selection' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Select Medications</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {medicines.map((med, idx) => (
              <label
                key={idx}
                className={`flex items-start p-4 border-2 rounded-xl cursor-pointer ${
                  med.excludedPlans
                    ? 'bg-gray-100 border-gray-300 opacity-60'
                    : 'bg-white border-gray-200 hover:border-[#1C1C1C]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedMedicines.includes(idx.toString())}
                  onChange={(e) => {
                    if (med.excludedPlans) return;
                    if (e.target.checked) {
                      setSelectedMedicines([...selectedMedicines, idx.toString()]);
                    } else {
                      setSelectedMedicines(selectedMedicines.filter(i => i !== idx.toString()));
                    }
                  }}
                  disabled={!!med.excludedPlans}
                  className="mt-1 mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">{med.medicineName}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Class: {med.medicineClass} | Active: {med.activeIngredient}
                  </div>
                  <div className="text-sm text-gray-600">
                    CDA Core/Priority/Saver: {med.cdaCore} | CDA Executive/Comprehensive: {med.cdaExecutive}
                  </div>
                  {med.excludedPlans && (
                    <div className="text-xs text-red-600 mt-1">
                      Not available on {med.excludedPlans}
                    </div>
                  )}
                </div>
              </label>
            ))}
          </div>
          <button
            onClick={handleConfirmMedications}
            disabled={selectedMedicines.length === 0}
            className="mt-6 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Medications
          </button>
        </div>
      )}

      {/* Step 7: Medication Registration */}
      {step === 'medication-registration' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Chronic Medication Registration</h2>
          <textarea
            value={medicationNote}
            onChange={(e) => setMedicationNote(e.target.value)}
            className="w-full h-48 p-4 border border-gray-300 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-[#1C1C1C]"
            placeholder="Enter registration note for chronic medication..."
          />
          <button
            onClick={handleConfirmRegistration}
            disabled={!medicationNote.trim()}
            className="mt-4 bg-[#1C1C1C] text-white px-8 py-3 rounded-xl hover:bg-[#1C1C1C]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Registration
          </button>
        </div>
      )}

      {/* Step 8: Claim Compilation */}
      {step === 'claim-compilation' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Claim Summary</h2>
          <div className="bg-white p-6 rounded-xl space-y-4">
            <div>
              <h3 className="font-semibold">Condition:</h3>
              <p>{currentCase.confirmedCondition}</p>
            </div>
            <div>
              <h3 className="font-semibold">ICD Codes:</h3>
              <p>{currentCase.selectedICDCodes?.map(icd => icd.code).join(', ')}</p>
            </div>
            <div>
              <h3 className="font-semibold">Diagnostic Procedures:</h3>
              <p>{currentCase.diagnosticProcedures?.length || 0} selected</p>
            </div>
            <div>
              <h3 className="font-semibold">Management Procedures:</h3>
              <p>{currentCase.managementProcedures?.length || 0} selected</p>
            </div>
            <div>
              <h3 className="font-semibold">Medications:</h3>
              <p>{currentCase.selectedMedications?.length || 0} selected</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

