import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { 
  MapPin, 
  User, 
  Search,
  ChevronDown,
  Heart,
  FileText,
  Package,
  Users,
  Shield,
  Settings
} from 'lucide-react';

interface HeaderProps {
  currentScreen: string;
  onScreenChange: (screen: string) => void;
  user?: { name: string; email: string; isAdmin?: boolean } | null;
  onLogout?: () => void;
}

export function Header({ currentScreen, onScreenChange, user, onLogout }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const navItems = [
    { id: 'dashboard', label: 'Holiday Packages', icon: Package },
    { id: 'destinations', label: 'Destinations', icon: MapPin },
    { id: 'community', label: 'Community', icon: Users }
  ];

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50">
      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => onScreenChange('dashboard')}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <span className="font-bold text-xl text-red-500">HolidayHub</span>
            </div>

            {/* Main Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentScreen === item.id ? "default" : "ghost"}
                    onClick={() => onScreenChange(item.id)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                );
              })}
            </nav>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2">
              <Search className="w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search destinations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-none bg-transparent text-sm w-64"
              />
            </div>



            {/* Admin Access (when not logged in) */}
            {!user && (
              <Button 
                variant="outline" 
                onClick={() => onScreenChange('admin-access-guide')}
                className="hidden sm:flex items-center gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
              >
                <Shield className="w-4 h-4" />
                Admin Access
              </Button>
            )}

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" />
                      <AvatarFallback className={user.isAdmin ? "bg-blue-600 text-white" : ""}>
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline">
                      Hi, {user.name.split(' ')[0]}
                      {user.isAdmin && <span className="text-xs text-blue-600 ml-1">(Admin)</span>}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    My Account
                    {user.isAdmin && (
                      <div className="text-xs text-blue-600 font-normal">Administrator</div>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {user.isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => onScreenChange('admin-dashboard')}>
                        <Settings className="mr-2 h-4 w-4" />
                        Admin Dashboard
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  
                  <DropdownMenuItem onClick={() => onScreenChange('my-trips')}>
                    <FileText className="mr-2 h-4 w-4" />
                    My Bookings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onScreenChange('wishlist')}>
                    <Heart className="mr-2 h-4 w-4" />
                    Wishlist
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onScreenChange('profile')}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout}>
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={() => onScreenChange('admin-login')}>
                  <Shield className="w-4 h-4 mr-1 sm:mr-0 sm:hidden" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
                <Button variant="ghost" onClick={() => onScreenChange('login')}>
                  Login
                </Button>
                <Button onClick={() => onScreenChange('signup')}>
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden border-t border-border">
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
    </header>
  );
}