import { useQuery } from "@tanstack/react-query";
import { CheckCircle, AlertCircle, XCircle } from "lucide-react";

interface SystemStatus {
  matchMonitor: boolean;
  firebaseService: boolean;
  footballAPI: boolean;
  database: boolean;
}

export default function SystemStatus() {
  const { data: status, isLoading } = useQuery<SystemStatus>({
    queryKey: ["/api/sistema/estado"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const getStatusIcon = (isActive: boolean) => {
    if (isActive) {
      return <CheckCircle className="w-3 h-3 text-green-500" />;
    }
    return <XCircle className="w-3 h-3 text-red-500" />;
  };

  const getStatusText = (isActive: boolean) => {
    return isActive ? "Activo" : "Inactivo";
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? "text-green-600" : "text-red-600";
  };

  const services = [
    { name: "API Football", key: "footballAPI" as keyof SystemStatus },
    { name: "Firebase FCM", key: "firebaseService" as keyof SystemStatus },
    { name: "Monitoreo", key: "matchMonitor" as keyof SystemStatus },
    { name: "Base de Datos", key: "database" as keyof SystemStatus },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900" data-testid="text-system-status-title">
          Estado del Sistema
        </h3>
      </div>
      
      <div className="p-6 space-y-4" data-testid="container-system-status">
        {isLoading ? (
          <div className="space-y-4">
            {services.map((service) => (
              <div key={service.key} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-gray-200 rounded-full mr-3 animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">{service.name}</span>
                </div>
                <div className="w-12 h-4 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : (
          services.map((service) => {
            const isActive = status?.[service.key] ?? false;
            
            return (
              <div 
                key={service.key} 
                className="flex items-center justify-between"
                data-testid={`status-${service.key}`}
              >
                <div className="flex items-center">
                  {getStatusIcon(isActive)}
                  <span className="text-sm font-medium text-gray-700 ml-3">
                    {service.name}
                  </span>
                </div>
                <span className={`text-sm font-medium ${getStatusColor(isActive)}`}>
                  {getStatusText(isActive)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
