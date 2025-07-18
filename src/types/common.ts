// Common utility types used across the application

/**
 * Makes specific properties of T optional
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Makes specific properties of T required
 */
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * API response wrapper type
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

/**
 * Paginated response type
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Loading state type
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Generic error type
 */
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  timestamp: string;
}

/**
 * File upload progress type
 */
export interface UploadProgress {
  fileId: string;
  fileName: string;
  progress: number; // 0-100
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

/**
 * Audit log entry type
 */
export interface AuditLogEntry {
  id: string;
  userId: string;
  action: 'upload' | 'download' | 'delete' | 'search' | 'view' | 'update';
  resourceType: 'document' | 'patient' | 'user' | 'system';
  resourceId: string;
  details: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

/**
 * User session type
 */
export interface UserSession {
  userId: string;
  email: string;
  role: 'admin' | 'provider' | 'staff' | 'readonly';
  permissions: string[];
  loginTime: string;
  lastActivity: string;
  sessionId: string;
}

/**
 * Search query type
 */
export interface SearchQuery {
  query: string;
  filters: Record<string, unknown>;
  sort?: {
    field: string;
    order: 'asc' | 'desc';
  };
  pagination: {
    page: number;
    limit: number;
  };
}

/**
 * Form validation error type
 */
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

/**
 * Component props with children
 */
export interface PropsWithChildren<P = Record<string, never>> {
  children: React.ReactNode;
  props?: P;
}

/**
 * Optional class name prop
 */
export interface WithClassName {
  className?: string;
}

/**
 * Component with optional ID
 */
export interface WithId {
  id?: string;
}

/**
 * Base component props
 */
export interface BaseProps extends WithClassName, WithId {
  'data-testid'?: string;
}

/**
 * Generic event handlers
 */
export type EventHandler<T = Event> = (event: T) => void;
export type AsyncEventHandler<T = Event> = (event: T) => Promise<void>;

/**
 * Theme color variants
 */
export type ColorVariant = 
  | 'primary' 
  | 'secondary' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'info';

/**
 * Size variants
 */
export type SizeVariant = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Generic status type
 */
export type Status = 'active' | 'inactive' | 'pending' | 'archived';
