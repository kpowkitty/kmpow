import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { hash2, randomAt } from './galaxy/shaders/background.generated';
import './TwinklyStars.css';

// FNV-1a: a page's path → the seed for its stars, so each page always gets the same sky.
const seedOf = (text) => [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);

// The galaxy's own random source: one value per star and property, each a single step.
function starsFor(count, seed) {
  return Array.from({ length: count }, (_, i) => {
    const random = (property) => randomAt(hash2(i, property, seed), 0);
    const purple = i % 5 === 0;
    return {
      id: i,
      width: random(0) * 3 + 1,
      height: random(1) * 3 + 1,
      color: purple ? '#9b3dff' : '#2cfc03',
      top: random(2) * 100,
      left: random(3) * 100,
      animationDuration: random(4) * 5 + 3,
      opacity: random(5) * 0.5 + 0.5,
      boxShadow: purple ? '0 0 10px #9b3dff' : '0 0 5px #2cfc03',
    };
  });
}

const TwinklyStars = ({ count = 50, pageKey = '' }) => {
  const stars = useMemo(() => starsFor(count, seedOf(pageKey)), [count, pageKey]);

  return (
    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', zIndex: 0 }}>
      {stars.map((star) => (
        <Box
          key={star.id}
          sx={{
            position: 'absolute',
            width: star.width,
            height: star.height,
            backgroundColor: star.color,
            borderRadius: '50%',
            top: `${star.top}%`,
            left: `${star.left}%`,
            animation: `twinkle ${star.animationDuration}s infinite ease-in-out`,
            opacity: star.opacity,
            boxShadow: star.boxShadow,
          }}
        />
      ))}
    </Box>
  );
};

export default React.memo(TwinklyStars);
