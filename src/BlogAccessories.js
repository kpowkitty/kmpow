import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useState, useEffect } from "react";
import { IconButton, Box } from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import { useGalaxy } from './galaxy/useGalaxy';
import './BlogAccessories.css';

function BlogAccessories() {
  const [showButton, setShowButton] = useState(false);
  const navigate = useNavigate();
  const { slug } = useParams();
  const { constellations } = useGalaxy();
  const { prev, next } = constellations?.neighbors.get(slug) ?? {};

  useEffect(() => {
    const handleScroll = () => setShowButton(window.scrollY > 200);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Box className="blog-container">
      {/* Left Arrow - Goes to previous or home */}
      <IconButton
        onClick={() => navigate(prev ? `/content/${prev.slug}` : "/")}
        sx={{ position: 'fixed', top: '12vh', left: 32, right: 'auto', zIndex: 1000 }}
      >
        <ArrowBackIosIcon className='back-button' />
      </IconButton>

      {/* Right Arrow - Only shows if there's a next blog */}
      {next && (
        <IconButton
          onClick={() => navigate(`/content/${next.slug}`)}
          sx={{ position: 'fixed', top: '12vh', right: 16, left: 'auto', zIndex: 1000 }}
        >
          <ArrowForwardIosIcon sx={{ color: '#7E00E6', fontSize: '26px' }} />
        </IconButton>
      )}

      {/* Scroll to top button */}
      <IconButton
        onClick={scrollToTop}
        sx={{
          position: 'fixed',       // make bottom work
          bottom: '12vh',          // distance from bottom
          right: 32,                // distance from left
          zIndex: 1500,            // above fade bar
          display: showButton ? 'flex' : 'none' // toggle visibility
        }}
      >
        <KeyboardArrowUpIcon className='up-button' />
      </IconButton>

    </Box>
  );
}

export default BlogAccessories;
