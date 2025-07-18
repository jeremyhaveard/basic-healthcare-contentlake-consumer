import { APP_CONFIG } from '@/config/app';
import type { DocumentType } from '@/types/document';
import { z } from 'zod';

/**
 * File validation schema
 */
export const fileSchema = z.object({
  name: z.string().min(1, 'File name is required'),
  size: z
    .number()
    .min(1, 'File size must be greater than 0')
    .max(APP_CONFIG.upload.maxFileSize, 'File too large'),
  type: z.string().min(1, 'File type is required'),
});

/**
 * Document upload validation schema
 */
export const documentUploadSchema = z.object({
  file: fileSchema,
  type: z.enum([
    'lab-report',
    'medical-image',
    'patient-record',
    'prescription',
    'discharge-summary',
    'insurance-document',
  ]),
  patientId: z
    .string()
    .min(1, 'Patient ID is required')
    .regex(/^[A-Z0-9-]+$/, 'Invalid patient ID format'),
  description: z.string().max(500, 'Description too long').optional(),
  tags: z.array(z.string()).max(10, 'Too many tags').optional(),
});

/**
 * Search filters validation schema
 */
export const searchFiltersSchema = z.object({
  documentType: z.enum([
    'all',
    'lab-report',
    'medical-image',
    'patient-record',
    'prescription',
    'discharge-summary',
    'insurance-document',
  ]),
  dateRange: z.enum([
    'all',
    'last-7-days',
    'last-30-days',
    'last-90-days',
    'custom',
  ]),
  customDateStart: z.date().optional(),
  customDateEnd: z.date().optional(),
  patientId: z.string().optional(),
  status: z
    .array(z.enum(['uploaded', 'processing', 'completed', 'error']))
    .optional(),
});

/**
 * Patient ID validation
 */
export function validatePatientId(patientId: string): {
  isValid: boolean;
  error?: string;
} {
  if (!patientId || patientId.trim() === '') {
    return { isValid: false, error: 'Patient ID is required' };
  }

  if (patientId.length < 3 || patientId.length > 20) {
    return {
      isValid: false,
      error: 'Patient ID must be between 3 and 20 characters',
    };
  }

  if (!/^[A-Z0-9-]+$/.test(patientId)) {
    return {
      isValid: false,
      error:
        'Patient ID can only contain uppercase letters, numbers, and hyphens',
    };
  }

  return { isValid: true };
}

/**
 * File type validation
 */
export function validateFileType(
  file: File,
  documentType: DocumentType
): { isValid: boolean; error?: string } {
  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
  const typeConfig = APP_CONFIG.documentTypes[documentType];

  if (!typeConfig) {
    return { isValid: false, error: 'Invalid document type' };
  }

  if (!typeConfig.allowedFormats.includes(fileExtension)) {
    return {
      isValid: false,
      error: `File type ${fileExtension} not allowed for ${typeConfig.label}. Allowed types: ${typeConfig.allowedFormats.join(', ')}`,
    };
  }

  if (file.size > typeConfig.maxSize) {
    return {
      isValid: false,
      error: `File too large for ${typeConfig.label}. Maximum size: ${formatFileSize(typeConfig.maxSize)}`,
    };
  }

  return { isValid: true };
}

/**
 * File size validation
 */
export function validateFileSize(
  file: File,
  maxSize?: number
): { isValid: boolean; error?: string } {
  const limit = maxSize ?? APP_CONFIG.upload.maxFileSize;

  if (file.size > limit) {
    return {
      isValid: false,
      error: `File too large. Maximum size allowed: ${formatFileSize(limit)}`,
    };
  }

  return { isValid: true };
}

/**
 * Multiple files validation
 */
export function validateMultipleFiles(files: FileList | File[]): {
  isValid: boolean;
  errors: string[];
} {
  const fileArray = Array.from(files);
  const errors: string[] = [];

  if (fileArray.length === 0) {
    errors.push('No files selected');
  }

  if (fileArray.length > APP_CONFIG.upload.maxFilesPerUpload) {
    errors.push(
      `Too many files. Maximum allowed: ${APP_CONFIG.upload.maxFilesPerUpload}`
    );
  }

  // Check for duplicate names
  const fileNames = fileArray.map((f) => f.name.toLowerCase());
  const duplicates = fileNames.filter(
    (name, index) => fileNames.indexOf(name) !== index
  );
  if (duplicates.length > 0) {
    errors.push(
      `Duplicate file names found: ${[...new Set(duplicates)].join(', ')}`
    );
  }

  // Validate each file
  fileArray.forEach((file, index) => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

    if (
      !APP_CONFIG.upload.allowedTypes.includes(
        fileExtension as (typeof APP_CONFIG.upload.allowedTypes)[number]
      )
    ) {
      errors.push(`File ${index + 1} (${file.name}): Invalid file type`);
    }

    if (file.size > APP_CONFIG.upload.maxFileSize) {
      errors.push(`File ${index + 1} (${file.name}): File too large`);
    }

    if (file.size === 0) {
      errors.push(`File ${index + 1} (${file.name}): Empty file`);
    }
  });

  return { isValid: errors.length === 0, errors };
}

/**
 * Email validation
 */
export function validateEmail(email: string): {
  isValid: boolean;
  error?: string;
} {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }

  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Invalid email format' };
  }

  return { isValid: true };
}

/**
 * Search query validation
 */
export function validateSearchQuery(query: string): {
  isValid: boolean;
  error?: string;
} {
  if (query.length > 0 && query.length < APP_CONFIG.search.minQueryLength) {
    return {
      isValid: false,
      error: `Search query must be at least ${APP_CONFIG.search.minQueryLength} characters`,
    };
  }

  if (query.length > 100) {
    return {
      isValid: false,
      error: 'Search query too long (max 100 characters)',
    };
  }

  return { isValid: true };
}

/**
 * Helper function to format file size (reused from utils)
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i] ?? 'Bytes'}`;
}

/**
 * Generic form validation using Zod
 */
export function validateWithSchema<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): {
  isValid: boolean;
  data?: T;
  errors?: z.ZodError;
} {
  try {
    const validData = schema.parse(data);
    return { isValid: true, data: validData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, errors: error };
    }
    throw error;
  }
}
