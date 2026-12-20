import { useEffect, useSyncExternalStore } from 'react';

export class ApiError extends Error {
  constructor(url, status) {
    super(`${url}: HTTP ${status}`);
    this.status = status;
  }
}

const LOADING = Object.freeze({ data: undefined, error: undefined, loading: true });

async function readJSON(response, url) {
  if (!response.ok) throw new ApiError(url, response.status);
  return response.json();
}

// One entry per URL, fetched once per page load and shared by every reader. Readers subscribe and re-render when
// their entry changes. Failures aren't kept, so the next load retries.
export function createApiStore(fetchImpl = (url, init) => fetch(url, init)) {
  const entries = new Map();
  const pending = new Map();
  const listeners = new Set();

  const set = (url, entry) => {
    entries.set(url, entry);
    listeners.forEach((listener) => listener());
  };

  return {
    get: (url) => entries.get(url) ?? LOADING,

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    load(url) {
      const entry = entries.get(url);
      if (entry && !entry.loading && !entry.error) return Promise.resolve(entry.data);
      if (!pending.has(url)) {
        if (entry) set(url, LOADING);
        pending.set(url, fetchImpl(url)
          .then((response) => readJSON(response, url))
          .then(
            (data) => { set(url, { data, error: undefined, loading: false }); return data; },
            (error) => {
              console.error('api:', error);
              set(url, { data: undefined, error, loading: false });
              throw error;
            },
          )
          .finally(() => pending.delete(url)));
      }
      return pending.get(url);
    },

    reset() {
      entries.clear();
      pending.clear();
      listeners.forEach((listener) => listener());
    },
  };
}

export const api = createApiStore();

// { data, error, loading } for a GET endpoint; the first reader starts the fetch.
export function useResource(url, store = api) {
  const entry = useSyncExternalStore(store.subscribe, () => store.get(url));
  useEffect(() => {
    store.load(url).catch(() => {}); // the error is in the entry
  }, [store, url]);
  return entry;
}

function cookie(name) {
  return document.cookie.split('; ').find((pair) => pair.startsWith(`${name}=`))?.slice(name.length + 1);
}

export async function postJSON(url, body, fetchImpl = (u, init) => fetch(u, init)) {
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': cookie('csrftoken') ?? '' },
    body: JSON.stringify(body),
  });
  return readJSON(response, url);
}
