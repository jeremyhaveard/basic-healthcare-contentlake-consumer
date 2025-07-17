// constants/document-types.ts
export const DOCUMENT_TYPES = {
  LAB_REPORT: 'lab-report',
  MEDICAL_IMAGE: 'medical-image',
  PATIENT_RECORD: 'patient-record',
  PRESCRIPTION: 'prescription',
  DISCHARGE_SUMMARY: 'discharge-summary',
  INSURANCE_DOCUMENT: 'insurance-document',
} as const;

export const DOCUMENT_TYPE_LABELS = {
  [DOCUMENT_TYPES.LAB_REPORT]: 'Lab Report',
  [DOCUMENT_TYPES.MEDICAL_IMAGE]: 'Medical Image',
  [DOCUMENT_TYPES.PATIENT_RECORD]: 'Patient Record',
  [DOCUMENT_TYPES.PRESCRIPTION]: 'Prescription',
  [DOCUMENT_TYPES.DISCHARGE_SUMMARY]: 'Discharge Summary',
  [DOCUMENT_TYPES.INSURANCE_DOCUMENT]: 'Insurance Document',
} as const;

export const ACCEPTED_FILE_TYPES = [
  '.pdf',
  '.docx',
  '.jpg',
  '.jpeg',
  '.png',
  '.dcm',
] as const;

export const MAX_FILE_SIZE = {
  AZURE: 100 * 1024 * 1024, // 100MB
  API: 50 * 1024 * 1024,    // 50MB
} as const;
