import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SublyProvider } from './context/SublyContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import PageTransition from './components/layout/PageTransition';
import AuroraBackground from './components/backgrounds/AuroraBackground';
import DashboardLayout from './components/dashboard/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import CancelledPage from './pages/CancelledPage';
import DiscoverPage from './pages/DiscoverPage';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import Detected from './pages/Detected';
import UsageStats from './pages/UsageStats';
import Onboarding from './pages/Onboarding';
import AddSubscription from './pages/AddSubscription';
import Integrations from './pages/Integrations';
import AdminPage from './pages/AdminPage';
import PlanComparePage from './pages/PlanComparePage';
import RechargePage from './pages/RechargePage';
import ActionCenterPage from './pages/ActionCenterPage';
import HistoryPage from './pages/HistoryPage';


const queryClient = new QueryClient({
 defaultOptions: {
 queries: {
 refetchOnWindowFocus: false,
 retry: 1,
 },
 },
});

function ProtectedRoute({ children, requireAdmin = false }) {
 const { user, isLoading } = useAuth();
 const location = useLocation();

 if (isLoading) return null;
 if (!user) return <Navigate to="/login" replace />;
 if (user && !user.onboarding_completed && location.pathname !== '/onboarding') {
 return <Navigate to="/onboarding" replace />;
 }
 if (requireAdmin && !user.is_admin) return <Navigate to="/dashboard" replace />;
 return children;
}

function AnimatedRoutes() {
 const location = useLocation();

 return (
 <Routes location={location}>
 <Route path="/" element={<LandingPage />} />
 <Route path="/login" element={<LoginPage />} />
 <Route path="/signup" element={<SignupPage />} />
 <Route path="/onboarding" element={<PageTransition><Onboarding /></PageTransition>} />
 <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
 <Route path="/analytics" element={<PageTransition><Analytics /></PageTransition>} />
 <Route path="/detected" element={<PageTransition><Detected /></PageTransition>} />
 <Route path="/usage" element={<PageTransition><UsageStats /></PageTransition>} />
 <Route path="/integrations" element={<PageTransition><Integrations /></PageTransition>} />
 <Route path="/cancelled" element={<PageTransition><CancelledPage /></PageTransition>} />
 <Route path="/discover" element={<PageTransition><DiscoverPage /></PageTransition>} />
 <Route path="/settings" element={<PageTransition><Settings /></PageTransition>} />
 <Route path="/add" element={<PageTransition><AddSubscription /></PageTransition>} />
 <Route path="/compare" element={<PageTransition><PlanComparePage /></PageTransition>} />
 <Route path="/recharge" element={<PageTransition><RechargePage /></PageTransition>} />
 <Route path="/manage" element={<PageTransition><ActionCenterPage /></PageTransition>} />
 <Route path="/history" element={<PageTransition><HistoryPage /></PageTransition>} />
 <Route
 path="/admin"
 element={
 <ProtectedRoute requireAdmin>
 <PageTransition><AdminPage /></PageTransition>
 </ProtectedRoute>
 }
 />
 <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
 </Routes>
 );
}

function AppLayout() {
 const location = useLocation();
 const publicRoutes = ['/', '/login', '/signup', '/onboarding'];
 const isInternal = !publicRoutes.includes(location.pathname);

 return (
 <div className={`relative min-h-screen font-sans transition-colors duration-300 ${isInternal ? 'bg-[#F8F9FA] dark:bg-[#0f111a] text-primary ' : 'bg-bg-base text-text-2'}`}>
 {!isInternal && <AuroraBackground />}
 {!isInternal && <Navbar />}
 
 {isInternal ? (
 <DashboardLayout>
 <AnimatedRoutes />
 </DashboardLayout>
 ) : (
 <AnimatedRoutes />
 )}
 
 <Toaster
 position="bottom-right"
 toastOptions={{
 style: {
 background: '#111111',
 color: '#C4C4D4',
 border: '1px solid rgba(255,255,255,0.07)',
 borderRadius: '12px',
 fontFamily: 'Inter, sans-serif',
 fontSize: '14px',
 },
 success: {
 iconTheme: { primary: '#10B981', secondary: '#111111' },
 },
 error: {
 iconTheme: { primary: '#E50914', secondary: '#111111' },
 },
 }}
 />
 </div>
 );
}

export default function App() {
 return (
 <QueryClientProvider client={queryClient}>
 <AuthProvider>
 <ThemeProvider>
 <SublyProvider>
 <BrowserRouter>
 <AppLayout />
 </BrowserRouter>
 </SublyProvider>
 </ThemeProvider>
 </AuthProvider>
 </QueryClientProvider>
 );
}
// Trigger HMR 3
