import type { DocumentType } from '@/types/document';

/**
 * Application-wide configuration constants
 */
export const APP_CONFIG = {
  // Application metadata
  name: 'Healthcare Document Center',
  version: '1.0.0',
  description:
    'A secure, HIPAA-compliant healthcare document management system',

  // File upload constraints
  upload: {
    maxFileSize: 100 * 1024 * 1024, // 100MB
    maxFilesPerUpload: 10,
    allowedTypes: ['.pdf', '.docx', '.jpg', '.jpeg', '.png', '.dcm'] as const,
    chunkSize: 1024 * 1024, // 1MB chunks for large files
  },

  // Search configuration
  search: {
    maxResults: 50,
    debounceMs: 300,
    minQueryLength: 2,
  },

  // UI/UX settings
  ui: {
    itemsPerPage: 20,
    toastDuration: 5000,
    loadingDebounce: 200,
    breakpoints: {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
    },
  },

  // Session and security
  security: {
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    csrfTokenRefresh: 5 * 60 * 1000, // 5 minutes
  },

  // Document types and their configurations
  documentTypes: {
    'lab-report': {
      label: 'Lab Report',
      maxSize: 50 * 1024 * 1024, // 50MB
      allowedFormats: ['.pdf', '.docx'],
      requiresPatientId: true,
    },
    'medical-image': {
      label: 'Medical Image',
      maxSize: 100 * 1024 * 1024, // 100MB
      allowedFormats: ['.jpg', '.jpeg', '.png', '.dcm'],
      requiresPatientId: true,
    },
    'patient-record': {
      label: 'Patient Record',
      maxSize: 25 * 1024 * 1024, // 25MB
      allowedFormats: ['.pdf', '.docx'],
      requiresPatientId: true,
    },
    prescription: {
      label: 'Prescription',
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedFormats: ['.pdf', '.jpg', '.jpeg', '.png'],
      requiresPatientId: true,
    },
    'discharge-summary': {
      label: 'Discharge Summary',
      maxSize: 25 * 1024 * 1024, // 25MB
      allowedFormats: ['.pdf', '.docx'],
      requiresPatientId: true,
    },
    'insurance-document': {
      label: 'Insurance Document',
      maxSize: 20 * 1024 * 1024, // 20MB
      allowedFormats: ['.pdf', '.docx'],
      requiresPatientId: false,
    },
  } as Record<
    DocumentType,
    {
      label: string;
      maxSize: number;
      allowedFormats: readonly string[];
      requiresPatientId: boolean;
    }
  >,

  // API configuration
  api: {
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
    endpoints: {
      upload: '/api/documents/upload',
      search: '/api/documents/search',
      delete: '/api/documents',
      download: '/api/documents/download',
      audit: '/api/audit',
    },
  },

  // Feature flags
  features: {
    enableAuditLogging: true,
    enableAnalytics: false,
    enableDarkMode: true,
    enableBulkOperations: true,
    enableAdvancedSearch: true,
    enableFilePreview: true,
  },

  // Routes
  routes: {
    home: '/',
    search: '/',
    upload: '/',
    analytics: '/analytics',
    reports: '/reports',
    settings: '/settings',
    login: '/auth/login',
    logout: '/auth/logout',
  },
} as const;

// Export individual configurations for easier importing
export const {
  upload,
  search,
  ui,
  security,
  documentTypes,
  api,
  features,
  routes,
} = APP_CONFIG;

// Type exports
export type DocumentTypeConfig =
  (typeof APP_CONFIG.documentTypes)[keyof typeof APP_CONFIG.documentTypes];
export type AppRoute =
  (typeof APP_CONFIG.routes)[keyof typeof APP_CONFIG.routes];
