import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import GlassPage from './components/GlassPage';
import { COLOR } from './theme/tokens';

const TEXT = { color: '#2DE600', textAlign: 'center' };

export default function NotFound() {
  return (
    <GlassPage>
      <Typography variant="h4" component="h1" sx={TEXT}>
        Page not found
      </Typography>
      <Typography sx={{ ...TEXT, mt: 2 }}>
        <Link to="/" style={{ color: COLOR.link }}>Back to the galaxy</Link>
      </Typography>
    </GlassPage>
  );
}
