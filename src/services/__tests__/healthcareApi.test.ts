import { healthcareApi, HealthcareApiError } from '../healthcareApi';

// Mock fetch globally
global.fetch = jest.fn();

describe('healthcareApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.Mock).mockClear();
  });

  describe('testConnection', () => {
    it('should return success when API is available', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ status: 'healthy' }),
      });

      const result = await healthcareApi.testConnection();

      expect(result.status).toBe('success');
      expect(result.message).toContain('connected successfully');
    });

    it('should return error when API is not available', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await healthcareApi.testConnection();

      expect(result.status).toBe('error');
      expect(result.message).toContain('Failed to connect');
    });
  });

  describe('uploadDocument', () => {
    it('should throw HealthcareApiError for HTTP errors', async () => {
      const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ error: 'Unauthorized' }),
      });

      await expect(
        healthcareApi.uploadDocument(file, {
          type: 'patient-record',
          patientId: 'test',
          description: 'test',
          tags: [],
          metadata: {},
        })
      ).rejects.toThrow(HealthcareApiError);
    });

    it('should handle successful upload', async () => {
      const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          documentId: 'doc123',
          status: 'uploaded',
        }),
      });

      const result = await healthcareApi.uploadDocument(file, {
        type: 'patient-record',
        patientId: 'test',
        description: 'test',
        tags: [],
        metadata: {},
      });

      expect(result.documentId).toBe('doc123');
    });
  });

  describe('HealthcareApiError', () => {
    it('should create error with status and message', () => {
      const error = new HealthcareApiError('Test error', 404);

      expect(error.message).toBe('Test error');
      expect(error.status).toBe(404);
      expect(error.name).toBe('HealthcareApiError');
    });
  });

  describe('updateConfig', () => {
    it('should update configuration', () => {
      const newConfig = { apiKey: 'new-key' };

      // This should not throw
      expect(() => healthcareApi.updateConfig(newConfig)).not.toThrow();
    });
  });
});
