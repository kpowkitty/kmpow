import { screen } from '@testing-library/react';
import ResumePage from '../../src/ResumePage';
import { mockApi } from './support/mockApi';
import { renderAt } from './support/render';

const SECTIONS = ['Work Experience', 'Projects', 'Education', 'Skills and Passions'];

test('shows every section with its items', async () => {
  mockApi();
  renderAt(<ResumePage />);
  expect(await screen.findByRole('heading', { name: 'Resume' })).toBeInTheDocument();
  SECTIONS.forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());
  expect(screen.getByRole('link', { name: 'kmpow' })).toHaveAttribute('href', 'https://example.com/kmpow');
  expect(screen.getByText('Languages')).toBeInTheDocument();
  expect(screen.getByText('APIs')).toBeInTheDocument();
  expect(screen.getByText('Tool')).toBeInTheDocument();
});

test('an empty section says so', async () => {
  mockApi({ '/api/resume/projects/': { status: 200, body: [] } });
  renderAt(<ResumePage />);
  expect(await screen.findByText('No projects added yet.')).toBeInTheDocument();
});

test('a failed request says the resume could not load, not that it is empty', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mockApi({ '/api/resume/projects/': { status: 500, body: {} } });
  renderAt(<ResumePage />);
  expect(await screen.findByText(/resume couldn't be loaded/)).toBeInTheDocument();
  expect(screen.queryByText('No projects added yet.')).not.toBeInTheDocument();
});
