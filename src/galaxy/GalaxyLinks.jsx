import { Link } from 'react-router';
import { COLOR } from '../theme/tokens';

// Screen-reader only: reachable by Tab and assistive tech, invisible on screen.
const HIDDEN = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0,
};
// Without WebGL the same list is the page.
const SHOWN = { position: 'relative', height: '100%', overflowY: 'auto', boxSizing: 'border-box', padding: '96px 24px', textAlign: 'center' };
const HEADING = { color: '#43fc1e', fontSize: '16px', fontWeight: 'normal', margin: '24px 0 8px' };
const LIST = { listStyle: 'none', margin: 0, padding: 0 };
const LINK = { color: COLOR.link, lineHeight: 2 };

// A real link to every post, one list per constellation, in the API's order. Focusing a link shows its star
// (the fallback page has no star to show, so the handlers are optional).
export default function GalaxyLinks({ groups, visible, onFocusPost, onBlurPost }) {
  return (
    <nav aria-label="Blog posts" style={visible ? SHOWN : HIDDEN}>
      {[...groups].map(([category, posts]) => (
        <section key={category} aria-label={category}>
          <h2 style={HEADING}>{category}</h2>
          <ul style={LIST}>
            {posts.map((post) => (
              <li key={post.slug}>
                <Link to={`/content/${post.slug}`} style={LINK} onFocus={() => onFocusPost?.(post.slug)} onBlur={() => onBlurPost?.(post.slug)}>
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
