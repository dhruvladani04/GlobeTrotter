import { useState, useEffect } from "react";
import { supabase, apiCall } from './utils/supabase/client';
import { LoginSignup } from "./components/LoginSignup";
import { Header } from "./components/Header";
import { HolidayDashboard } from "./components/HolidayDashboard";
import { PackageResults } from "./components/PackageResults";
import { MyTrips } from "./components/MyTrips";
import { UserProfile } from "./components/UserProfile";
import { Destinations } from "./components/Destinations";
import { Community } from "./components/Community";
import { Wishlist } from "./components/Wishlist";
import { AdminLogin } from "./components/AdminLogin";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdminAccessGuide } from "./components/AdminAccessGuide";
import { CreateTrip } from "./components/CreateTrip";
import { MakePayment } from "./components/MakePayment";
import { TripDetails } from "./components/TripDetails";

interface User {
  name: string;
  email: string;
  isAdmin?: boolean;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] =
    useState("dashboard");
  const [previousScreen, setPreviousScreen] =
    useState("dashboard");
  const [screenData, setScreenData] = useState<any>(null);

  // Check for existing session on app load
  useEffect(() => {
    const checkSession = async () => {
      try {
        // Initialize demo data on first app load
        try {
          await apiCall('/init-demo-data', {
            method: 'POST'
          });
          console.log('Demo data initialized');
        } catch (initError) {
          console.log('Demo data initialization skipped:', initError);
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Set user from session
          setUser({
            name: session.user.user_metadata.name || 'User',
            email: session.user.email!,
            isAdmin: session.user.user_metadata.role === 'admin'
          });
        }
      } catch (error) {
        console.error('Session check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          setUser(null);
          setCurrentScreen('dashboard');
        } else if (session?.user) {
          setUser({
            name: session.user.user_metadata.name || 'User',
            email: session.user.email!,
            isAdmin: session.user.user_metadata.role === 'admin'
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setCurrentScreen("dashboard");
  };

  const handleAdminLogin = () => {
    setUser({
      name: "Admin",
      email: "admin@holidayhub.com",
      isAdmin: true,
    });
    setCurrentScreen("admin-dashboard");
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setCurrentScreen("dashboard");
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout locally if remote logout fails
      setUser(null);
      setCurrentScreen("dashboard");
    }
  };

  const handleNavigate = (screen: string, data?: any) => {
    setPreviousScreen(currentScreen);
    setCurrentScreen(screen);
    setScreenData(data);
  };

  const handleBack = () => {
    setCurrentScreen(previousScreen);
    setScreenData(null);
  };

  // Show admin access guide
  if (currentScreen === "admin-access-guide") {
    return (
      <AdminAccessGuide 
        onNavigateToAdmin={() => handleNavigate('admin-login')}
        onNavigateToLogin={() => handleNavigate('login')}
      />
    );
  }

  // Show admin login for admin screens
  if (currentScreen === "admin-login") {
    return <AdminLogin onLogin={handleAdminLogin} />;
  }

  // Show login if trying to access protected screens without auth
  const protectedScreens = [
    "dashboard",
    "my-trips",
    "profile",
    "package-booking",
    "wishlist",
    "trip-details",
  ];
  if (!user && protectedScreens.includes(currentScreen)) {
    return <LoginSignup onLogin={handleLogin} />;
  }

  // Admin dashboard access
  if (
    currentScreen === "admin-dashboard" &&
    (!user || !user.isAdmin)
  ) {
    return <AdminLogin onLogin={handleAdminLogin} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case "login":
      case "signup":
        return <LoginSignup onLogin={handleLogin} />;
      case "dashboard":
        return user ? (
          <HolidayDashboard
            user={user}
            onNavigate={handleNavigate}
          />
        ) : (
          <LoginSignup onLogin={handleLogin} />
        );
      case "package-results":
        return (
          <PackageResults
            searchData={screenData}
            onNavigate={handleNavigate}
            onBack={handleBack}
          />
        );
      case "destinations":
        return <Destinations onNavigate={handleNavigate} selectedDestination={screenData?.selectedDestination} />;
      case "community":
        return <Community />;
      case "my-trips":
        return <MyTrips onNavigate={handleNavigate} />;
      case "profile":
        return <UserProfile />;
      case "wishlist":
        return <Wishlist onNavigate={handleNavigate} />;
      case "admin-dashboard":
        return <AdminDashboard onNavigate={handleNavigate} />;
      case "create-trip":
        return <CreateTrip onNavigate={handleNavigate} />;
      case "make-payment":
        return (
          <MakePayment
            onNavigate={handleNavigate}
            onBack={handleBack}
            data={screenData}
          />
        );
      case "deals":
        return (
          <PackageResults
            searchData={{ to: "Special Deals" }}
            onNavigate={handleNavigate}
            onBack={handleBack}
          />
        );
      case "trip-details":
        return (
          <TripDetails
            tripData={screenData}
            onNavigate={handleNavigate}
            onBack={handleBack}
          />
        );
      case "package-details":
        return (
          <PackageResults
            searchData={{ to: screenData?.package?.destination || "Package Details" }}
            onNavigate={handleNavigate}
            onBack={handleBack}
          />
        );
      case "package-booking":
        return (
          <MakePayment
            onNavigate={handleNavigate}
            onBack={handleBack}
            data={screenData}
          />
        );
      default:
        return user ? (
          <HolidayDashboard
            user={user}
            onNavigate={handleNavigate}
          />
        ) : (
          <LoginSignup onLogin={handleLogin} />
        );
    }
  };

  // Show loading screen during initialization
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-lg font-medium">Initializing HolidayHub...</h2>
          <p className="text-muted-foreground">Setting up your travel experience</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {currentScreen !== "login" &&
        currentScreen !== "signup" &&
        currentScreen !== "admin-login" &&
        currentScreen !== "admin-access-guide" && (
          <Header
            currentScreen={currentScreen}
            onScreenChange={setCurrentScreen}
            user={user}
            onLogout={handleLogout}
          />
        )}
      <main
        className={
          currentScreen === "dashboard" ||
          currentScreen === "admin-login" ||
          currentScreen === "admin-access-guide"
            ? ""
            : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
        }
      >
        {currentScreen === "dashboard" ? (
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            {renderScreen()}
          </div>
        ) : (
          renderScreen()
        )}
      </main>
    </div>
  );
}