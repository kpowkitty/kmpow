import { act, render, screen } from '@testing-library/react';
import App from '../../src/App';
import { mockApi } from './support/mockApi';

const renderApp = async (path) => {
  mockApi();
  window.history.pushState({}, '', path);
  await act(async () => { render(<App />); });
};

// Compile the lazy page up front, so the tests time routing and not the first transform.
beforeAll(() => import('../../src/BlogPage'));

// Pages other than the galaxy load lazily, so wait for the page to arrive.
const expectNotFound = async () => {
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to the galaxy' })).toHaveAttribute('href', '/');
};

test('an unknown path shows the 404 page with a link home', async () => {
  await renderApp('/no/such/page');
  await expectNotFound();
});

test('an unknown post shows the 404 page', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  await renderApp('/content/no-such-post');
  await expectNotFound();
  expect(error).toHaveBeenCalledWith('api:', expect.objectContaining({ status: 404 }));
});
