import { useParams } from 'react-router';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import Container from '@mui/material/Container';
import { PrismAsyncLight as SyntaxHighlighter } from 'react-syntax-highlighter'; // each language loads on first use
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import './BlogPage.css';
import BlogAccessories from './BlogAccessories';
import GlassPage from './components/GlassPage';
import { useResource } from './lib/api';
import NotFound from './NotFound';
import { COLOR } from './theme/tokens';

// Define custom style for variables
const customStyle = {
  ...oneDark,
  'variable': {
    color: '#EBEA00', // Custom color for variables (e.g., bash variable)
  },
  'operator': {
    color: '#EBEA00', // Custom color for keywords
  },
  'string': {
    color: '#FF7700',
  },
  'comment': {
    color: '#EDE6ED',
  }
  // Add more customizations here if necessary
};

const GREEN = COLOR.blogGreen;

const MARKDOWN = {
  fontFamily: "'Source Sans 3'",
  '& pre': { wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'normal' },
  '& p, & li, & h1, & h2, & h3, & h4': { color: GREEN },
  '& ol': { color: GREEN, paddingLeft: '1.2em', marginBottom: '0.5em' },
  '& li': { marginBottom: '0.5em' },
  '& h1, & h2, & h4': { textAlign: 'center' },
  '& h1, & h2': { border: 'none' },
  '& h3': { borderBottom: `2px solid ${GREEN}` },
  '& hr': {
    width: 'calc(100% + 32px)',
    marginLeft: '-16px',
    marginRight: '-16px',
    border: 'none',
    borderTop: `1px solid ${GREEN}`,
  },
};

const CodeBlock = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return match ? (
    <div style={{ position: 'relative' }}>
      <SyntaxHighlighter
        style={customStyle}
        language={match[1]}
        PreTag="div"
        customStyle={{
          fontFamily: 'monospace',
          color: '#FF00EE',
          backgroundColor: '#1b1c1f',
        }}
        codeTagProps={{
          style: {
            fontSize: '15px',
            fontFamily: 'monospace',
          }
        }}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
      <button
        onClick={handleCopy}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: '#333842',
          color: '#FFFFFF',
          border: 'none',
          padding: '4px 8px',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  ) : (
    <code className={className} style={{ fontFamily: 'monospace' }}>
      {children}
    </code>
  );
};

export default function BlogPage() {
  const { slug } = useParams();
  const { data, error } = useResource(`/api/blogs/${slug}/`);
  if (error?.status === 404) return <NotFound />;
  const content = error ? 'Error loading blog.' : data?.content ?? '';

  return (
    <GlassPage controls={<BlogAccessories />}>
      <Container className="blog-container" disableGutters maxWidth={false} sx={MARKDOWN}>
        <ReactMarkdown rehypePlugins={[rehypeRaw]} remarkPlugins={[remarkGfm]} components={{ code: CodeBlock }}>
          {content}
        </ReactMarkdown>
      </Container>
    </GlassPage>
  );
}
