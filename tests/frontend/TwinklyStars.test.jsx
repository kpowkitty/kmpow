import { render } from '@testing-library/react';
import TwinklyStars from '../../src/TwinklyStars';

const sky = (props) => {
  const { container, unmount } = render(<TwinklyStars {...props} />);
  const stars = [...container.firstChild.children];
  const html = container.innerHTML;
  unmount();
  return { stars, html };
};

test('the same page always gets the same stars', () => {
  expect(sky({ count: 20, pageKey: '/about' }).html).toBe(sky({ count: 20, pageKey: '/about' }).html);
});

test('different pages get different stars', () => {
  expect(sky({ count: 20, pageKey: '/about' }).html).not.toBe(sky({ count: 20, pageKey: '/resume' }).html);
});

test('draws `count` stars', () => {
  expect(sky({ count: 7, pageKey: '/contact' }).stars).toHaveLength(7);
});
