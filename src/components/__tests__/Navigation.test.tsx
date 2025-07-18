import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import Navigation from '../Navigation';

describe('Navigation Component', () => {
  it('renders navigation items', () => {
    render(<Navigation />);

    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByText('Upload')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('has proper navigation structure', () => {
    render(<Navigation />);

    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveClass('bg-white', 'shadow-sm', 'border-b');
  });
});
