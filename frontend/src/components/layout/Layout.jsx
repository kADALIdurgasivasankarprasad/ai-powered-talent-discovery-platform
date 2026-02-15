import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from '../common/Toast';

export default function Layout() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Sidebar />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, var(--cream-50) 0%, var(--cream-100) 100%)',
        position: 'relative'
      }}>
        {/* Subtle decorative gradient */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(218, 165, 32, 0.05) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
          zIndex: 0
        }} />

        <Header />
        <main style={{
          flex: 1,
          overflow: 'auto',
          padding: '32px',
          position: 'relative',
          zIndex: 1
        }}>
          <Outlet />
        </main>
      </div>
      <Toast />
    </div>
  );
}
