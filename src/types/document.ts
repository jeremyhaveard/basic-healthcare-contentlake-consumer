import type { AuditLogEntry, BaseProps } from './common';

/**
 * Document type enumeration
 */
export type DocumentType =
  | 'lab-report'
  | 'medical-image'
  | 'patient-record'
  | 'prescription'
  | 'discharge-summary'
  | 'insurance-document';

/**
 * Document upload method
 */
export type UploadMethod = 'azure' | 'api';

/**
 * Document processing status
 */
export type DocumentStatus = 'uploaded' | 'processing' | 'completed' | 'error';

/**
 * Main document interface
 */
export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  patientId: string;
  description?: string;
  uploadMethod: UploadMethod;
  status: DocumentStatus;
  uploadDate: Date;
  lastModified: Date;
  size: number;
  mimeType: string;
  checksum: string;
  url?: string;
  thumbnailUrl?: string;
  metadata: DocumentMetadata;
  tags: string[];
  version: number;
  isEncrypted: boolean;
  auditTrail: AuditLogEntry[];
}

/**
 * Document metadata interface
 */
export interface DocumentMetadata {
  originalName: string;
  uploadedBy: string;
  department?: string;
  category?: string;
  confidentialityLevel: 'public' | 'internal' | 'confidential' | 'restricted';
  retentionDate?: Date;
  expirationDate?: Date;
  keywords: string[];
  customFields: Record<string, unknown>;
}

/**
 * Search filters interface
 */
export interface SearchFilters {
  documentType: DocumentType | 'all';
  dateRange: 'all' | 'last-7-days' | 'last-30-days' | 'last-90-days' | 'custom';
  customDateStart?: Date;
  customDateEnd?: Date;
  status?: DocumentStatus[];
  patientId?: string;
  uploadedBy?: string;
  department?: string;
  tags?: string[];
  confidentialityLevel?: DocumentMetadata['confidentialityLevel'][];
  minSize?: number;
  maxSize?: number;
}

/**
 * Upload configuration interface
 */
export interface UploadConfig {
  azure: {
    storageAccount: string;
    container: string;
    sasToken?: string;
  };
  api: {
    endpoint: string;
    headers: Record<string, string>;
  };
  maxFileSize: number;
  allowedTypes: string[];
  enableEncryption: boolean;
  enableVersioning: boolean;
}

/**
 * Document upload request
 */
export interface DocumentUploadRequest {
  file: File;
  type: DocumentType;
  patientId: string;
  description?: string;
  tags?: string[];
  metadata?: Partial<DocumentMetadata>;
  uploadMethod: UploadMethod;
}

/**
 * Document upload response
 */
export interface DocumentUploadResponse {
  success: boolean;
  documentId: string;
  message: string;
  uploadUrl?: string;
  status: DocumentStatus;
  metadata?: {
    size: number;
    mimeType: string;
    checksum?: string;
  };
}

/**
 * Document status response
 */
export interface DocumentStatusResponse {
  documentId: string;
  status: DocumentStatus;
  progress?: number;
  message?: string;
  downloadUrl?: string;
  lastUpdated: string;
}

/**
 * Document search request
 */
export interface DocumentSearchRequest {
  query?: string;
  filters: SearchFilters;
  sortBy?: keyof Document;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

/**
 * Document search result
 */
export interface DocumentSearchResult {
  documents: Document[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: SearchFacets;
}

/**
 * Search facets for filtering
 */
export interface SearchFacets {
  types: Array<{ type: DocumentType; count: number }>;
  statuses: Array<{ status: DocumentStatus; count: number }>;
  departments: Array<{ department: string; count: number }>;
  dateRanges: Array<{ range: string; count: number }>;
}

/**
 * Document component props
 */
export interface DocumentListProps extends BaseProps {
  documents: Document[];
  loading?: boolean;
  error?: string;
  onDocumentSelect?: (document: Document) => void;
  onDocumentDelete?: (documentId: string) => Promise<void>;
  onDocumentDownload?: (documentId: string) => Promise<void>;
  selectedDocuments?: string[];
  enableBulkActions?: boolean;
}

/**
 * Document card props
 */
export interface DocumentCardProps extends BaseProps {
  document: Document;
  onClick?: () => void;
  onDelete?: () => Promise<void>;
  onDownload?: () => Promise<void>;
  isSelected?: boolean;
  showMetadata?: boolean;
}

/**
 * Upload section props
 */
export interface UploadSectionProps extends BaseProps {
  onUpload?: (files: DocumentUploadRequest[]) => Promise<void>;
  uploadConfig?: UploadConfig;
  disabled?: boolean;
  maxFiles?: number;
}

/**
 * Search section props
 */
export interface SearchSectionProps extends BaseProps {
  onSearch?: (request: DocumentSearchRequest) => Promise<void>;
  initialFilters?: Partial<SearchFilters>;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Document preview props
 */
export interface DocumentPreviewProps extends BaseProps {
  document: Document;
  visible: boolean;
  onClose: () => void;
  onDownload?: () => Promise<void>;
  onDelete?: () => Promise<void>;
}
