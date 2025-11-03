'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import WorkflowSteps from '@/components/WorkflowSteps';
import { Case } from '@/lib/types';
import { saveCase, getCases } from '@/lib/caseStorage';
import { exportCaseToPDF } from '@/lib/pdfExport';

export default function Home() {
  const [currentCase, setCurrentCase] = useState<Case | null>(null);
  const [viewMode, setViewMode] = useState<'workflow' | 'cases'>('workflow');
  const [savedCases, setSavedCases] = useState<Case[]>([]);

  useEffect(() => {
    if (viewMode === 'cases') {
      setSavedCases(getCases());
    }
  }, [viewMode]);

  const startNewCase = () => {
    const newCase: Case = {
      id: `case-${Date.now()}`,
      createdAt: new Date(),
      patientNote: '',
    };
    setCurrentCase(newCase);
    setViewMode('workflow');
  };

  const updateCase = (updates: Partial<Case>) => {
    if (currentCase) {
      const updated = { ...currentCase, ...updates };
      setCurrentCase(updated);
    }
  };

  const handleSaveCase = () => {
    if (currentCase && currentCase.confirmedCondition) {
      saveCase(currentCase);
      alert('Case saved successfully!');
      startNewCase();
    }
  };

  const handleExportPDF = () => {
    if (currentCase) {
      exportCaseToPDF(currentCase);
    }
  };

  return (
    <div className="flex h-screen bg-[#F2F2F2]">
      <Sidebar
        onViewCases={() => setViewMode('cases')}
        onNewCase={startNewCase}
      />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-normal">Authi 1.0</div>
              <div className="text-xs text-gray-500">
                Does not submit requests to medical aids
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        {viewMode === 'workflow' && currentCase ? (
          <>
            <WorkflowSteps currentCase={currentCase} updateCase={updateCase} />
            {currentCase.medicationRegistrationNote && (
              <div className="border-t border-gray-200 p-6 bg-white">
                <div className="flex gap-4 justify-end">
                  <button
                    onClick={handleSaveCase}
                    className="px-6 py-2 border-2 border-[#1C1C1C] text-[#1C1C1C] rounded-xl hover:bg-[#1C1C1C] hover:text-white transition-colors"
                  >
                    Save Case
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="px-6 py-2 bg-[#1C1C1C] text-white rounded-xl hover:bg-[#1C1C1C]/90 transition-colors"
                  >
                    Export as PDF
                  </button>
                </div>
              </div>
            )}
          </>
        ) : viewMode === 'cases' ? (
          <div className="flex-1 p-8">
            <h2 className="text-2xl font-semibold mb-6">Saved Cases</h2>
            <div className="space-y-4">
              {savedCases.length === 0 ? (
                <p className="text-gray-500">No cases saved yet.</p>
              ) : (
                savedCases.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    className="bg-white p-6 rounded-xl border border-gray-200"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">
                          {caseItem.confirmedCondition || 'Unnamed Case'}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(caseItem.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => exportCaseToPDF(caseItem)}
                        className="px-4 py-2 bg-[#1C1C1C] text-white rounded-lg hover:bg-[#1C1C1C]/90"
                      >
                        Export PDF
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <button
              onClick={startNewCase}
              className="px-8 py-4 bg-[#1C1C1C] text-white rounded-xl hover:bg-[#1C1C1C]/90 text-lg"
            >
              Start New Case
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

