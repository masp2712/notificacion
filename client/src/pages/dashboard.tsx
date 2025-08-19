import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import StatsCards from "@/components/stats-cards";
import TodayMatches from "@/components/today-matches";
import SystemStatus from "@/components/system-status";
import RecentNotifications from "@/components/recent-notifications";
import QuickActions from "@/components/quick-actions";
import { DashboardStatsResponseType } from "@shared/schema";
import { useState } from "react";
import { Menu, X, Bell } from "lucide-react";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStatsResponseType>({
    queryKey: ["/api/stats"],
  });

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
          data-testid="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition duration-200 ease-in-out z-50 lg:z-30`}>
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 lg:ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <button
                className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                data-testid="button-toggle-sidebar"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <h2 className="text-2xl font-semibold text-gray-800" data-testid="text-dashboard-title">Dashboard</h2>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center px-3 py-2 bg-primary/10 text-primary rounded-lg" data-testid="status-system">
                <div className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                <span className="text-sm font-medium">Sistema Activo</span>
              </div>
              
              <button className="p-2 text-gray-500 hover:text-gray-700 relative" data-testid="button-notifications">
                <Bell className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  3
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="p-6 space-y-6">
          {/* Stats cards */}
          <StatsCards stats={stats} loading={statsLoading} />

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's matches - takes 2 columns */}
            <div className="lg:col-span-2">
              <TodayMatches />
            </div>

            {/* System status and notifications */}
            <div className="space-y-6">
              <SystemStatus />
              <RecentNotifications />
            </div>
          </div>

          {/* Quick actions */}
          <QuickActions />
        </div>
      </main>
    </div>
  );
}
