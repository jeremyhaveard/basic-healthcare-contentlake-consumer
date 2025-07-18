import { z } from 'zod';

// Environment variable validation schema
const envSchema = z.object({
  // Application Configuration
  NEXT_PUBLIC_APP_NAME: z.string().default('Healthcare Document Center'),
  NEXT_PUBLIC_APP_VERSION: z.string().default('1.0.0'),
  NEXT_PUBLIC_APP_ENV: z
    .enum(['development', 'staging', 'production'])
    .default('development'),

  // API Configuration
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default('http://localhost:3000/api'),
  NEXT_PUBLIC_HEALTHCARE_API_URL: z
    .string()
    .url()
    .default('https://healthcare-api-b98af810.azure-api.net/files'),
  API_SECRET_KEY: z.string().optional(),
  HEALTHCARE_API_KEY: z.string().optional(),

  // Azure Configuration
  NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT: z.string().optional(),
  NEXT_PUBLIC_AZURE_CONTAINER_NAME: z.string().optional(),
  AZURE_STORAGE_ACCESS_KEY: z.string().optional(),

  // Azure Authentication (for service principal deployment)
  AZURE_SUBSCRIPTION_ID: z.string().optional(),
  AZURE_TENANT_ID: z.string().optional(),
  AZURE_CLIENT_ID: z.string().optional(),
  AZURE_CLIENT_SECRET: z.string().optional(),

  // Terraform Backend Configuration
  TF_BACKEND_STORAGE_ACCOUNT: z.string().optional(),
  TF_BACKEND_CONTAINER_NAME: z.string().default('tfstate'),
  TF_BACKEND_KEY: z.string().default('healthcare-document-center.tfstate'),
  TF_BACKEND_RESOURCE_GROUP: z.string().default('terraform-state-rg'),

  // Feature Flags
  NEXT_PUBLIC_ENABLE_ANALYTICS: z
    .string()
    .transform((val: string) => val === 'true')
    .default('false'),
  NEXT_PUBLIC_ENABLE_DARK_MODE: z
    .string()
    .transform((val: string) => val === 'true')
    .default('true'),
  NEXT_PUBLIC_MAX_FILE_SIZE: z
    .string()
    .transform((val: string) => parseInt(val, 10))
    .default('104857600'), // 100MB

  // HIPAA Compliance
  NEXT_PUBLIC_ENABLE_AUDIT_LOGGING: z
    .string()
    .transform((val: string) => val === 'true')
    .default('true'),
  NEXT_PUBLIC_SESSION_TIMEOUT: z
    .string()
    .transform((val: string) => parseInt(val, 10))
    .default('1800000'), // 30 minutes

  // Monitoring
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

// Parse and validate environment variables
const parseEnv = (): z.infer<typeof envSchema> => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors
        .map((err: z.ZodIssue) => err.path.join('.'))
        .join(', ');
      throw new Error(`Invalid environment variables: ${missingVars}`);
    }
    throw error;
  }
};

// Export validated environment configuration
export const env = parseEnv();

// Convenience exports for common configurations
export const healthcareApiConfig = {
  baseUrl: env.NEXT_PUBLIC_HEALTHCARE_API_URL,
  apiKey: env.HEALTHCARE_API_KEY,
  endpoints: {
    upload: '/api/documents/upload',
    status: '/api/documents/status',
    download: '/api/documents/download',
  },
};

// Runtime environment checks
export const isProduction = env.NEXT_PUBLIC_APP_ENV === 'production';
export const isDevelopment = env.NEXT_PUBLIC_APP_ENV === 'development';
export const isStaging = env.NEXT_PUBLIC_APP_ENV === 'staging';

// Type-safe environment configuration
export type Environment = z.infer<typeof envSchema>;
