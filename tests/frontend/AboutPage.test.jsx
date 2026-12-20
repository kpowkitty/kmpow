import { screen } from '@testing-library/react';
import AboutPage from '../../src/AboutPage';
import { mockApi, readSnapshot } from './support/mockApi';
import { renderAt } from './support/render';

test('shows the latest entry and skips empty sections', async () => {
  mockApi();
  const [about] = readSnapshot('/api/about/');
  renderAt(<AboutPage />);
  expect(await screen.findByRole('heading', { name: about.title })).toBeInTheDocument();
  expect(screen.getByText(about.section_1)).toBeInTheDocument();
  expect(screen.getAllByText(/./, { selector: 'p' })).toHaveLength(1);
});

test('a failed request shows a note instead of crashing', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mockApi({ '/api/about/': { status: 500, body: {} } });
  renderAt(<AboutPage />);
  expect(await screen.findByText(/couldn't be loaded/)).toBeInTheDocument();
});

test('no entries shows a note instead of crashing', async () => {
  mockApi({ '/api/about/': { status: 200, body: [] } });
  renderAt(<AboutPage />);
  expect(await screen.findByText('Nothing here yet.')).toBeInTheDocument();
});
