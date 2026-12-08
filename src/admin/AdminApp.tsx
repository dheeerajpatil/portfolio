import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { ConfirmProvider, ToastProvider } from './ui';
import { AdminLayout } from './AdminLayout';
import Login from './Login';
import { isBackendConfigured } from '../lib/config';
import { Spinner } from '../components/States';
import { useSeo } from '../lib/seo';
import './admin.css';

const Dashboard = lazy(() => import('./Dashboard'));
const Posts = lazy(() => import('./Posts'));
const PostEditor = lazy(() => import('./PostEditor'));
const Categories = lazy(() => import('./Categories'));
const Tags = lazy(() => import('./Tags'));
const Media = lazy(() => import('./Media'));
const Messages = lazy(() => import('./Messages'));
const Preview = lazy(() => import('./Preview'));

function Guard({ children }: { children: ReactNode }) {
  const { session, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="a-center"><Spinner /></div>;
  if (!session || !isAdmin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

export default function AdminApp() {
  useSeo({ title: 'Admin', noindex: true, path: '/admin' });
  if (!isBackendConfigured) {
    return (
      <div className="admin a-login">
        <div className="a-login__card">
          <h1>Backend not connected</h1>
          <p>Set <code>VITE_API_BASE_URL</code> to your PHP API (see README → “Local setup with XAMPP”), then restart or rebuild the site.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="admin">
      <AuthProvider>
        <ToastProvider>
          <ConfirmProvider>
            <Suspense fallback={<div className="a-center"><Spinner /></div>}>
              <Routes>
                <Route path="login" element={<Login />} />
                <Route path="preview/:id" element={<Guard><Preview /></Guard>} />
                <Route element={<Guard><AdminLayout /></Guard>}>
                  <Route index element={<Dashboard />} />
                  <Route path="posts" element={<Posts />} />
                  <Route path="posts/new" element={<PostEditor />} />
                  <Route path="posts/:id" element={<PostEditor />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="tags" element={<Tags />} />
                  <Route path="media" element={<Media />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </ConfirmProvider>
        </ToastProvider>
      </AuthProvider>
    </div>
  );
}
