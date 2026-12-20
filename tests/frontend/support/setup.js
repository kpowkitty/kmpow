import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { api } from '../../../src/lib/api';

afterEach(() => {
  cleanup(); // unmount first, so clearing the store can't re-render (and refetch from) a finished test
  api.reset();
  vi.restoreAllMocks();
  delete global.fetch;
});
