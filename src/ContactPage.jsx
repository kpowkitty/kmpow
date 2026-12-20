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

function ContactPage() {
  const [formStatus, setFormStatus] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const HandleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const HandleSubmit = async (e) => {
    e.preventDefault();

    try {
      setFormStatus("submitting");
      await postJSON('/api/contact/', formData);
      setFormStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setFormStatus("error");
      console.error("Error submitting form:", error);
    }
  };

  return (
    <GlassPage title="Contact Me" intro={INTRO}>
          <Box component="form" onSubmit={HandleSubmit}>
            <Typography variant="h5" sx={{ mb: 3, color: '#9b3dff' }}>
              Send a Message
            </Typography>

            {formStatus === 'success' && (
              <Alert 
                severity="success" 
                sx={{ mb: 3, '& .MuiAlert-message': { color: 'text.primary' } }}
              >
                Thank you for your message! I'll get back to you soon.
              </Alert>
            )}
            
            {formStatus === 'error' && (
              <Alert 
                severity="error"
                sx={{ mb: 3, '& .MuiAlert-message': { color: 'text.primary' } }}
              >
                Sorry, there was a problem sending your message. Please try again.
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Name"
              margin="normal"
              required
              onChange={HandleChange}
              type="name"
              name="name"
              variant="outlined"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(155, 61, 255, 0.5)' },
                  '&:hover fieldset': { borderColor: '#9b3dff' },
                  '&.Mui-focused fieldset': { borderColor: '#9b3dff' },
                },
                '& .MuiInputLabel-root': { color: '#ccc' },
                '& .MuiOutlinedInput-input': { color: 'white' },
              }}
            />
            
            <TextField
              fullWidth
              label="Email"
              margin="normal"
              required
              onChange={HandleChange}
              type="email"
              name="email"
              variant="outlined"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(155, 61, 255, 0.5)' },
                  '&:hover fieldset': { borderColor: '#9b3dff' },
                  '&.Mui-focused fieldset': { borderColor: '#9b3dff' },
                },
                '& .MuiInputLabel-root': { color: '#ccc' },
                '& .MuiOutlinedInput-input': { color: 'white' },
              }}
            />
            
            <TextField
              fullWidth
              label="Message"
              margin="normal"
              type="message"
              name="message"
              required
              onChange={HandleChange}
              multiline
              rows={4}
              variant="outlined"
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(155, 61, 255, 0.5)' },
                  '&:hover fieldset': { borderColor: '#9b3dff' },
                  '&.Mui-focused fieldset': { borderColor: '#9b3dff' },
                },
                '& .MuiInputLabel-root': { color: '#ccc' },
                '& .MuiOutlinedInput-input': { color: 'white' },
              }}
            />
            
            <Button
              type="submit"
              variant="outlined"
              endIcon={formStatus === 'submitting' ? null : <SendIcon />}
              disabled={formStatus === 'submitting'}
              sx={{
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
                py: 1.5,
              }}
            >
              {formStatus === 'submitting' ? 'Sending...' : 'Send Message'}
            </Button>
          </Box>
    </GlassPage>
  );
};

export default ContactPage;
