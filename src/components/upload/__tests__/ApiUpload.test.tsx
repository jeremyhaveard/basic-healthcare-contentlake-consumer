import { fireEvent, render, screen } from '@testing-library/react';
import { ApiUpload } from '../ApiUpload';

// Mock the healthcare API service
jest.mock('../../../services/healthcareApi', () => ({
  healthcareApi: {
    uploadDocument: jest.fn(),
    testConnection: jest.fn().mockResolvedValue({
      status: 'success',
      message: 'Connection successful',
    }),
    updateConfig: jest.fn(),
  },
  HealthcareApiError: class HealthcareApiError extends Error {
    constructor(
      message: string,
      public status: number
    ) {
      super(message);
    }
  },
}));

// Mock the config
jest.mock('../../../config/env', () => ({
  healthcareApiConfig: {
    baseUrl: 'https://test-api.example.com',
    apiKey: 'test-key',
  },
}));

describe('ApiUpload Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render upload form with all required fields', () => {
    render(<ApiUpload />);

    expect(screen.getByText('API Configuration')).toBeInTheDocument();
    expect(screen.getByText('Patient ID *')).toBeInTheDocument();
    expect(screen.getByText('Document Type')).toBeInTheDocument();
    expect(screen.getByText('Description (Optional)')).toBeInTheDocument();
    expect(
      screen.getByText('Drop files here or click to select')
    ).toBeInTheDocument();
  });

  it('should display API configuration info', () => {
    render(<ApiUpload />);

    expect(
      screen.getByText('https://test-api.example.com')
    ).toBeInTheDocument();
    expect(
      screen.getByText('API Management Subscription Key')
    ).toBeInTheDocument();
    expect(screen.getByText('Test Connection')).toBeInTheDocument();
  });

  it('should handle patient ID input', () => {
    render(<ApiUpload />);

    const patientIdInput = screen.getByPlaceholderText('Enter patient ID');
    fireEvent.change(patientIdInput, { target: { value: 'PATIENT123' } });

    expect(patientIdInput).toHaveValue('PATIENT123');
  });

  it('should handle description input', () => {
    render(<ApiUpload />);

    const descriptionInput = screen.getByPlaceholderText(
      'Enter document description'
    );
    fireEvent.change(descriptionInput, {
      target: { value: 'Test description' },
    });

    expect(descriptionInput).toHaveValue('Test description');
  });

  it('should handle document type selection', () => {
    render(<ApiUpload />);

    const select = screen.getByDisplayValue('Patient Record');
    fireEvent.change(select, { target: { value: 'lab-report' } });

    expect(select).toHaveValue('lab-report');
  });

  it('should disable upload button when no files or patient ID', () => {
    render(<ApiUpload />);

    const uploadButton = screen.getByRole('button', {
      name: /upload.*file.*to healthcare api/i,
    });
    expect(uploadButton).toBeDisabled();
  });
});
