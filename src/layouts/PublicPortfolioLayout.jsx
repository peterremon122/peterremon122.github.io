import { Outlet } from 'react-router-dom';
import StageProvider from '../stage/StageProvider.jsx';
import Navigation from '../components/layout/Navigation.jsx';
import Footer from '../components/layout/Footer.jsx';
import MotionDirector from '../components/motion/MotionDirector.jsx';
import PageMetadata from '../components/layout/PageMetadata.jsx';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext.jsx';

function PublicRoutes() {
  const { t } = useLanguage();
  return (
    <>
      <PageMetadata />
      <a className="skip-link" href="#main-content">{t('common.skip')}</a>
      <div className="page-grid" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => <span key={index} />)}
      </div>
      <Navigation />
      <MotionDirector />
      <Outlet />
      <Footer />
    </>
  );
}

export default function PublicPortfolioLayout() {
  return (
    <LanguageProvider>
      <StageProvider>
        <PublicRoutes />
      </StageProvider>
    </LanguageProvider>
  );
}
