import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Home, MapPin, Calendar, Search, User, Settings } from "lucide-react";

interface NavigationProps {
  currentScreen: string;
  onScreenChange: (screen: string) => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export function Navigation({ currentScreen, onScreenChange, user, onLogout }: NavigationProps) {
  if (!user) return null;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'my-trips', label: 'My Trips', icon: MapPin },
    { id: 'city-search', label: 'Explore', icon: Search },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-semibold text-sm">GT</span>
              </div>
              <span className="font-semibold text-lg">GlobeTrotter</span>
            </div>

            {/* Main Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentScreen === item.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => onScreenChange(item.id)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Welcome back,</span>
              <span className="text-sm font-medium">{user.name}</span>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onScreenChange('profile')}
            >
              <Settings className="w-4 h-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-border">
          <div className="flex items-center justify-around py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={currentScreen === item.id ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onScreenChange(item.id)}
                  className="flex flex-col gap-1 h-auto py-2"
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs">{item.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}