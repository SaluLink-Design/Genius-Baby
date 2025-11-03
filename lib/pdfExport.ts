import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Case } from './types';

export function exportCaseToPDF(caseData: Case): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('SaluLink Chronic Treatment Claim', margin, yPos);
  yPos += 15;

  // Case ID and Date
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Case ID: ${caseData.id}`, margin, yPos);
  yPos += 5;
  doc.text(`Date: ${new Date(caseData.createdAt).toLocaleDateString()}`, margin, yPos);
  yPos += 10;

  // Patient Note
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Original Patient Note', margin, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const noteLines = doc.splitTextToSize(caseData.patientNote || '', pageWidth - 2 * margin);
  doc.text(noteLines, margin, yPos);
  yPos += noteLines.length * 5 + 10;

  // Confirmed Condition
  if (caseData.confirmedCondition) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Confirmed Condition', margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(caseData.confirmedCondition, margin, yPos);
    yPos += 10;
  }

  // ICD Codes
  if (caseData.selectedICDCodes && caseData.selectedICDCodes.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Selected ICD-10 Codes', margin, yPos);
    yPos += 8;
    
    autoTable(doc, {
      startY: yPos,
      head: [['ICD Code', 'Description']],
      body: caseData.selectedICDCodes.map(icd => [icd.code, icd.description]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9 },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Diagnostic Procedures
  if (caseData.diagnosticProcedures && caseData.diagnosticProcedures.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Diagnostic Basket Procedures', margin, yPos);
    yPos += 8;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Procedure', 'Code', 'Quantity', 'Documentation']],
      body: caseData.diagnosticProcedures.map(proc => [
        proc.description,
        proc.code,
        proc.quantity?.toString() || proc.numberCovered,
        proc.documentation || 'N/A'
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9 },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Management Procedures
  if (caseData.managementProcedures && caseData.managementProcedures.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('5. Ongoing Management Basket Procedures', margin, yPos);
    yPos += 8;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Procedure', 'Code', 'Quantity', 'Documentation']],
      body: caseData.managementProcedures.map(proc => [
        proc.description,
        proc.code,
        proc.quantity?.toString() || proc.numberCovered,
        proc.documentation || 'N/A'
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9 },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Medications
  if (caseData.selectedMedications && caseData.selectedMedications.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('6. Selected Medications', margin, yPos);
    yPos += 8;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Medicine Name', 'Class', 'Active Ingredient', 'CDA Core', 'CDA Executive']],
      body: caseData.selectedMedications.map(med => [
        med.medicineName,
        med.medicineClass,
        med.activeIngredient,
        med.cdaCore,
        med.cdaExecutive
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9 },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Medication Registration Note
  if (caseData.medicationRegistrationNote) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('7. Medication Registration Note', margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const regNoteLines = doc.splitTextToSize(caseData.medicationRegistrationNote, pageWidth - 2 * margin);
    doc.text(regNoteLines, margin, yPos);
  }

  // Save PDF
  doc.save(`salulink-case-${caseData.id}.pdf`);
}

