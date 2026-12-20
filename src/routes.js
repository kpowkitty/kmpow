import ContactMailIcon from '@mui/icons-material/ContactMail';
import DescriptionIcon from '@mui/icons-material/Description';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import AboutPage from './AboutPage.js';
import BlogPage from './BlogPage.js';
import ContactPage from './ContactPage.js';
import Galaxy from './galaxy/Galaxy.js';
import NotFound from './NotFound.js';
import ResumePage from './ResumePage.js';

// Every page, once. path/element are React Router's; nav is the nav-bar icon; twinkle is the
// TwinklyStars count (null: the galaxy draws its own stars).
export const ROUTES = [
  { path: '/', element: <Galaxy />, nav: HomeIcon, twinkle: null },
  { path: '/about', element: <AboutPage />, nav: InfoIcon, twinkle: 150 },
  { path: '/resume', element: <ResumePage />, nav: DescriptionIcon, twinkle: 300 },
  { path: '/contact', element: <ContactPage />, nav: ContactMailIcon, twinkle: 150 },
  { path: '/content/:slug', element: <BlogPage />, twinkle: 40 },
  { path: '*', element: <NotFound />, twinkle: 40 },
];

export const NAV_ROUTES = ROUTES.filter((route) => route.nav);
