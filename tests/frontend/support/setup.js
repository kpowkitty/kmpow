import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { TextDecoder, TextEncoder } from 'util';
import { api } from '../../../src/lib/api';

// Browsers have these; jsdom doesn't, and React Router 7 needs them on load.
Object.assign(global, { TextDecoder, TextEncoder });

afterEach(() => {
  cleanup(); // unmount first, so clearing the store can't re-render (and refetch from) a finished test
  api.reset();
  jest.restoreAllMocks();
  delete global.fetch;
});
