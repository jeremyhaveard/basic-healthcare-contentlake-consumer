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
      (headers as Record<string, string>)['Authorization'] =
        `Bearer ${this.apiKey}`;
      // Alternative header formats your API might use:
      // (headers as Record<string, string>)['X-API-Key'] = this.apiKey;
      // (headers as Record<string, string>)['Ocp-Apim-Subscription-Key'] = this.apiKey;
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

    // Add metadata as form fields
    if (metadata.type) formData.append('type', metadata.type);
    if (metadata.patientId) formData.append('patientId', metadata.patientId);
    if (metadata.description)
      formData.append('description', metadata.description);
    if (metadata.tags) formData.append('tags', JSON.stringify(metadata.tags));
    if (metadata.metadata)
      formData.append('metadata', JSON.stringify(metadata.metadata));

    const headers: HeadersInit = {};

    // Add API key if available (don't set Content-Type for FormData)
    if (this.apiKey) {
      (headers as Record<string, string>)['Authorization'] =
        `Bearer ${this.apiKey}`;
    }

    try {
      const url = `${this.baseUrl}${healthcareApiConfig.endpoints.upload}`;
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new HealthcareApiError(
          `Upload failed: ${response.status} ${response.statusText}`,
          response.status,
          errorText
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof HealthcareApiError) {
        throw error;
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
   * Test API connectivity
   */
  async testConnection(): Promise<{ status: string; message: string }> {
    try {
      const response = await this.makeRequest<{
        status: string;
        message: string;
      }>('/health');
      return response;
    } catch (error) {
      if (error instanceof HealthcareApiError) {
        return {
          status: 'error',
          message: `Connection failed: ${error.message}`,
        };
      }
      return {
        status: 'error',
        message: 'Unknown connection error',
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
