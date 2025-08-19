import { useLocation } from "wouter";
import { 
  Home, 
  FileText, 
  Smartphone, 
  Calendar, 
  Bell, 
  Settings 
} from "lucide-react";

const navigationItems = [
  { name: "Dashboard", href: "/", icon: Home, current: true },
  { name: "API Docs", href: "/api-docs", icon: FileText, current: false },
  { name: "Dispositivos", href: "/dispositivos", icon: Smartphone, current: false },
  { name: "Partidos", href: "/partidos", icon: Calendar, current: false },
  { name: "Notificaciones", href: "/notificaciones", icon: Bell, current: false },
  { name: "Configuración", href: "/configuracion", icon: Settings, current: false },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-secondary text-white h-full">
      <div className="flex items-center justify-center h-16 bg-primary">
        <h1 className="text-xl font-bold" data-testid="text-brand">Liga MX API</h1>
      </div>
      
      <nav className="mt-8">
        <div className="px-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'text-gray-100 bg-primary/20 border-r-2 border-primary'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
                data-testid={`link-${item.name.toLowerCase()}`}
              >
                <Icon className="w-6 h-6 mr-3" />
                {item.name}
              </a>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
