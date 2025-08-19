import { useQuery } from "@tanstack/react-query";
import { Bell, Clock } from "lucide-react";

interface RecentNotification {
  id: string;
  title: string;
  body: string;
  devicesSent: number;
  successCount: number;
  failureCount: number;
  sentAt: string;
}

export default function RecentNotifications() {
  const { data: notifications, isLoading } = useQuery<RecentNotification[]>({
    queryKey: ["/api/notificaciones/recientes"],
    refetchInterval: 60000, // Refetch every minute
  });

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const sentDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - sentDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "hace un momento";
    if (diffInMinutes === 1) return "hace 1 minuto";
    if (diffInMinutes < 60) return `hace ${diffInMinutes} minutos`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours === 1) return "hace 1 hora";
    if (diffInHours < 24) return `hace ${diffInHours} horas`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "hace 1 día";
    return `hace ${diffInDays} días`;
  };

  const getNotificationColor = (title: string) => {
    if (title.includes("Nuevo partido")) return "bg-primary";
    if (title.includes("iniciado")) return "bg-accent";
    if (title.includes("dispositivos")) return "bg-green-500";
    return "bg-blue-500";
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900" data-testid="text-recent-notifications-title">
          Notificaciones Recientes
        </h3>
      </div>
      
      <div className="p-6" data-testid="container-recent-notifications">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-start space-x-3 animate-pulse">
                <div className="w-2 h-2 bg-gray-200 rounded-full mt-2"></div>
                <div className="flex-1 min-w-0">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !notifications?.length ? (
          <div className="text-center py-8" data-testid="empty-notifications">
            <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No hay notificaciones recientes</p>
            <p className="text-sm text-gray-400 mt-2">Las notificaciones aparecerán aquí cuando se envíen</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(notification => (
              <div 
                key={notification.id} 
                className="flex items-start space-x-3"
                data-testid={`notification-${notification.id}`}
              >
                <div className={`flex-shrink-0 w-2 h-2 ${getNotificationColor(notification.title)} rounded-full mt-2`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900" data-testid={`notification-title-${notification.id}`}>
                    {notification.title}
                  </p>
                  <p className="text-xs text-gray-500 flex items-center" data-testid={`notification-time-${notification.id}`}>
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTimeAgo(notification.sentAt)}
                  </p>
                  {notification.devicesSent > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      {notification.successCount}/{notification.devicesSent} enviadas
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
