import { useState } from 'react';
import { Box, Typography, IconButton, TextField, Button, Alert } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import SendIcon from '@mui/icons-material/Send';
import GlassPage from './components/GlassPage';
import { postJSON } from './lib/api';
import { COLOR } from './theme/tokens';

const SOCIAL = [
  { label: 'github', href: 'https://github.com/kpowkitty', Icon: GitHubIcon },
  { label: 'linkedin', href: 'https://linkedin.com/in/kpowkitty', Icon: LinkedInIcon },
];

const SOCIAL_BUTTON = {
  color: 'white',
  '&:hover': { color: COLOR.accent, transform: 'scale(1.1)' },
  transition: 'all 0.3s ease',
};

const INTRO = (
  <>
    <Typography variant="h6" sx={{ textAlign: 'center', color: '#ccc', fontSize: '13px' }}>
      Discrepancy in one of my blogs? Please let me know.
    </Typography>
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mb: 4 }}>
      {SOCIAL.map(({ label, href, Icon }) => (
        <IconButton key={label} aria-label={label} size="large" href={href} target="_blank" sx={SOCIAL_BUTTON}>
          <Icon fontSize="large" />
        </IconButton>
      ))}
    </Box>
  </>
);

const FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'message', label: 'Message', multiline: true, rows: 4 },
];

const EMPTY = { name: '', email: '', message: '' };

const FIELD = {
  mb: 2,
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: 'rgba(155, 61, 255, 0.5)' },
    '&:hover fieldset': { borderColor: COLOR.accent },
    '&.Mui-focused fieldset': { borderColor: COLOR.accent },
  },
  '& .MuiInputLabel-root': { color: '#ccc' },
  '& .MuiOutlinedInput-input': { color: 'white' },
};

const ALERTS = {
  success: { severity: 'success', text: "Thank you for your message! I'll get back to you soon." },
  error: { severity: 'error', text: 'Sorry, there was a problem sending your message. Please try again.' },
};

const SEND_BUTTON = {
  mt: 1,
  py: 1.5,
  color: 'white',
  borderColor: 'white',
  transition: 'all 0.3s ease',
  '&:hover': {
    color: COLOR.accent,
    borderColor: COLOR.accent,
    bgcolor: 'transparent',
    transform: 'scale(1.05)',
  },
  '&.Mui-disabled': {
    color: 'rgba(255, 255, 255, 0.5)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
};

export default function ContactPage() {
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(EMPTY);
  const sending = status === 'submitting';
  const alert = ALERTS[status];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus('submitting');
      await postJSON('/api/contact/', form);
      setStatus('success');
      setForm(EMPTY);
    } catch (error) {
      setStatus('error');
      console.error('Error submitting form:', error);
    }
  };

  return (
    <GlassPage title="Contact Me" intro={INTRO}>
      <Box component="form" onSubmit={handleSubmit}>
        <Typography variant="h5" sx={{ mb: 3, color: COLOR.accent }}>
          Send a Message
        </Typography>

        {alert && (
          <Alert severity={alert.severity} sx={{ mb: 3, '& .MuiAlert-message': { color: 'text.primary' } }}>
            {alert.text}
          </Alert>
        )}

        {FIELDS.map(({ name, ...field }) => (
          <TextField
            key={name}
            name={name}
            value={form[name]}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
            variant="outlined"
            sx={FIELD}
            {...field}
          />
        ))}

        <Button type="submit" variant="outlined" endIcon={sending ? null : <SendIcon />} disabled={sending} sx={SEND_BUTTON}>
          {sending ? 'Sending...' : 'Send Message'}
        </Button>
      </Box>
    </GlassPage>
  );
}
