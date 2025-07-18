import {
  AppErrorBase,
  AuthenticationError,
  ErrorHandler,
  FileUploadError,
  NetworkError,
  ValidationError,
  withErrorHandling,
  withRetry,
} from '../error-handling';

describe('error-handling utils', () => {
  describe('AppErrorBase', () => {
    it('should create base error with required properties', () => {
      const error = new AppErrorBase('Test error', 'TEST_CODE', {
        key: 'value',
      });

      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_CODE');
      expect(error.details).toEqual({ key: 'value' });
      expect(error.timestamp).toBeDefined();
      expect(error.name).toBe('AppErrorBase');
    });

    it('should serialize to JSON correctly', () => {
      const error = new AppErrorBase('Test error', 'TEST_CODE');
      const json = error.toJSON();

      expect(json.code).toBe('TEST_CODE');
      expect(json.message).toBe('Test error');
      expect(json.timestamp).toBeDefined();
    });
  });

  describe('ValidationError', () => {
    it('should create validation error', () => {
      const error = new ValidationError('Invalid input', { field: 'email' });

      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.message).toBe('Invalid input');
      expect(error.details).toEqual({ field: 'email' });
    });
  });

  describe('NetworkError', () => {
    it('should create network error', () => {
      const error = new NetworkError('Connection failed');

      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Connection failed');
    });
  });

  describe('AuthenticationError', () => {
    it('should create authentication error with default message', () => {
      const error = new AuthenticationError();

      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.message).toBe('Authentication failed');
    });

    it('should create authentication error with custom message', () => {
      const error = new AuthenticationError('Invalid credentials');

      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.message).toBe('Invalid credentials');
    });
  });

  describe('FileUploadError', () => {
    it('should create file upload error', () => {
      const error = new FileUploadError('Upload failed', {
        fileName: 'test.pdf',
      });

      expect(error.code).toBe('FILE_UPLOAD_ERROR');
      expect(error.message).toBe('Upload failed');
      expect(error.details).toEqual({ fileName: 'test.pdf' });
    });
  });

  describe('ErrorHandler', () => {
    it('should handle errors statically', () => {
      const error = new ValidationError('Test error');

      const result = ErrorHandler.handle(error);

      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toBe('Test error');
    });

    it('should handle regular errors', () => {
      const error = new Error('Regular error');

      const result = ErrorHandler.handle(error);

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.message).toBe('Regular error');
    });

    it('should log errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new ValidationError('Test error');

      ErrorHandler.log(error, { context: 'test' });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('withErrorHandling', () => {
    it('should return result when no error', async () => {
      const testFn = async () => 'success';

      const wrappedFn = withErrorHandling(testFn);
      const result = await wrappedFn();

      expect(result).toBe('success');
    });

    it('should handle errors and log them', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const testFn = async () => {
        throw new Error('Test error');
      };

      const wrappedFn = withErrorHandling(testFn);

      try {
        await wrappedFn();
      } catch (error) {
        // Error is caught and logged
      }

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('withRetry', () => {
    it('should return result on first try when no error', async () => {
      const testFn = async () => 'success';

      const result = await withRetry(testFn, {
        maxAttempts: 3,
        initialDelay: 10,
      });

      expect(result).toBe('success');
    });

    it('should handle basic retry configuration', async () => {
      let attempts = 0;
      const testFn = async () => {
        attempts++;
        return 'success';
      };

      const result = await withRetry(testFn, { maxAttempts: 1 });

      expect(result).toBe('success');
      expect(attempts).toBe(1);
    });
  });
});
