import { Box, Typography, Paper, Divider, Chip, Link } from '@mui/material';
import { Masonry } from '@mui/lab';
import ReactMarkdown from 'react-markdown';
import pluralize from 'pluralize';
import { Card, Note } from './components/Card';
import GlassPage from './components/GlassPage';
import LoadingStars from './LoadingStars';
import { useResource } from './lib/api';
import { COLOR } from './theme/tokens';

const pluralExceptions = {
  'API': 'APIs',
  'System Administration': 'System Administration',
  'Virtualization': 'Virtualization',
  'Backend': 'Backend',
  'Frontend': 'Frontend',
  'Documentation': 'Documentation',
};

const displayCategory = (category, count) =>
  count === 1 ? category : pluralExceptions[category] || pluralize(category);

const HEADING = { color: COLOR.green, fontWeight: 'bold' };
const MUTED = { color: 'rgba(255,255,255,0.7)' };
const DATES = { color: 'rgba(255,255,255,0.6)' };
const ITEM = { mb: 3 };

const CHIP = {
  backgroundColor: 'rgba(155, 61, 255, 0.2)',
  color: '#fff',
  border: '1px solid rgba(155, 61, 255, 0.5)',
  '&:hover': { backgroundColor: 'rgba(155, 61, 255, 0.3)' },
  lineHeight: 1.2,
  px: 1.5,
  py: 0.5,
  maxWidth: '100%',
  height: 'auto',
  '& .MuiChip-label': {
    whiteSpace: 'normal',
    overflow: 'visible',
    textOverflow: 'unset',
    lineHeight: 1.2,
    textAlign: 'center',
  },
};

// Shows `empty` instead of the children when there are no items.
const Section = ({ title, items, empty, children }) => (
  <Box sx={{ mb: 4 }}>
    <Typography variant="h4" sx={{ color: COLOR.accent, mb: 2, fontWeight: 'bold' }}>
      {title}
    </Typography>
    <Divider sx={{ bgcolor: COLOR.accentLine, mb: 3 }} />
    {items.length ? children : <Note>{empty}</Note>}
  </Box>
);

const TechStack = ({ tags }) =>
  tags?.length ? (
    <Typography variant="body2" sx={{ ...MUTED, mt: 1 }}>
      <strong>Tech Stack:</strong> {tags.map((tag) => tag.name).join(', ')}
    </Typography>
  ) : null;

const Description = ({ children }) => (
  <Box sx={{ mt: 2, color: '#fff', '& p': { lineHeight: 1.8 } }}>
    <ReactMarkdown>{children}</ReactMarkdown>
  </Box>
);

const LINKS = {
  p: ({ children }) => <span>{children}</span>,
  a: ({ href, children }) => <Link href={href} target="_blank" rel="noopener" sx={{ color: COLOR.link, ml: 1 }}>{children}</Link>,
};

const WorkExperienceItem = ({ work }) => (
  <Card sx={ITEM}>
    <Typography variant="h5" sx={HEADING}>{work.title}</Typography>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
      <Typography variant="h6" sx={{ color: '#fff' }}>{work.company}</Typography>
      <Typography variant="body2" sx={DATES}>
        {work.start_date} - {work.end_date}
      </Typography>
    </Box>

    {work.subtitle && (
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5, alignItems: 'center' }}>
        <Typography variant="body2" sx={MUTED}>{work.subtitle}</Typography>
        {work.links && <ReactMarkdown components={LINKS}>{work.links}</ReactMarkdown>}
      </Box>
    )}

    <TechStack tags={work.tech_tags} />
    <Description>{work.description}</Description>
  </Card>
);

const ProjectItem = ({ project }) => (
  <Card sx={ITEM}>
    <Link href={project.url} target="_blank" rel="noopener" sx={{ textDecoration: 'none' }}>
      <Typography variant="h5" sx={{ ...HEADING, '&:hover': { color: COLOR.accent } }}>
        {project.name}
      </Typography>
    </Link>
    <TechStack tags={project.tech_tags} />
    <Description>{project.description}</Description>
  </Card>
);

const EducationItem = ({ edu }) => (
  <Card sx={ITEM}>
    <Typography variant="h5" sx={HEADING}>{edu.school}</Typography>
    <Typography variant="h6" sx={{ color: '#fff', mt: 1 }}>{edu.degree}</Typography>
    <Typography variant="body2" sx={{ ...DATES, mt: 1 }}>
      Graduation: {edu.graduation_date}{edu.gpa ? ` | GPA: ${edu.gpa}` : ''}
    </Typography>
    {edu.additional_info && <Description>{edu.additional_info}</Description>}
  </Card>
);

const SkillCategoryItem = ({ category }) => (
  <Card component={Paper} sx={{ p: 2 }}>
    <Typography variant="h6" sx={{ ...HEADING, mb: 2 }}>
      {displayCategory(category.category, category.tags.length)}
    </Typography>
    <Masonry columns={{ xs: 1 }} spacing={1}>
      {category.tags.map((tag, i) => <Chip key={i} label={tag} sx={CHIP} />)}
    </Masonry>
  </Card>
);

export default function ResumePage() {
  const resources = [
    useResource('/api/resume/work-experience/'),
    useResource('/api/resume/projects/'),
    useResource('/api/resume/education/'),
    useResource('/api/tech-stack/'),
  ];

  if (resources.some((r) => r.loading)) return <LoadingStars />;

  if (resources.some((r) => r.error)) {
    return (
      <GlassPage title="Resume">
        <Note>The resume couldn&apos;t be loaded. Please try again later.</Note>
      </GlassPage>
    );
  }

  const [work, projects, education, skills] = resources.map((r) => r.data ?? []);

  return (
    <GlassPage title="Resume">
      <Section title="Work Experience" items={work} empty="No work experience added yet.">
        {work.map((w) => <WorkExperienceItem key={w.id} work={w} />)}
      </Section>

      <Section title="Projects" items={projects} empty="No projects added yet.">
        {projects.map((p) => <ProjectItem key={p.id} project={p} />)}
      </Section>

      <Section title="Education" items={education} empty="No education added yet.">
        {education.map((e) => <EducationItem key={e.id} edu={e} />)}
      </Section>

      <Section title="Skills and Passions" items={skills} empty="No skills added yet.">
        <Masonry columns={{ xs: 1, sm: 2, md: 3 }} spacing={2}>
          {skills.map((s, i) => <SkillCategoryItem key={i} category={s} />)}
        </Masonry>
      </Section>
    </GlassPage>
  );
}
