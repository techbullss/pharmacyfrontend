"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  CurrencyDollarIcon,
  TruckIcon,
  UserGroupIcon,
  CreditCardIcon,
  UsersIcon,
  UserIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { useState } from 'react';
import Header from "./components/Header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon },
    { name: 'Inventory', path: '/dashboard/inventory', icon: ClipboardDocumentListIcon },
    { name: 'Sales', path: '/dashboard/sales', icon: CurrencyDollarIcon },
    { name: 'Purchases', path: '/dashboard/purchases', icon: TruckIcon },
    { name: 'Suppliers', path: '/dashboard/suppliers', icon: UserGroupIcon },
    { name: 'Creditors', path: '/dashboard/creditors', icon: CreditCardIcon },
    { name: 'Debtors', path: '/dashboard/debtors', icon: UsersIcon },
    { name: 'Employees', path: '/dashboard/employes', icon: UserIcon },
    { name: 'Expenditures', path: '/dashboard/expenditure', icon: CurrencyDollarIcon },
    { name: 'Reports', path: '/dashboard/reports', icon: ChartBarIcon },
    { name: 'Users', path: '/dashboard/users', icon: UserGroupIcon },
   
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex min-h-screen bg-white">
      {/* Sidebar */}
      <aside className={`
        bg-gradient-to-b from-blue-50 to-gray-50 border-r border-gray-200
        h-screen sticky top-0 transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'w-72' : 'w-20'}
        hidden md:flex flex-col
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-blue-500 rounded-lg"></div>
              <h1 className="text-xl font-bold text-gray-800">Pharmacy</h1>
            </div>
          ) : (
            <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-blue-500 rounded-lg mx-auto"></div>
          )}
          
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-white/50 transition-colors"
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
            ) : (
              <ChevronRightIcon className="h-5 w-5 text-gray-600" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`
                    flex items-center rounded-xl transition-all duration-200
                    ${active 
                      ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-lg' 
                      : 'text-gray-700 hover:bg-white/80 hover:shadow-md'
                    }
                    ${sidebarOpen ? 'px-4 py-3 space-x-3' : 'px-3 py-3 justify-center'}
                  `}
                  title={!sidebarOpen ? item.name : ''}
                >
                  {/* Icon Container */}
                  <div className={`
                    flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center
                    ${active 
                      ? 'bg-white/20' 
                      : 'bg-white shadow-sm'
                    }
                  `}>
                    <Icon className={`
                      h-5 w-5
                      ${active ? 'text-white' : 'text-teal-600'}
                    `} />
                  </div>
                  
                  {/* Text - Hidden when sidebar collapsed */}
                  {sidebarOpen && (
                    <span className="font-medium text-sm truncate">
                      {item.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
        
        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className="p-4 border-t border-gray-200">
            <div className="text-xs text-gray-500 text-center">
              Pharmacy System v1.0
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header - Always visible */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
          <div className="px-4 py-3">
            {/* Mobile Toggle Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors mr-4"
            >
              {sidebarOpen ? (
                <ChevronLeftIcon className="h-6 w-6 text-gray-600" />
              ) : (
                <ChevronRightIcon className="h-6 w-6 text-gray-600" />
              )}
            </button>
            
            {/* Header Component */}
            <Header />
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 bg-gray-50">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div className={`
        fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden
        ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
      `} onClick={() => setSidebarOpen(false)} />

      {/* Mobile Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-blue-50 to-gray-50
        border-r border-gray-200 shadow-2xl transform transition-transform duration-300
        md:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Mobile Sidebar Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-blue-500 rounded-lg"></div>
            <h1 className="text-xl font-bold text-gray-800">Pharmacy</h1>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/50 transition-colors"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav className="p-4 overflow-y-auto h-[calc(100vh-80px)]">
          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center px-4 py-3 rounded-xl transition-all duration-200
                    ${active 
                      ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-lg' 
                      : 'text-gray-700 hover:bg-white/80 hover:shadow-md'
                    }
                    space-x-3
                  `}
                >
                  <div className={`
                    flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center
                    ${active 
                      ? 'bg-white/20' 
                      : 'bg-white shadow-sm'
                    }
                  `}>
                    <Icon className={`
                      h-5 w-5
                      ${active ? 'text-white' : 'text-teal-600'}
                    `} />
                  </div>
                  <span className="font-medium text-sm">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}