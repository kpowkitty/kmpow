import Typography from '@mui/material/Typography';
import { Card, Note } from './components/Card';
import GlassPage from './components/GlassPage';
import LoadingStars from './LoadingStars';
import { useResource } from './lib/api';

const TEXT = { color: '#fff', lineHeight: 1.8 };

export default function AboutPage() {
  const { data, error, loading } = useResource('/api/about/');
  if (loading) return <LoadingStars message="Loading About Page..." />;

  if (error) {
    return (
      <GlassPage title="About Me">
        <Note>This page couldn&apos;t be loaded. Please try again later.</Note>
      </GlassPage>
    );
  }

  const about = data?.[0]; // the latest entry
  if (!about) {
    return (
      <GlassPage title="About Me">
        <Note>Nothing here yet.</Note>
      </GlassPage>
    );
  }

  const sections = [about.section_1, about.section_2, about.section_3].filter(Boolean);

  return (
    <GlassPage title={about.title || 'About Me'}>
      <Card sx={{ '& p + p': { mt: 2 } }}>
        {sections.map((text, i) => (
          <Typography key={i} variant="body1" sx={TEXT}>{text}</Typography>
        ))}
      </Card>
    </GlassPage>
  );
}
