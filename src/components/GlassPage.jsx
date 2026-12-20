import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { COLOR } from '../theme/tokens';

// Top-aligned, so every page's panel starts the same distance below the top bar, however long it is.
// border-box: the side padding must fit inside width 100%, or the page overflows and the panel sits off-center.
const PAGE = {
  boxSizing: 'border-box',
  position: 'relative',
  width: '100%',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  overflowX: 'hidden',
  color: 'white',
  padding: { xs: 2, md: 4 },
  pt: 10,
  pb: 10,
};

const COLUMN = { position: 'relative', zIndex: 1, margin: '0 auto', marginTop: '12vh' };

const PANEL = {
  padding: 4,
  backgroundColor: COLOR.glass,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${COLOR.accentLine}`,
  borderRadius: 2,
};

const TITLE = { textAlign: 'center', color: COLOR.accent, fontWeight: 'bold', mb: 1 };
const DIVIDER = { bgcolor: COLOR.accentLine, my: 4 };

// A full-height page with one frosted panel. `title` (+ optional `intro` under it) heads the panel with a divider;
// `controls` render beside the panel (fixed-position page controls).
export default function GlassPage({ title, intro, controls, children }) {
  return (
    <Box sx={PAGE}>
      {controls}
      <Container maxWidth="md" sx={COLUMN}>
        <Paper elevation={6} sx={PANEL}>
          {title && (
            <>
              <Typography variant="h3" sx={TITLE}>{title}</Typography>
              {intro}
              <Divider sx={DIVIDER} />
            </>
          )}
          {children}
        </Paper>
      </Container>
    </Box>
  );
}
