'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  HomeIcon,
  BuildingOffice2Icon,
  UserGroupIcon,
  DocumentTextIcon,
  XMarkIcon,
  FolderIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  BuildingOfficeIcon,
  BriefcaseIcon,
  TagIcon,
  CubeIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

interface NavGroup {
  name: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  children: NavItem[];
}

const simpleNavigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Products', href: '/products', icon: CubeIcon },
  { name: 'Demand Notes', href: '/demand-notes', icon: DocumentTextIcon },
];

const masterMenu: NavGroup = {
  name: 'Master',
  icon: FolderIcon,
  children: [
    { name: 'Organization Units', href: '/orgunits', icon: BuildingOffice2Icon },
    { name: 'Officers', href: '/officers', icon: UserGroupIcon },
    { name: 'Offices', href: '/offices', icon: BuildingOfficeIcon },
    { name: 'Designations', href: '/designations', icon: BriefcaseIcon },
    { name: 'Product Categories', href: '/product-categories', icon: TagIcon },
  ],
};

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('admin');
  
  const [masterOpen, setMasterOpen] = useState(() => {
    // Auto-expand if we're on a master submenu page
    return masterMenu.children.some(item => pathname.startsWith(item.href));
  });

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname.startsWith(href);
  };

  const isMasterActive = masterMenu.children.some(item => pathname.startsWith(item.href));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:inset-auto lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo / Header */}
        <div className="flex items-center justify-between h-16 px-4 bg-gray-800">
          <Link href="/dashboard" className="flex items-center">
            <span className="text-xl font-bold text-white">Bitoron</span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          <div className="space-y-1">
            {/* Simple navigation items */}
            {simpleNavigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={`
                    group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                    ${
                      active
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }
                  `}
                >
                  <item.icon
                    className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${active ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}
                    `}
                  />
                  {item.name}
                </Link>
              );
            })}

            {/* Admin-only: All Demand Notes */}
            {isAdmin && (
              <Link
                href="/all-demand-notes"
                onClick={onClose}
                className={`
                  group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                  ${
                    pathname.startsWith('/all-demand-notes')
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }
                `}
              >
                <ClipboardDocumentListIcon
                  className={`
                    mr-3 h-5 w-5 flex-shrink-0
                    ${pathname.startsWith('/all-demand-notes') ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}
                  `}
                />
                All Demand Notes
              </Link>
            )}

            {/* Master menu with submenu */}
            <div>
              <button
                onClick={() => setMasterOpen(!masterOpen)}
                className={`
                  w-full group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors
                  ${
                    isMasterActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }
                `}
              >
                <span className="flex items-center">
                  <masterMenu.icon
                    className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${isMasterActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}
                    `}
                  />
                  {masterMenu.name}
                </span>
                {masterOpen ? (
                  <ChevronDownIcon className="h-4 w-4 text-gray-400" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                )}
              </button>

              {/* Submenu items */}
              {masterOpen && (
                <div className="ml-4 mt-1 space-y-1">
                  {masterMenu.children.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={onClose}
                        className={`
                          group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                          ${
                            active
                              ? 'bg-gray-700 text-white'
                              : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                          }
                        `}
                      >
                        <item.icon
                          className={`
                            mr-3 h-4 w-4 flex-shrink-0
                            ${active ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}
                          `}
                        />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 px-4 py-4 border-t border-gray-700">
          <p className="text-xs text-gray-500 text-center">
            © 2026 Bitoron
          </p>
        </div>
      </aside>
    </>
  );
}
