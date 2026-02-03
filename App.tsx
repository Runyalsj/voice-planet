
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { authService } from './services/auth';
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import SquarePage from './pages/SquarePage';
import RecordPage from './pages/RecordPage';
import ChatListPage from './pages/ChatListPage';
import ChatDetailPage from './pages/ChatDetailPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import NotificationPage from './pages/NotificationPage';
import UserActionPage from './pages/UserActionPage';
import AllMoodLogsPage from './pages/AllMoodLogsPage';
import BottomNav from './components/BottomNav';

const AppContent: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check initial session
    authService.getCurrentUser().then(user => {
      setIsLoggedIn(!!user);
    });

    // Listen for auth changes
    const { data: { subscription } } = authService.onAuthStateChange((session) => {
      setIsLoggedIn(!!session);
    });

    const timer = setTimeout(() => setShowSplash(false), 2000);

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  if (showSplash) return <SplashPage />;
  if (isLoggedIn === null) return null; // Or a loading spinner

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/login');
  };

  const hideNavPaths = ['/login', '/register', '/record'];
  const isChatDetail = location.pathname.startsWith('/chat/') && location.pathname !== '/chat';
  const isActionPage = location.pathname.startsWith('/user-action/');
  const isAllLogsPage = location.pathname === '/all-moods';

  const showNav = isLoggedIn &&
    !hideNavPaths.includes(location.pathname) &&
    !isChatDetail &&
    !isActionPage &&
    !isAllLogsPage;

  return (
    <div className="min-h-screen bg-background-dark text-white font-sans max-w-md mx-auto shadow-2xl relative overflow-x-hidden">
      <Routes>
        {!isLoggedIn ? (
          <>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route path="/" element={<HomePage />} />
            <Route path="/square" element={<SquarePage />} />
            <Route path="/all-moods" element={<AllMoodLogsPage />} />
            <Route path="/record" element={<RecordPage onFinish={() => navigate('/')} />} />
            <Route path="/chat" element={<ChatListPage />} />
            <Route path="/chat/:id" element={<ChatDetailPage />} />
            <Route path="/profile" element={<ProfilePage onLogout={handleLogout} />} />
            <Route path="/profile/:id" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/user-action/:id" element={<UserActionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
      {showNav && <BottomNav />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
