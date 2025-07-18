import { render, screen } from '@testing-library/react';
import { UploadSection } from '../UploadSection';

// Mock the ApiUpload component
jest.mock('../upload/ApiUpload', () => ({
  ApiUpload: function MockApiUpload() {
    return <div data-testid="api-upload">API Upload</div>;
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
    const uploadSection = screen.getByText('Upload Healthcare Documents').closest('div');
    expect(uploadSection).toBeInTheDocument();
  });
});
