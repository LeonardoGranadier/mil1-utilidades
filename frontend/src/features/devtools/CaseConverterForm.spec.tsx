import { fireEvent, render, screen } from '@testing-library/react';
import { CaseConverterForm } from './CaseConverterForm';

describe('CaseConverterForm', () => {
  it('shows nothing until there is input', () => {
    render(<CaseConverterForm />);
    expect(screen.queryByText('camelCase')).not.toBeInTheDocument();
  });

  it('shows every case live as the user types', () => {
    render(<CaseConverterForm />);

    fireEvent.change(screen.getByLabelText('Texto de entrada'), { target: { value: 'hello world test' } });

    expect(screen.getByText('camelCase')).toBeInTheDocument();
    expect(screen.getByText('helloWorldTest')).toBeInTheDocument();
    expect(screen.getByText('HelloWorldTest')).toBeInTheDocument();
    expect(screen.getByText('hello_world_test')).toBeInTheDocument();
    expect(screen.getByText('hello-world-test')).toBeInTheDocument();
    expect(screen.getByText('HELLO_WORLD_TEST')).toBeInTheDocument();
    expect(screen.getByText('Hello World Test')).toBeInTheDocument();
    expect(screen.getByText('Hello world test')).toBeInTheDocument();
  });
});
