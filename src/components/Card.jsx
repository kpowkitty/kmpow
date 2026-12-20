import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { COLOR } from '../theme/tokens';

const CARD = {
  p: 3,
  borderRadius: 2,
  border: `1px solid ${COLOR.accentLine}`,
  backgroundColor: COLOR.accentWash,
};

const NOTE = { color: 'rgba(255,255,255,0.5)', fontStyle: 'italic' };

export function Card({ component, sx, children }) {
  return <Box component={component} sx={[CARD, sx]}>{children}</Box>;
}

export function Note({ children }) {
  return <Typography sx={NOTE}>{children}</Typography>;
}
