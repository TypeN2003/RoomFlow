import React, { useState, useEffect } from 'react';
import { MockDataProvider } from './context/MockDataContext';
import { useMockData } from './hooks/useMockData';
import { Sidebar, ActiveNavTab } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { ToastContainer } from './components/common/ToastContainer';
import { BookingModal } from './components/booking/BookingModal';
import { AppFooter } from './components/common/AppFooter';
import { Room } from './types';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { BookPage } from './pages/BookPage';
import { RoomsPage } from './pages/RoomsPage';
import { CalendarPage } from './pages/CalendarPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { HistoryPage } from './pages/HistoryPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminRoomsPage } from './pages/AdminRoomsPage';
import { LoginPage } from './pages/LoginPage';

interface NavigationParams {
  prefilledRoomId?: string;
  prefilledDate?: string;
  prefilledStartTime?: string;
  prefilledEndTime?: string;
  [key: string]: any;
}

const AppContent: React.FC = () => {
  const { currentUser, rooms, bookings, isAuthenticated } = useMockData();

  // Navigation State
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('dashboard');
  const [navParams, setNavParams] = useState<NavigationParams>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Global Quick Booking Modal State
  const [isQuickBookingOpen, setIsQuickBookingOpen] = useState<boolean>(false);
  const [quickBookingRoom, setQuickBookingRoom] = useState<Room | null>(null);

  // Support Hash / Tab Navigation with Role Guard
  const handleNavigate = (tab: ActiveNavTab, params?: NavigationParams) => {
    // If regular user attempts to access admin-only tabs, redirect safely
    if ((tab === 'history' || tab === 'admin-rooms') && currentUser.role !== 'admin') {
      setActiveTab('my-bookings');
      setNavParams({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTab(tab);
    setNavParams(params || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ensure user always lands on dashboard with clean params upon login
  useEffect(() => {
    if (isAuthenticated) {
      setActiveTab('dashboard');
      setNavParams({});
      window.location.hash = '/dashboard';
    }
  }, [isAuthenticated]);

  // Sync hash routing if user changes browser hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (
        hash &&
        [
          'dashboard',
          'book',
          'rooms',
          'calendar',
          'my-bookings',
          'history',
          'notifications',
          'settings',
          'admin-rooms'
        ].includes(hash)
      ) {
        if ((hash === 'history' || hash === 'admin-rooms') && currentUser.role !== 'admin') {
          setActiveTab('my-bookings');
        } else {
          setActiveTab(hash as ActiveNavTab);
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser.role]);

  // Update hash when activeTab changes
  useEffect(() => {
    if (isAuthenticated) {
      window.location.hash = `/${activeTab}`;
    }
  }, [activeTab, isAuthenticated]);

  // If not logged in, render the dedicated Login Portal
  if (!isAuthenticated) {
    return (
      <>
        <ToastContainer />
        <LoginPage />
      </>
    );
  }

  // Handler for booking a specific room from RoomsPage or elsewhere
  const handleBookRoom = (room: Room) => {
    handleNavigate('book', {
      prefilledRoomId: room.id
    });
  };

  const handleSearchSelect = (type: 'room' | 'booking', id: string) => {
    if (type === 'room') {
      const room = rooms.find(r => r.id === id);
      if (room) {
        handleBookRoom(room);
      }
    } else if (type === 'booking') {
      handleNavigate('my-bookings');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Toast Notification Layer */}
      <ToastContainer />

      {/* Main App Layout with responsive sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (Desktop + Mobile Drawer) */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleNavigate}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Right Main Content Area (with lg:ml-64 to offset the fixed sidebar on desktop) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen lg:ml-64">
          {/* Top Navbar */}
          <Navbar
            activeTab={activeTab}
            onSelectTab={handleNavigate}
            onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
            onSearchSelect={handleSearchSelect}
          />

          {/* Page Body Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
            {activeTab === 'dashboard' && (
              <DashboardPage
                onNavigate={handleNavigate}
                onBookRoom={handleBookRoom}
              />
            )}

            {activeTab === 'book' && (
              <BookPage
                onNavigate={handleNavigate}
                prefilledRoomId={navParams.prefilledRoomId}
                prefilledDate={navParams.prefilledDate}
                prefilledStartTime={navParams.prefilledStartTime}
                prefilledEndTime={navParams.prefilledEndTime}
              />
            )}

            {activeTab === 'rooms' && (
              <RoomsPage
                onNavigate={handleNavigate}
                onBookRoom={handleBookRoom}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarPage
                onNavigate={handleNavigate}
              />
            )}

            {activeTab === 'my-bookings' && (
              <MyBookingsPage
                onNavigate={handleNavigate}
              />
            )}

            {activeTab === 'history' && currentUser.role === 'admin' && (
              <HistoryPage />
            )}

            {activeTab === 'notifications' && (
              <NotificationsPage
                onNavigate={handleNavigate}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsPage />
            )}

            {activeTab === 'admin-rooms' && currentUser.role === 'admin' && (
              <AdminRoomsPage />
            )}
          </main>

          {/* Academic Prototype Reference Footer */}
          <AppFooter />
        </div>
      </div>

      {/* Global Quick Booking Modal */}
      <BookingModal
        isOpen={isQuickBookingOpen}
        onClose={() => {
          setIsQuickBookingOpen(false);
          setQuickBookingRoom(null);
        }}
        selectedRoom={quickBookingRoom}
        onSuccess={() => handleNavigate('my-bookings')}
      />
    </div>
  );
};

export default function App() {
  return (
    <MockDataProvider>
      <AppContent />
    </MockDataProvider>
  );
}
