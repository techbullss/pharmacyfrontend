"use client";

import { useState, useEffect } from "react";
import {
  
  ShoppingCartIcon,
  CubeIcon,
  UsersIcon,
  ArrowTrendingUpIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
  ClockIcon,
  ArchiveBoxIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { PillIcon } from "lucide-react";

type MonthlySalesData = {
  month: string;
  sales: number;
  prescriptions: number;
};

type PharmacyStats = {
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  revenueChange: number;
  totalPrescriptions: number;
  prescriptionsChange: number;
  inventoryValue: number;
  lowStockItems: number;
  nearExpiryItems: number;
  activePatients: number;
  monthlyBreakdown?: MonthlySalesData[];
};

type PharmacyActivity = {
  type: 'prescription' | 'sale' | 'restock' | 'alert' | 'expiry';
  message: string;
  details: string;
  amount?: string;
  time: string;
  status?: 'completed' | 'pending' | 'warning';
};

type TopMedication = {
  drugName: string;
  genericName: string;
  totalSold: number;
  totalRevenue: number;
  category: string;
};

type PharmacyDashboardDTO = {
  pharmacyStats: PharmacyStats;
  recentActivities: PharmacyActivity[];
  topMedications: TopMedication[];
  quickStats: Record<string, number>;
  categoryDistribution?: Array<{category: string; count: number; value: number}>;
};

export default function PharmacyDashboard() {
  const [user, setUser] = useState<{ name?: string; role?: string } | null>(null);
  const [dashboardData, setDashboardData] = useState<PharmacyDashboardDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('month');

  useEffect(() => {
    // Simulate user fetch
    setUser({ name: "Dr. Smith", role: "Pharmacist" });
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`http://localhost:8080/api/pharmacy/dashboard?range=${timeRange}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

      const data: PharmacyDashboardDTO = await res.json();
      setDashboardData(data);
    } catch (err) {
      console.error("Pharmacy dashboard fetch failed:", err);
      setError("Failed to load pharmacy dashboard. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount?: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount || 0);

  // Loading State
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 border-teal-600 rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pharmacy dashboard...</p>
        </div>
      </div>
    );

  // Error State
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md shadow-lg">
          <ExclamationTriangleIcon className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-red-700 mb-2">
            Error Loading Pharmacy Dashboard
          </h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );

  // Stats section for pharmacy
  const pharmacyStatsCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData?.pharmacyStats.totalRevenue),
      change: `${dashboardData?.pharmacyStats.revenueChange ?? 0}%`,
      icon: CurrencyDollarIcon,
      color: "teal",
      description: "All-time pharmacy revenue",
    },
    {
      title: "Active Prescriptions",
      value: dashboardData?.pharmacyStats.totalPrescriptions?.toLocaleString() ?? "0",
      change: `${dashboardData?.pharmacyStats.prescriptionsChange ?? 0}%`,
      icon: PillIcon,
      color: "blue",
      description: "Current active prescriptions",
    },
    {
      title: "Inventory Value",
      value: formatCurrency(dashboardData?.pharmacyStats.inventoryValue),
      change: "+2.3%",
      icon: ArchiveBoxIcon,
      color: "purple",
      description: "Total stock value",
    },
    {
      title: "Today's Revenue",
      value: formatCurrency(dashboardData?.pharmacyStats.todayRevenue),
      change: "+12.5%",
      icon: ShoppingCartIcon,
      color: "orange",
      description: "Revenue generated today",
    },
    {
      title: "Low Stock Alerts",
      value: dashboardData?.pharmacyStats.lowStockItems ?? 0,
      change: "-2",
      icon: ExclamationTriangleIcon,
      color: "red",
      description: "Items below reorder level",
    },
    {
      title: "Active Patients",
      value: dashboardData?.pharmacyStats.activePatients?.toLocaleString() ?? "0",
      change: "+5.2%",
      icon: UsersIcon,
      color: "green",
      description: "Patients with active prescriptions",
    },
  ];

  const getActivityIcon = (type: PharmacyActivity['type']) => {
    switch (type) {
      case 'prescription': return PillIcon;
      case 'sale': return ShoppingCartIcon;
      case 'restock': return TruckIcon;
      case 'alert': return ExclamationTriangleIcon;
      case 'expiry': return ClockIcon;
      default: return CheckCircleIcon;
    }
  };

  const getActivityColor = (type: PharmacyActivity['type']) => {
    switch (type) {
      case 'prescription': return 'bg-blue-100 text-blue-600';
      case 'sale': return 'bg-green-100 text-green-600';
      case 'restock': return 'bg-purple-100 text-purple-600';
      case 'alert': return 'bg-yellow-100 text-yellow-600';
      case 'expiry': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50 p-4 md:p-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pharmacy Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, <span className="font-semibold text-teal-700">{user?.name || "Pharmacist"}</span> 👨‍⚕️
          </p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex items-center space-x-2 bg-white rounded-lg p-1 border border-gray-200">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                timeRange === range
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {pharmacyStatsCards.map((stat, i) => {
          const Icon = stat.icon;
          const colorClasses = {
            teal: "text-teal-600 bg-teal-100",
            blue: "text-blue-600 bg-blue-100",
            purple: "text-purple-600 bg-purple-100",
            orange: "text-orange-600 bg-orange-100",
            red: "text-red-600 bg-red-100",
            green: "text-green-600 bg-green-100",
          }[stat.color];

          return (
            <div
              key={i}
              className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <div className="flex items-center mt-2">
                    <div
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        stat.change.startsWith("+") || !stat.change.includes("-")
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      <ArrowTrendingUpIcon className={`h-3 w-3 mr-1 ${
                        stat.change.startsWith("+") || !stat.change.includes("-")
                          ? "rotate-0"
                          : "rotate-180"
                      }`} />
                      {stat.change}
                    </div>
                    <p className="text-xs text-gray-500 ml-2">{stat.description}</p>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${colorClasses}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Section: Revenue Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue & Prescriptions Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2 sm:mb-0">
              Revenue & Prescriptions Overview
            </h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-teal-500 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Revenue</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Prescriptions</span>
              </div>
            </div>
          </div>
          <div className="h-72">
            {dashboardData?.pharmacyStats?.monthlyBreakdown ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboardData.pharmacyStats.monthlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(date) => {
                      const d = new Date(date);
                      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis 
                    yAxisId="left"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `KSh ${value}`}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value: any, name: string) => [
                      name === 'sales' ? `KSh ${value}` : value,
                      name === 'sales' ? 'Revenue' : 'Prescriptions'
                    ]}
                    labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric'
                    })}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="sales"
                    stroke="#0d9488"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Revenue"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="prescriptions"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Prescriptions"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                <PillIcon className="h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-500">No pharmacy data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Pharmacy Activities */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Pharmacy Activities
            </h2>
            <span className="text-xs font-medium px-2 py-1 bg-teal-100 text-teal-700 rounded-full">
              {dashboardData?.recentActivities?.length || 0} activities
            </span>
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
            {dashboardData?.recentActivities?.map((activity, i) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              return (
                <div
                  key={i}
                  className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-all border border-gray-100"
                >
                  <div className={`p-2 rounded-lg ${colorClass}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.message}
                      </p>
                      {activity.status && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          activity.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : activity.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {activity.status}
                        </span>
                      )}
                    </div>
                    {activity.details && (
                      <p className="text-sm text-gray-600 mt-1">
                        {activity.details}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      {activity.amount && (
                        <p className="text-sm font-semibold text-green-600">
                          {activity.amount}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 flex items-center">
                        <ClockIcon className="h-3 w-3 mr-1" />
                        {activity.time}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Top Medications & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Medications */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Top Selling Medications
          </h2>
          <div className="space-y-3">
            {dashboardData?.topMedications?.map((medication, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-teal-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-teal-700 font-semibold text-sm">
                      {i + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {medication.drugName}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <p className="text-xs text-gray-500">
                        {medication.genericName}
                      </p>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        {medication.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {formatCurrency(medication.totalRevenue)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {medication.totalSold} units
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Medication Categories
          </h2>
          <div className="h-72">
            {dashboardData?.categoryDistribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="category" 
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => value.toLocaleString()}
                  />
                  <Tooltip 
                    formatter={(value: any, name: string) => [
                      name === 'value' ? formatCurrency(value) : value,
                      name === 'value' ? 'Value' : 'Count'
                    ]}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#0d9488" 
                    radius={[4, 4, 0, 0]}
                    name="Item Count"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                <CubeIcon className="h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-500">No category data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions Footer */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Quick Actions</h3>
            <p className="text-xs text-gray-500">Common pharmacy tasks</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors">
              New Prescription
            </button>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
              Inventory Check
            </button>
            <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors">
              Generate Report
            </button>
            <button className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg transition-colors">
              Restock Items
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}