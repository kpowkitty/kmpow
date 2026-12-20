import { act, render, screen } from '@testing-library/react';
import App from '../../src/App';
import { mockApi } from './support/mockApi';

const renderApp = async (path) => {
  mockApi();
  window.history.pushState({}, '', path);
  await act(async () => { render(<App />); });
};

const expectNotFound = () => {
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to the galaxy' })).toHaveAttribute('href', '/');
};

test('an unknown path shows the 404 page with a link home', async () => {
  await renderApp('/no/such/page');
  expectNotFound();
});

test('an unknown post shows the 404 page', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  await renderApp('/content/no-such-post');
  expectNotFound();
  expect(error).toHaveBeenCalledWith('api:', expect.objectContaining({ status: 404 }));
});
