import {
  ACCEPTED_FILE_TYPES,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
  MAX_FILE_SIZE,
} from '../document-types';

describe('Document Types Constants', () => {
  describe('DOCUMENT_TYPES', () => {
    it('should have LAB_REPORT type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('LAB_REPORT');
      expect(DOCUMENT_TYPES.LAB_REPORT).toBe('lab-report');
    });

    it('should have MEDICAL_IMAGE type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('MEDICAL_IMAGE');
      expect(DOCUMENT_TYPES.MEDICAL_IMAGE).toBe('medical-image');
    });

    it('should have PATIENT_RECORD type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('PATIENT_RECORD');
      expect(DOCUMENT_TYPES.PATIENT_RECORD).toBe('patient-record');
    });

    it('should have PRESCRIPTION type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('PRESCRIPTION');
      expect(DOCUMENT_TYPES.PRESCRIPTION).toBe('prescription');
    });

    it('should have DISCHARGE_SUMMARY type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('DISCHARGE_SUMMARY');
      expect(DOCUMENT_TYPES.DISCHARGE_SUMMARY).toBe('discharge-summary');
    });

    it('should have INSURANCE_DOCUMENT type', () => {
      expect(DOCUMENT_TYPES).toHaveProperty('INSURANCE_DOCUMENT');
      expect(DOCUMENT_TYPES.INSURANCE_DOCUMENT).toBe('insurance-document');
    });
  });

  describe('DOCUMENT_TYPE_LABELS', () => {
    it('should have readable labels for all document types', () => {
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.LAB_REPORT]).toBe(
        'Lab Report'
      );
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.MEDICAL_IMAGE]).toBe(
        'Medical Image'
      );
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.PATIENT_RECORD]).toBe(
        'Patient Record'
      );
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.PRESCRIPTION]).toBe(
        'Prescription'
      );
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.DISCHARGE_SUMMARY]).toBe(
        'Discharge Summary'
      );
      expect(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.INSURANCE_DOCUMENT]).toBe(
        'Insurance Document'
      );
    });

    it('should have all document types represented in labels', () => {
      Object.values(DOCUMENT_TYPES).forEach((docType) => {
        expect(DOCUMENT_TYPE_LABELS).toHaveProperty(docType);
      });
    });
  });

  describe('ACCEPTED_FILE_TYPES', () => {
    it('should be an array', () => {
      expect(Array.isArray(ACCEPTED_FILE_TYPES)).toBe(true);
    });

    it('should contain common file types', () => {
      expect(ACCEPTED_FILE_TYPES).toContain('.pdf');
      expect(ACCEPTED_FILE_TYPES).toContain('.docx');
    });

    it('should contain image types', () => {
      expect(ACCEPTED_FILE_TYPES).toContain('.jpg');
      expect(ACCEPTED_FILE_TYPES).toContain('.jpeg');
      expect(ACCEPTED_FILE_TYPES).toContain('.png');
    });

    it('should contain medical image format', () => {
      expect(ACCEPTED_FILE_TYPES).toContain('.dcm');
    });
  });

  describe('MAX_FILE_SIZE', () => {
    it('should have AZURE size limit', () => {
      expect(MAX_FILE_SIZE).toHaveProperty('AZURE');
      expect(typeof MAX_FILE_SIZE.AZURE).toBe('number');
      expect(MAX_FILE_SIZE.AZURE).toBeGreaterThan(0);
    });

    it('should have reasonable file size limits', () => {
      expect(MAX_FILE_SIZE.AZURE).toBeLessThanOrEqual(500 * 1024 * 1024); // Max 500MB
      expect(MAX_FILE_SIZE.AZURE).toBeGreaterThanOrEqual(10 * 1024 * 1024); // Min 10MB
    });
  });

  describe('Constants integrity', () => {
    it('should have all document types as strings', () => {
      Object.values(DOCUMENT_TYPES).forEach((value) => {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it('should have all labels as non-empty strings', () => {
      Object.values(DOCUMENT_TYPE_LABELS).forEach((label) => {
        expect(typeof label).toBe('string');
        expect(label.length).toBeGreaterThan(0);
      });
    });

    it('should have all file types starting with dot', () => {
      ACCEPTED_FILE_TYPES.forEach((fileType) => {
        expect(typeof fileType).toBe('string');
        expect(fileType.startsWith('.')).toBe(true);
      });
    });

    it('should have consistent mapping between types and labels', () => {
      const typeKeys = Object.keys(DOCUMENT_TYPES);
      const labelKeys = Object.keys(DOCUMENT_TYPE_LABELS);

      expect(typeKeys.length).toBe(labelKeys.length);

      Object.values(DOCUMENT_TYPES).forEach((docType) => {
        expect(DOCUMENT_TYPE_LABELS).toHaveProperty(docType);
      });
    });
  });
});
