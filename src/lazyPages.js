import { lazy } from 'react';

// Pages that load on first visit. The galaxy is the landing page, so it stays in the main bundle.
export const AboutPage = lazy(() => import('./AboutPage'));
export const BlogPage = lazy(() => import('./BlogPage'));
export const ContactPage = lazy(() => import('./ContactPage'));
export const ResumePage = lazy(() => import('./ResumePage'));
