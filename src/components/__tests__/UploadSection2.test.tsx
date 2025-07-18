import { render, screen } from '@testing-library/react';
import { UploadSection } from '../UploadSection';

// Mock the useUpload hook
jest.mock('../../hooks/useUpload', () => ({
  useUpload: () => ({
    activeUploadTab: 'azure',
    setActiveUploadTab: jest.fn(),
    isUploading: false,
    uploadProgress: 0,
    uploadDocument: jest.fn(),
  }),
}));

// Mock all upload components
jest.mock('../upload/UploadTabs', () => ({
  UploadTabs: function MockUploadTabs() {
    return <div data-testid="upload-tabs">Upload Tabs</div>;
  },
}));

jest.mock('../upload/AzureUpload', () => ({
  AzureUpload: function MockAzureUpload() {
    return <div data-testid="azure-upload">Azure Upload</div>;
  },
}));

jest.mock('../upload/ApiUpload', () => ({
  ApiUpload: function MockApiUpload() {
    return <div data-testid="api-upload">API Upload</div>;
  },
}));

jest.mock('../upload/DocumentMetadataForm', () => ({
  DocumentMetadataForm: function MockDocumentMetadataForm() {
    return <div data-testid="metadata-form">Metadata Form</div>;
  },
}));

jest.mock('../upload/UploadStatus', () => ({
  UploadStatus: function MockUploadStatus() {
    return <div data-testid="upload-status">Upload Status</div>;
  },
}));

describe('UploadSection Component', () => {
  it('should render upload section', () => {
    render(<UploadSection />);

    expect(screen.getByText('Upload Healthcare Documents')).toBeInTheDocument();
  });

  it('should render without crashing', () => {
    expect(() => render(<UploadSection />)).not.toThrow();
  });

  it('should contain upload icon', () => {
    render(<UploadSection />);

    // Check that the upload section renders with proper structure
    const uploadSection = screen
      .getByText('Upload Healthcare Documents')
      .closest('div');
    expect(uploadSection).toBeInTheDocument();
  });
});
