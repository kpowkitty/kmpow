import { Box, Typography } from '@mui/material';
import GlassPage from './components/GlassPage';
import LoadingStars from './LoadingStars';
import { useResource } from './lib/api';

const AboutPage = () => {
  const { data, loading } = useResource('/api/about/');
  const aboutContent = data?.[0] ?? null; // the latest entry

  if (loading) return <LoadingStars message="Loading About Page..." />;

  return (
    <GlassPage title={aboutContent.title || 'About Me'}>
          <Box
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid rgba(155, 61, 255, 0.3)',
              backgroundColor: 'rgba(155, 61, 255, 0.05)',
            }}
          >
            {aboutContent.section_1 && (
              <Typography variant="body1" sx={{ color: '#fff', lineHeight: 1.8, mb: 2 }}>
                {aboutContent.section_1}
              </Typography>
            )}

            {aboutContent.section_2 && (
              <Typography variant="body1" sx={{ color: '#fff', lineHeight: 1.8, mb: 2 }}>
                {aboutContent.section_2}
              </Typography>
            )}

            {aboutContent.section_3 && (
              <Typography variant="body1" sx={{ color: '#fff', lineHeight: 1.8 }}>
                {aboutContent.section_3}
              </Typography>
            )}
          </Box>
    </GlassPage>
  );
};

export default AboutPage;
