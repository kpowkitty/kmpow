import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router';
import { NAV_ROUTES } from './routes';
import './FadeAppBar.css';

const FadeAppBar = ({ position = "top" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      <AppBar 
        position="fixed" 
        color="transparent"
        elevation={0}
        sx={{
          top: position === "top" ? 0 : "auto",
          bottom: position === "bottom" ? 0 : "auto",
          transition: "transform 0.3s ease-in-out",
          transform: "translateY(0)",
          backdropFilter: "blur(5px)",
          height: "50px",
          zIndex: 1200,
          background: "transparent",
        }}
      >
        <Toolbar>
          {position === "top" ? (
            <>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: "#9b3dff" }}>
                kat's blog  
                <span className="subtitle">
                 it's written in the stars
                </span>
              </Typography>
              <Box>
                {NAV_ROUTES.map(({ path, nav: Icon }) => (
                  <IconButton
                    key={path}
                    color="inherit"
                    onClick={() => navigate(path)}
                    sx={{
                      color: location.pathname === path ? "#9b3dff" : "#fff",
                      "&:hover": { color: "#9b3dff" }
                    }}
                  >
                    <Icon />
                  </IconButton>
                ))}
              </Box>
            </>
          ) : (
            <>
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      width: '100%', 
      height: '50px' 
    }}>
      {/* Logo on the left */}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <img 
          src="/FREEBSD_Logo_Horiz_Neg_RGB.png" 
          alt="Logo" 
          style={{ 
            height: '20px', 
            marginRight: '10px',
            marginBottom: '10px',
            opacity: 0.8
          }} 
        />
      </Box>
      
      {/* Copyright text */}
      <Typography variant="body2" sx={{ color: "#fff", opacity: 0.7, marginBottom: '10px' }}>
        © 2025 kmpow | @kpowkitty
      </Typography>
      
      {/* Empty box for symmetry */}
      <Box sx={{ width: '30px' }}></Box>
    </Box>
  </>
)}
  </Toolbar>
    </AppBar>
      {/* Extended Gradient Shadow */}
      <Box
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          top: position === "top" ? 0 : "auto",
          bottom: position === "bottom" ? 0 : "auto",
          height: position === "top" ? "25vh" : "35vh",
          background: position === "top" 
            ? "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 20%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0) 100%)"
            : "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 20%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0) 100%)",
          pointerEvents: "none",
          zIndex: 1100,
          transition: "opacity 0.3s ease-in-out",
        }}
      />
    </>
  );
};

export default FadeAppBar;
