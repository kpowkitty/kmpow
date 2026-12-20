import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import '../BlogPage.css';

// border-box: BlogPage.css gives this width: 100%, so the side padding must fit inside it (else the page overflows
// and the panel sits off-center).
const PAGE = {
  boxSizing: 'border-box',
  position: 'relative',
  minHeight: '100vh',
  backgroundColor: 'transparent',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  padding: { xs: 2, md: 4 },
  pb: 10,
  pt: 10,
};

const COLUMN = {
  position: 'relative',
  zIndex: 1,
  margin: '0 auto',
  marginTop: '12vh',
};

const PANEL = {
  padding: 4,
  backgroundColor: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(155, 61, 255, 0.3)',
  borderRadius: 2,
};

// A full-height page with one frosted panel. `controls` render beside the panel (fixed-position page controls).
export default function GlassPage({ controls, children }) {
  return (
    <Box className="blog-content" sx={PAGE}>
      {controls}
      <Container maxWidth="md" sx={COLUMN}>
        <Paper elevation={6} sx={PANEL}>
          {children}
        </Paper>
      </Container>
    </Box>
  );
}
