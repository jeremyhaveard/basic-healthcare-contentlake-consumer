// types/document.ts
export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  patientId: string;
  description?: string;
  uploadMethod: 'azure' | 'api';
  status: 'uploaded' | 'processing' | 'error';
  uploadDate: Date;
  size: number;
}

export type DocumentType = 
  | 'lab-report'
  | 'medical-image' 
  | 'patient-record'
  | 'prescription'
  | 'discharge-summary'
  | 'insurance-document';

export interface SearchFilters {
  documentType: DocumentType | 'all';
  dateRange: 'all' | 'last-7-days' | 'last-30-days' | 'last-90-days' | 'custom';
  customDateStart?: Date;
  customDateEnd?: Date;
}

export interface UploadConfig {
  azure: {
    storageAccount: string;
    container: string;
  };
  api: {
    endpoint: string;
    apiKey: string;
  };
}
