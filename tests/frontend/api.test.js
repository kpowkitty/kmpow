import { act, render, screen } from '@testing-library/react';
import { ApiError, createApiStore, postJSON, useResource } from '../../src/lib/api';

const respond = (body, status = 200) => Promise.resolve({ ok: status < 300, status, json: async () => body });

function Reader({ url, store }) {
  const { data, error, loading } = useResource(url, store);
  return <p>{loading ? 'loading' : error ? `error ${error.status}` : data.name}</p>;
}

test('readers of one URL share a single request', async () => {
  const fetch = jest.fn(() => respond({ name: 'galaxy' }));
  const store = createApiStore(fetch);
  await act(async () => {
    render(<><Reader url="/api/galaxy/" store={store} /><Reader url="/api/galaxy/" store={store} /></>);
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getAllByText('galaxy')).toHaveLength(2);
});

test('a loaded URL is not fetched again', async () => {
  const fetch = jest.fn(() => respond({ name: 'about' }));
  const store = createApiStore(fetch);
  await store.load('/api/about/');
  await act(async () => { render(<Reader url="/api/about/" store={store} />); });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByText('about')).toBeInTheDocument();
});

test('a failure carries its status and is retried on the next load', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const fetch = jest.fn()
    .mockImplementationOnce(() => respond({ detail: 'Not found.' }, 404))
    .mockImplementationOnce(() => respond({ name: 'post' }));
  const store = createApiStore(fetch);

  await expect(store.load('/api/blogs/x/')).rejects.toEqual(expect.any(ApiError));
  expect(store.get('/api/blogs/x/').error.status).toBe(404);

  await expect(store.load('/api/blogs/x/')).resolves.toEqual({ name: 'post' });
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('postJSON sends JSON with the CSRF token', async () => {
  document.cookie = 'csrftoken=abc123';
  const fetch = jest.fn(() => respond({ ok: true }, 201));
  await expect(postJSON('/api/contact/', { name: 'Seed' }, fetch)).resolves.toEqual({ ok: true });
  expect(fetch).toHaveBeenCalledWith('/api/contact/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': 'abc123' },
    body: JSON.stringify({ name: 'Seed' }),
  });
});
