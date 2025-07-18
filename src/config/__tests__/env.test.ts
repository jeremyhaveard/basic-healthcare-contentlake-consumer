/**
 * @jest-environment jsdom
 */

import { z } from 'zod';

describe('Environment Configuration', () => {
  it('should validate environment schema', () => {
    const envSchema = z.object({
      NEXT_PUBLIC_APP_NAME: z.string().default('Healthcare Document Center'),
      NEXT_PUBLIC_APP_ENV: z
        .enum(['development', 'staging', 'production'])
        .default('development'),
    });

    const result = envSchema.parse({
      NEXT_PUBLIC_APP_NAME: 'Test App',
      NEXT_PUBLIC_APP_ENV: 'development',
    });

    expect(result.NEXT_PUBLIC_APP_NAME).toBe('Test App');
    expect(result.NEXT_PUBLIC_APP_ENV).toBe('development');
  });

  it('should use default values when environment variables are not set', () => {
    const envSchema = z.object({
      NEXT_PUBLIC_APP_NAME: z.string().default('Healthcare Document Center'),
      NEXT_PUBLIC_APP_VERSION: z.string().default('1.0.0'),
    });

    const result = envSchema.parse({});

    expect(result.NEXT_PUBLIC_APP_NAME).toBe('Healthcare Document Center');
    expect(result.NEXT_PUBLIC_APP_VERSION).toBe('1.0.0');
  });

  it('should handle different environment types', () => {
    const environments = ['development', 'staging', 'production'] as const;

    environments.forEach((env) => {
      const envSchema = z.object({
        NEXT_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']),
      });

      const result = envSchema.parse({
        NEXT_PUBLIC_APP_ENV: env,
      });

      expect(result.NEXT_PUBLIC_APP_ENV).toBe(env);
    });
  });
});
