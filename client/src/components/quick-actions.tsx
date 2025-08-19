import { useMutation } from "@tanstack/react-query";
import { Bell, RefreshCw, Download, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function QuickActions() {
  const { toast } = useToast();

  const testNotificationMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/notificaciones/prueba"),
    onSuccess: async (response) => {
      const result = await response.json();
      toast({
        title: "Notificación de prueba enviada",
        description: `Enviada a ${result.devicesSent} dispositivos (${result.successCount} exitosas, ${result.failureCount} fallidas)`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo enviar la notificación de prueba",
        variant: "destructive",
      });
    },
  });

  const refreshMatchesMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/partidos/actualizar"),
    onSuccess: () => {
      toast({
        title: "Partidos actualizados",
        description: "Los datos de partidos han sido actualizados desde la API",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudieron actualizar los partidos",
        variant: "destructive",
      });
    },
  });

  const handleSendTestNotification = () => {
    testNotificationMutation.mutate();
  };

  const handleRefreshMatches = () => {
    refreshMatchesMutation.mutate();
  };

  const handleExportLogs = () => {
    toast({
      title: "Función no disponible",
      description: "La exportación de logs se implementará próximamente",
    });
  };

  const handleOpenSettings = () => {
    toast({
      title: "Función no disponible", 
      description: "El panel de configuración se implementará próximamente",
    });
  };

  const actions = [
    {
      label: "Enviar Prueba",
      icon: Bell,
      onClick: handleSendTestNotification,
      loading: testNotificationMutation.isPending,
      className: "bg-primary text-white hover:bg-primary/90",
      testId: "button-send-test"
    },
    {
      label: "Actualizar API",
      icon: RefreshCw,
      onClick: handleRefreshMatches,
      loading: refreshMatchesMutation.isPending,
      className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
      testId: "button-refresh-api"
    },
    {
      label: "Exportar Logs",
      icon: Download,
      onClick: handleExportLogs,
      loading: false,
      className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
      testId: "button-export-logs"
    },
    {
      label: "Configurar",
      icon: Settings,
      onClick: handleOpenSettings,
      loading: false,
      className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
      testId: "button-configure"
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900" data-testid="text-quick-actions-title">
          Acciones Rápidas
        </h3>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="container-quick-actions">
          {actions.map((action) => {
            const Icon = action.icon;
            
            return (
              <button
                key={action.testId}
                className={`flex items-center justify-center px-4 py-3 rounded-lg transition-colors ${action.className} ${
                  action.loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={action.onClick}
                disabled={action.loading}
                data-testid={action.testId}
              >
                <Icon className={`w-6 h-6 mr-2 ${action.loading ? 'animate-spin' : ''}`} />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
