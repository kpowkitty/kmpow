import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Galaxy from '../../src/galaxy/Galaxy';
import GalaxyLinks from '../../src/galaxy/GalaxyLinks';
import { buildConstellations } from '../../src/galaxy/constellations';
import { galaxyCells } from '../../src/galaxy/instances';
import { mockApi, readSnapshot } from './support/mockApi';
import { currentPath, renderAt } from './support/render';

const GALAXY = readSnapshot('/api/galaxy/');
const { groups } = buildConstellations(GALAXY.stars, galaxyCells(GALAXY));
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const renderLinks = (props = {}) => render(
  <MemoryRouter>
    <GalaxyLinks groups={groups} visible={false} onFocusPost={() => {}} onBlurPost={() => {}} {...props} />
  </MemoryRouter>,
);

describe('GalaxyLinks', () => {
  test('a real link to every post, once, one list per constellation in the API order', () => {
    renderLinks();
    const nav = screen.getByRole('navigation', { name: 'Blog posts' });
    expect(within(nav).getAllByRole('heading').map((h) => h.textContent)).toEqual(['edge-cases', 'gsoc', 'jails', 'storybook']);
    const jails = within(nav).getByRole('region', { name: 'jails' });
    expect(within(jails).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/content/kyua-test', '/content/jails-part-two', '/content/jails-part-three',
    ]);
    const hrefs = within(nav).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs.sort()).toEqual(GALAXY.stars.map((s) => `/content/${s.slug}`).sort());
  });

  test('hidden on screen but still reachable', () => {
    renderLinks();
    expect(screen.getByRole('navigation', { name: 'Blog posts' })).toHaveStyle({ position: 'absolute', width: '1px', overflow: 'hidden' });
    expect(screen.getByRole('link', { name: 'Jails Part Two' })).toBeVisible();
  });

  test('focusing a link reports its post, and so does leaving it', () => {
    const onFocusPost = jest.fn();
    const onBlurPost = jest.fn();
    renderLinks({ onFocusPost, onBlurPost });
    const link = screen.getByRole('link', { name: 'Jails Part Two' });
    fireEvent.focus(link);
    fireEvent.blur(link);
    expect(onFocusPost).toHaveBeenCalledWith('jails-part-two');
    expect(onBlurPost).toHaveBeenCalledWith('jails-part-two');
  });
});

describe('Galaxy without WebGL', () => {
  const renderWithoutWebGL = async () => {
    mockApi();
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { renderAt(<Galaxy />); });
    await settle();
    return error;
  };

  test('shows the link list as the page and logs why', async () => {
    const error = await renderWithoutWebGL();
    expect(screen.getByRole('navigation', { name: 'Blog posts' })).toHaveStyle({ position: 'relative' });
    expect(screen.getAllByRole('link')).toHaveLength(GALAXY.stars.length);
    expect(error).toHaveBeenCalledWith('galaxy:', expect.objectContaining({ message: 'WebGL2 is unavailable' }));
  });

  test('its links open the post', async () => {
    await renderWithoutWebGL();
    fireEvent.click(screen.getByRole('link', { name: 'Storybook: A Two Part Tale' }));
    expect(currentPath(screen)).toBe('/content/storybook');
  });
});
