import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollManager } from './components/ScrollManager';
import { Spinner } from './components/States';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

const WorkIndex = lazy(() => import('./pages/WorkIndex'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const BlogIndex = lazy(() => import('./pages/BlogIndex'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

const fallback = <div className="page page--center"><Spinner /></div>;

function SiteLayout() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={fallback}><Outlet /></Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={fallback}><AdminApp /></Suspense>} />
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="work" element={<WorkIndex />} />
          <Route path="work/:slug" element={<CaseStudy />} />
          <Route path="blog" element={<BlogIndex />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
