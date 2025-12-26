'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  BeakerIcon,
  UserPlusIcon,
  ReceiptRefundIcon,
  DocumentTextIcon,
  BuildingStorefrontIcon,
  ClockIcon,
  ChartPieIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  ArchiveBoxIcon,
  DocumentChartBarIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Pill, Stethoscope, Syringe, Thermometer } from 'lucide-react';

export default function PharmacySidebar() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon, badge: null },
    { name: 'Pharmacy POS', path: '/dashboard/PharmacyPOS', icon: BuildingStorefrontIcon, badge: 'NEW' },
    { name: 'Drug Inventory', path: '/dashboard/DrugInventory', icon: Pill },
    { name: 'Prescriptions', path: '/dashboard/Prescriptions', icon: ClipboardDocumentListIcon, badge: 'Rx' },
    { name: 'Patient Sales', path: '/dashboard/PharmacySales', icon: CurrencyDollarIcon },
    { name: 'Drug Purchases', path: '/dashboard/DrugPurchases', icon: TruckIcon },
    { name: 'Suppliers', path: '/dashboard/Suppliers', icon: UserGroupIcon },
    { name: 'Insurance Claims', path: '/dashboard/Insurance', icon: ShieldCheckIcon },
    { name: 'Patient Accounts', path: '/dashboard/Patients', icon: UserPlusIcon },
    { name: 'Returns', path: '/dashboard/Returns', icon: ReceiptRefundIcon },
    { name: 'Expired Drugs', path: '/dashboard/Expired', icon: ExclamationTriangleIcon, badge: '⚠️' },
    { name: 'Reports & Analytics', path: '/dashboard/Reports', icon: ChartPieIcon },
    { name: 'Staff Management', path: '/dashboard/Staff', icon: UsersIcon },
    { name: 'Settings', path: '/dashboard/Settings', icon: Cog6ToothIcon },
  ];

  const pharmacyStats = {
    lowStock: 12,
    nearExpiry: 8,
    pendingPrescriptions: 5,
    todaysSales: 47
  };

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path);

  return (
    <aside className={`bg-gradient-to-b from-blue-50 to-teal-50 border-r border-blue-100 p-4 h-screen sticky top-0 overflow-y-auto transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      {/* Pharmacy Logo & Header */}
      <div className="flex items-center justify-between mb-8">
        <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center w-full'}`}>
          <div className="p-2 bg-teal-500 rounded-lg">
            <Pill className="h-6 w-6 text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="text-lg font-bold text-blue-800">PharmacyPOS</h1>
              <p className="text-xs text-blue-400">Medical Management</p>
            </div>
          )}
        </div>
        
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 transition-colors"
        >
          <svg 
            className={`w-4 h-4 text-blue-500 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Pharmacy Quick Stats (only when expanded) */}
      {sidebarOpen && (
        <div className="mb-6 p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-blue-100 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <div className="text-xs text-blue-500 mb-1">Low Stock</div>
              <div className="text-sm font-bold text-amber-600">{pharmacyStats.lowStock}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-blue-500 mb-1">Near Expiry</div>
              <div className="text-sm font-bold text-amber-600">{pharmacyStats.nearExpiry}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-blue-500 mb-1">Rx Pending</div>
              <div className="text-sm font-bold text-blue-600">{pharmacyStats.pendingPrescriptions}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-blue-500 mb-1">Today's Sales</div>
              <div className="text-sm font-bold text-green-600">{pharmacyStats.todaysSales}</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex flex-col space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`group relative flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-md'
                  : 'text-blue-700 hover:bg-white/50 hover:shadow-sm'
              }`}
            >
              <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${active ? 'bg-white/20' : 'bg-blue-100 group-hover:bg-blue-200'}`}>
                <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-blue-500'}`} />
              </div>
              
              {sidebarOpen && (
                <>
                  <span className="ml-3 text-sm font-medium">{item.name}</span>
                  {item.badge && (
                    <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                      active 
                        ? 'bg-white/30 text-white' 
                        : item.badge === 'NEW' 
                          ? 'bg-teal-100 text-teal-700' 
                          : item.badge === 'Rx'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              
              {/* Tooltip for collapsed state */}
              {!sidebarOpen && (
                <div className="absolute left-full ml-2 px-3 py-2 bg-blue-800 text-white text-sm rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap">
                  {item.name}
                  {item.badge && <span className="ml-2 text-xs opacity-75">{item.badge}</span>}
                </div>
              )}
              
              {/* Active indicator line */}
              {active && sidebarOpen && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full"></div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Separator */}
      <div className="my-6 border-t border-blue-200"></div>

      {/* Pharmacy Info Footer (only when expanded) */}
      {sidebarOpen && (
        <div className="mt-auto pt-4 border-t border-blue-200">
          <div className="p-3 bg-white/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-blue-100 rounded">
                <ClockIcon className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-blue-500">Hours</p>
                <p className="text-sm font-medium text-blue-700">8AM - 10PM</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-teal-100 rounded">
                <ShieldCheckIcon className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="text-xs text-blue-500">License</p>
                <p className="text-sm font-medium text-blue-700">PCPB Valid</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-xs text-blue-400">© 2024 PharmacyPOS</p>
            <p className="text-xs text-blue-300">v2.1.0</p>
          </div>
        </div>
      )}

      {/* Collapsed Footer */}
      {!sidebarOpen && (
        <div className="mt-auto pt-4">
          <div className="flex flex-col items-center space-y-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ClockIcon className="h-5 w-5 text-blue-500" />
            </div>
            <div className="p-2 bg-teal-100 rounded-lg">
              <ShieldCheckIcon className="h-5 w-5 text-teal-500" />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}