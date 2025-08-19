import axios from 'axios';

interface FootballAPIMatch {
  fixture: {
    id: number;
    date: string;
    status: {
      short: string; // "NS", "1H", "2H", "FT", "PST"
    };
    venue: {
      name: string;
    };
  };
  league: {
    id: number;
    name: string;
    round: string;
  };
  teams: {
    home: {
      name: string;
    };
    away: {
      name: string;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
}

interface FootballAPIResponse {
  response: FootballAPIMatch[];
}

export class FootballAPIService {
  private apiKey: string;
  private baseURL = 'https://v3.football.api-sports.io';
  private ligaMXId = 262; // Liga MX ID in API-Football

  constructor() {
    this.apiKey = process.env.FOOTBALL_API_KEY || process.env.API_FOOTBALL_KEY || '';
    if (!this.apiKey) {
      console.warn('Football API key not found. Set FOOTBALL_API_KEY or API_FOOTBALL_KEY environment variable.');
    }
  }

  private async makeRequest(endpoint: string, params: Record<string, any> = {}) {
    try {
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': 'v3.football.api-sports.io',
        },
        params,
      });
      return response.data;
    } catch (error) {
      console.error('Football API request failed:', error);
      throw new Error(`Football API error: ${error}`);
    }
  }

  async getTodayMatches() {
    const today = new Date().toISOString().split('T')[0];
    
    const data: FootballAPIResponse = await this.makeRequest('/fixtures', {
      league: this.ligaMXId,
      date: today,
      season: new Date().getFullYear(),
    });

    return data.response.map(this.transformMatch);
  }

  async getUpcomingMatches(days = 7) {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const data: FootballAPIResponse = await this.makeRequest('/fixtures', {
      league: this.ligaMXId,
      from,
      to,
      season: new Date().getFullYear(),
    });

    return data.response.map(this.transformMatch);
  }

  async getMatchById(apiMatchId: string) {
    const data: FootballAPIResponse = await this.makeRequest('/fixtures', {
      id: apiMatchId,
    });

    return data.response.length > 0 ? this.transformMatch(data.response[0]) : null;
  }

  private transformMatch(apiMatch: FootballAPIMatch) {
    const statusMap: Record<string, string> = {
      'NS': 'scheduled',
      '1H': 'live',
      'HT': 'live',
      '2H': 'live',
      'ET': 'live',
      'P': 'live',
      'FT': 'finished',
      'AET': 'finished',
      'PEN': 'finished',
      'PST': 'postponed',
      'CANC': 'postponed',
    };

    return {
      apiMatchId: apiMatch.fixture.id.toString(),
      homeTeam: apiMatch.teams.home.name,
      awayTeam: apiMatch.teams.away.name,
      homeScore: apiMatch.goals.home,
      awayScore: apiMatch.goals.away,
      matchDate: new Date(apiMatch.fixture.date),
      status: statusMap[apiMatch.fixture.status.short] || 'scheduled',
      competition: 'Liga MX',
      venue: apiMatch.fixture.venue.name,
      round: apiMatch.league.round,
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/status');
      return true;
    } catch {
      return false;
    }
  }
}

export const footballAPI = new FootballAPIService();
