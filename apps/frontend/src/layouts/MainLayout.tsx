import React from 'react';
import Navbar from '../components/Navbar';
import NotificationContainer from '../components/Notification';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <NotificationContainer />
    </div>
  );
};

export default MainLayout;
