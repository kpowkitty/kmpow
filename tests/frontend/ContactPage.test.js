import { act, fireEvent, render, screen } from '@testing-library/react';
import ContactPage from '../../src/ContactPage';
import { mockApi } from './support/mockApi';

const FORM = { Name: 'Seed Person', Email: 'seed@example.com', Message: 'Hello!' };

const send = async () => {
  render(<ContactPage />);
  Object.entries(FORM).forEach(([label, value]) => {
    fireEvent.change(screen.getByRole('textbox', { name: new RegExp(`^${label}`) }), { target: { value } });
  });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Send Message' })); });
};

test('sends the message to /api/contact/ and says thanks', async () => {
  const fetch = mockApi({ '/api/contact/': { status: 201, body: { message: 'Form submitted successfully!' } } });
  await send();
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('/api/contact/');
  expect(JSON.parse(init.body)).toEqual({ name: 'Seed Person', email: 'seed@example.com', message: 'Hello!' });
  expect(screen.getByText(/Thank you for your message!/)).toBeInTheDocument();
});

test('a failed send shows the error', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockApi({ '/api/contact/': { status: 500, body: {} } });
  await send();
  expect(screen.getByText(/there was a problem sending your message/)).toBeInTheDocument();
});
