import { render, screen } from '@testing-library/react';
import App from './App';

beforeAll(() => {
  window.IntersectionObserver = class { observe() {} disconnect() {} };
});

test('renders contact links for email and WhatsApp', () => {
  render(<App />);
  expect(screen.getByText(/Let's work/i)).toBeInTheDocument();
  const links = screen.getAllByRole('link');
  expect(links.some(a => (a.getAttribute('href') || '').startsWith('https://wa.me/918088305456'))).toBe(true);
  expect(links.filter(a => (a.getAttribute('href') || '').startsWith('mailto:')).length).toBe(1);
});
