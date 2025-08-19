import { Smartphone, Calendar, Bell, Activity } from "lucide-react";
import { DashboardStatsResponseType } from "@shared/schema";

interface StatsCardsProps {
  stats?: DashboardStatsResponseType;
  loading: boolean;
}

export default function StatsCards({ stats, loading }: StatsCardsProps) {
  const cards = [
    {
      title: "Dispositivos Registrados",
      value: stats?.registeredDevices || 0,
      icon: Smartphone,
      change: "+12%",
      changeLabel: "vs mes anterior",
      color: "text-primary",
      bgColor: "bg-primary/10",
      testId: "stat-devices"
    },
    {
      title: "Partidos Hoy",
      value: stats?.todayMatches || 0,
      icon: Calendar,
      change: "Liga MX",
      changeLabel: "Apertura 2025",
      color: "text-accent",
      bgColor: "bg-accent/10",
      testId: "stat-matches"
    },
    {
      title: "Notificaciones Enviadas",
      value: stats?.sentNotifications || 0,
      icon: Bell,
      change: "98.2%",
      changeLabel: "tasa de entrega",
      color: "text-green-600",
      bgColor: "bg-green-100",
      testId: "stat-notifications"
    },
    {
      title: "API Calls Hoy",
      value: stats?.apiCalls || 0,
      icon: Activity,
      change: "Límite:",
      changeLabel: "10,000/día",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      testId: "stat-api-calls"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <div 
            key={index} 
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            data-testid={card.testId}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2" data-testid={`${card.testId}-value`}>
                  {loading ? "..." : card.value.toLocaleString()}
                </p>
              </div>
              <div className={`p-3 ${card.bgColor} rounded-lg`}>
                <Icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className={`text-sm font-medium ${card.color}`}>
                {card.change}
              </span>
              <span className="text-sm text-gray-500 ml-2">{card.changeLabel}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
