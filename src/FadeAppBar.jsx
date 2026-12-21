import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router';
import { NAV_ROUTES } from './routes';
import { LAYOUT } from './theme/tokens';
import './FadeAppBar.css';

// The year the site went up: the footer's copyright runs from here to the current year.
const SITE_SINCE = 2025;

// Behind each bar: the stars show through, blurred and lightly tinted so the bar stays readable. Full strength over
// the bar's own height, then fading out over fadePx so there's no hard edge.
const BAR_PX = LAYOUT.barPx;
const SHADE = { blurPx: 5, tint: 0.35, fadePx: 30 };

const shadeFor = (position) => {
  const away = position === 'top' ? 'to bottom' : 'to top';
  const fade = `linear-gradient(${away}, #000 ${BAR_PX}px, transparent ${BAR_PX + SHADE.fadePx}px)`;
  return {
    position: 'fixed',
    left: 0,
    right: 0,
    [position]: 0,
    height: BAR_PX + SHADE.fadePx,
    backgroundColor: `rgba(0, 0, 0, ${SHADE.tint})`,
    backdropFilter: `blur(${SHADE.blurPx}px)`,
    maskImage: fade,
    pointerEvents: 'none',
    zIndex: 1100,
  };
};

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
          height: BAR_PX,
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
        © {SITE_SINCE}–{new Date().getFullYear()} kmpow | @kpowkitty
      </Typography>
      
      {/* Empty box for symmetry */}
      <Box sx={{ width: '30px' }}></Box>
    </Box>
  </>
)}
  </Toolbar>
    </AppBar>
      <Box sx={shadeFor(position)} />
    </>
  );
};

export default FadeAppBar;
