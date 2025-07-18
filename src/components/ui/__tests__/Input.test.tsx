import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { Input } from '../Input';

describe('Input Component', () => {
  it('should render input element', () => {
    render(<Input placeholder="Test input" />);

    const input = screen.getByPlaceholderText('Test input');
    expect(input).toBeInTheDocument();
    expect(input.tagName.toLowerCase()).toBe('input');
  });

  it('should handle value prop', () => {
    render(<Input value="test value" readOnly />);

    const input = screen.getByDisplayValue('test value');
    expect(input).toBeInTheDocument();
  });

  it('should apply className prop', () => {
    render(<Input className="custom-class" data-testid="test-input" />);

    const input = screen.getByTestId('test-input');
    expect(input).toHaveClass('custom-class');
  });

  it('should handle disabled state', () => {
    render(<Input disabled data-testid="disabled-input" />);

    const input = screen.getByTestId('disabled-input');
    expect(input).toBeDisabled();
  });

  it('should handle onChange events', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(<Input onChange={handleChange} data-testid="change-input" />);

    const input = screen.getByTestId('change-input');
    await user.type(input, 'hello');

    expect(handleChange).toHaveBeenCalled();
  });

  it('should support different input types', () => {
    render(<Input type="email" data-testid="email-input" />);

    const input = screen.getByTestId('email-input');
    expect(input).toHaveAttribute('type', 'email');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLInputElement>();

    render(<Input ref={ref} data-testid="ref-input" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toBe(screen.getByTestId('ref-input'));
  });
});
