import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortfolioProvider } from '../data/store';
import { MotionProvider } from '../motion/MotionProvider';
import { SmoothScroll } from '../motion/SmoothScroll';
import { HomePage } from './HomePage';
import { ProjectDetailPage } from './ProjectDetailPage';
import { ArticlesPage } from './ArticlesPage';
import { ArticleDetailPage } from './ArticleDetailPage';
import { CertificatesPage } from './CertificatesPage';
import { AdminPage } from './AdminPage';

export const PortfolioApp: React.FC = () => {
  return (
    <PortfolioProvider>
      <MotionProvider>
        <SmoothScroll>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/en" element={<HomePage initialLocale="en" />} />
              <Route path="/id" element={<HomePage initialLocale="id" />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/:locale/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/:locale/articles" element={<ArticlesPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/:locale/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/:locale/certificates" element={<CertificatesPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SmoothScroll>
      </MotionProvider>
    </PortfolioProvider>
  );
};

export default PortfolioApp;
