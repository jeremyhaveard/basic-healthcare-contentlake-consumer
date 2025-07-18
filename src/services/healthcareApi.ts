// services/healthcareApi.ts
import { healthcareApiConfig } from '@/config/env';
import type {
  DocumentStatusResponse,
  DocumentUploadRequest,
  DocumentUploadResponse,
} from '@/types/document';

export class HealthcareApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'HealthcareApiError';
  }
}

export class HealthcareApiService {
  private baseUrl: string;
  private apiKey: string | undefined;

  constructor() {
    this.baseUrl = healthcareApiConfig.baseUrl;
    this.apiKey = healthcareApiConfig.apiKey;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add API key if available
    if (this.apiKey) {
      // Use API Management subscription key header
      (headers as Record<string, string>)['Ocp-Apim-Subscription-Key'] =
        this.apiKey;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new HealthcareApiError(
          `API request failed: ${response.status} ${response.statusText}`,
          response.status,
          errorText
        );
      }

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        return response.text() as unknown as T;
      }
    } catch (error) {
      if (error instanceof HealthcareApiError) {
        throw error;
      }
      throw new HealthcareApiError(
        `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        0
      );
    }
  }

  /**
   * Upload a document to the healthcare API
   */
  async uploadDocument(
    file: File,
    metadata: Partial<DocumentUploadRequest>
  ): Promise<DocumentUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);

    // Add metadata as form fields if provided
    if (metadata.type) formData.append('type', metadata.type);
    if (metadata.patientId) formData.append('patientId', metadata.patientId);
    if (metadata.description)
      formData.append('description', metadata.description);
    if (metadata.tags) formData.append('tags', JSON.stringify(metadata.tags));
    if (metadata.metadata)
      formData.append('metadata', JSON.stringify(metadata.metadata));

    const headers: HeadersInit = {};

    // Add API Management subscription key
    if (this.apiKey) {
      (headers as Record<string, string>)['Ocp-Apim-Subscription-Key'] =
        this.apiKey;
    }

    try {
      const url = `${this.baseUrl}${healthcareApiConfig.endpoints.upload}`;
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        let errorMessage = `Upload failed: ${response.status} ${response.statusText}`;

        // Provide specific error messages based on status code
        switch (response.status) {
          case 404:
            errorMessage =
              'Upload endpoint not found. The backend API may not be properly deployed or configured.';
            break;
          case 401:
            errorMessage =
              'Authentication failed. Please check your API subscription key.';
            break;
          case 403:
            errorMessage =
              'Access forbidden. You may not have permission to upload files.';
            break;
          case 413:
            errorMessage =
              'File too large. Please ensure your file is under the size limit.';
            break;
          case 415:
            errorMessage =
              'Unsupported file type. Please upload a supported file format.';
            break;
          case 500:
            errorMessage =
              'Server error. The backend service may be experiencing issues.';
            break;
        }

        const errorText = await response
          .text()
          .catch(() => 'No error details available');
        throw new HealthcareApiError(errorMessage, response.status, errorText);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof HealthcareApiError) {
        throw error;
      }

      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new HealthcareApiError(
          'Network error: Unable to connect to the API. Please check your internet connection and try again.',
          0
        );
      }

      throw new HealthcareApiError(
        `Upload error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        0
      );
    }
  }

  /**
   * Get document upload status
   */
  async getDocumentStatus(documentId: string): Promise<DocumentStatusResponse> {
    return this.makeRequest<DocumentStatusResponse>(
      `${healthcareApiConfig.endpoints.status}/${documentId}`
    );
  }

  /**
   * Get document download URL
   */
  async getDownloadUrl(documentId: string): Promise<{ downloadUrl: string }> {
    return this.makeRequest<{ downloadUrl: string }>(
      `${healthcareApiConfig.endpoints.download}/${documentId}`
    );
  }

  /**
   * Test API connectivity with comprehensive diagnostics
   */
  async testConnection(): Promise<{ status: string; message: string }> {
    try {
      // First, test basic connectivity to the API Management gateway
      const url = `${this.baseUrl}`;

      // Set a reasonable timeout for the connection test
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Ocp-Apim-Subscription-Key': this.apiKey || '',
        },
        signal: controller.signal,
        mode: 'cors', // Explicitly request CORS
      });

      clearTimeout(timeoutId);

      if (response.status === 404) {
        return {
          status: 'error',
          message:
            'API Management gateway is reachable, but backend API is not deployed. The Azure API Management service is working, but the backend healthcare API needs to be deployed and configured.',
        };
      }

      if (response.status === 401) {
        return {
          status: 'error',
          message:
            'Authentication failed - invalid subscription key. Please check your API Management subscription key configuration.',
        };
      }

      if (response.status === 403) {
        return {
          status: 'error',
          message:
            'Access forbidden. Your subscription key may not have permission to access this API.',
        };
      }

      if (response.ok) {
        return {
          status: 'success',
          message: 'API is reachable and responding correctly',
        };
      }

      return {
        status: 'error',
        message: `API returned ${response.status}: ${response.statusText}. The gateway is reachable but returned an unexpected status.`,
      };
    } catch (error) {
      // Provide more specific error messages based on the error type
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            status: 'error',
            message:
              'Connection timeout: The API did not respond within 10 seconds. This could indicate network issues or that the API Management service is not running.',
          };
        }

        if (
          error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError')
        ) {
          return {
            status: 'error',
            message:
              'CORS or Network Error: Unable to connect to the API Management gateway. This is likely due to CORS (Cross-Origin Resource Sharing) restrictions. The Azure API Management service needs to be configured to allow requests from your domain (localhost:3000). Alternatively, this could be a network connectivity issue.',
          };
        }

        if (error.message.includes('CORS')) {
          return {
            status: 'error',
            message:
              'CORS error: The API Management service is not configured to allow requests from this domain (localhost:3000). Please configure CORS settings in Azure API Management.',
          };
        }

        if (error.message.includes('ERR_NETWORK')) {
          return {
            status: 'error',
            message:
              'Network error: Unable to connect to the API. Please check your internet connection and verify the API endpoint URL.',
          };
        }
      }

      return {
        status: 'error',
        message: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}. This is likely a CORS issue - the API Management service needs to allow requests from localhost:3000.`,
      };
    }
  }

  /**
   * Update API configuration at runtime
   */
  updateConfig(config: { baseUrl?: string; apiKey?: string }) {
    if (config.baseUrl) this.baseUrl = config.baseUrl;
    if (config.apiKey) this.apiKey = config.apiKey;
  }
}

// Export singleton instance
export const healthcareApi = new HealthcareApiService();
