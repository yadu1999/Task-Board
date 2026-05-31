import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLogoutMutation } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { clearUser } from '../store/authSlice';
import { useNotifications } from '../hooks/useNotifications';
import CreateTaskModal from './CreateTaskModal';

const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [logout] = useLogoutMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notifications = useNotifications();
  const [showCreate, setShowCreate] = useState(false);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(clearUser());
      navigate('/login');
      notifications.info('Logged out successfully');
    } catch {
      notifications.error('Failed to logout');
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-dark-700 bg-dark-900/95 backdrop-blur-md">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shadow-glow group-hover:bg-brand-500 transition-colors">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  />
                </svg>
              </div>
              <div className="hidden sm:block">
                <span className="text-white font-bold text-lg">TaskBoard</span>
                <span className="text-dark-500 text-xs ml-1">Real-time</span>
              </div>
            </Link>

            {/* Right side */}
            {isAuthenticated && (
              <div className="flex items-center gap-3">
                {/* Create Task Button */}
                <button
                  onClick={() => setShowCreate(true)}
                  className="btn-primary text-sm py-2"
                  id="create-task-btn"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <span className="hidden sm:inline">New Task</span>
                </button>

                {/* User Menu */}
                <div className="flex items-center gap-3 pl-3 border-l border-dark-700">
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-sm font-medium text-dark-100">{user?.name}</span>
                    <span className="text-xs text-dark-500">{user?.email}</span>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-brand-700 flex items-center justify-center text-sm font-bold text-white border-2 border-brand-500/30">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
                    title="Logout"
                    id="logout-btn"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {showCreate && <CreateTaskModal onClose={() => setShowCreate(false)} />}
    </>
  );
};

export default Navbar;
