import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Clock, Play, CheckCircle, Calendar } from "lucide-react";
import { TodayMatchesResponseType } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

export default function TodayMatches() {
  const { data: matchesData, isLoading, refetch, isFetching } = useQuery<TodayMatchesResponseType>({
    queryKey: ["/api/partidos/hoy"],
  });

  const handleRefresh = () => {
    refetch();
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      scheduled: { icon: Clock, text: "Programado", className: "bg-green-100 text-green-800" },
      live: { icon: Play, text: "En vivo", className: "bg-blue-100 text-blue-800" },
      finished: { icon: CheckCircle, text: "Finalizado", className: "bg-gray-100 text-gray-800" },
      postponed: { icon: Clock, text: "Pospuesto", className: "bg-red-100 text-red-800" },
    };

    const badge = badges[status as keyof typeof badges] || badges.scheduled;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.className}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.text}
      </span>
    );
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatScore = (homeScore: number | null, awayScore: number | null, status: string) => {
    if (status === 'finished' && homeScore !== null && awayScore !== null) {
      return `${homeScore}-${awayScore}`;
    }
    return 'VS';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900" data-testid="text-today-matches-title">
            Partidos de Hoy
          </h3>
          <button
            className="text-primary hover:text-primary/80 text-sm font-medium flex items-center"
            onClick={handleRefresh}
            disabled={isFetching}
            data-testid="button-refresh-matches"
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>
      
      <div className="p-6" data-testid="container-matches">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                    <div className="h-6 bg-gray-200 rounded w-8"></div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !matchesData?.matches.length ? (
          <div className="text-center py-8" data-testid="empty-matches">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No hay partidos programados para hoy</p>
            <p className="text-sm text-gray-400 mt-2">Los partidos aparecerán aquí cuando sean detectados por el sistema</p>
          </div>
        ) : (
          <div className="space-y-4">
            {matchesData.matches.map(match => (
              <div 
                key={match.id} 
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                data-testid={`match-${match.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900" data-testid={`match-home-${match.id}`}>
                      {match.homeTeam}
                    </div>
                    <div className="text-xs text-gray-500">Local</div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900" data-testid={`match-score-${match.id}`}>
                    {formatScore(match.homeScore, match.awayScore, match.status)}
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900" data-testid={`match-away-${match.id}`}>
                      {match.awayTeam}
                    </div>
                    <div className="text-xs text-gray-500">Visitante</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900" data-testid={`match-time-${match.id}`}>
                    {match.status === 'finished' ? 'Final' : formatTime(match.matchDate)}
                  </div>
                  <div className="flex items-center justify-end mt-1">
                    {getStatusBadge(match.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
