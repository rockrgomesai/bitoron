'use client';

import { Bars3Icon, BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { User } from '@/types/auth';

interface HeaderProps {
  user: User | null;
  onMenuClick: () => void;
  onLogout: () => void;
}

export default function Header({ user, onMenuClick, onLogout }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left side - Menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>

        {/* Center - Page title (can be dynamic) */}
        <div className="flex-1 lg:ml-0 ml-4">
          <h1 className="text-lg font-semibold text-gray-900 lg:hidden">Bitoron</h1>
        </div>

        {/* Right side - User info and actions */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100">
            <BellIcon className="h-6 w-6" />
          </button>

          {/* User dropdown */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-700">{user?.email}</p>
              <p className="text-xs text-gray-500 capitalize">
                {user?.roles.join(', ')}
              </p>
            </div>
            <div className="relative">
              <button
                onClick={onLogout}
                className="flex items-center space-x-2 p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                title="Logout"
              >
                <UserCircleIcon className="h-8 w-8" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
