import { PackageDisplay, TrendingDestination } from '../data/types';
import { dummyPackages, trendingDestinations } from '../data/packages';

export interface PackageSearchFilters {
  from?: string;
  to?: string;
  departure?: string;
  return?: string;
  passengers?: string;
  priceRange?: [number, number];
  duration?: string[];
  inclusions?: string[];
  sortBy?: 'price' | 'rating' | 'duration' | 'popularity';
}

export interface SearchResult {
  packages: PackageDisplay[];
  hasResults: boolean;
  searchQuery: string;
  totalResults: number;
}

class PackageController {
  // Get all packages
  getAllPackages(): PackageDisplay[] {
    return dummyPackages;
  }

  // Search packages with filters
  searchPackages(filters: PackageSearchFilters): PackageDisplay[] {
    let filteredPackages = [...dummyPackages];

    // Filter by destination
    if (filters.to && filters.to !== 'Popular Destinations' && filters.to !== 'Special Deals') {
      filteredPackages = filteredPackages.filter(pkg =>
        pkg.destination.toLowerCase().includes(filters.to!.toLowerCase()) ||
        pkg.name.toLowerCase().includes(filters.to!.toLowerCase())
      );
    }

    // Filter by origin city (from)
    if (filters.from && filters.from.trim()) {
      // For demo purposes, we'll assume all packages are available from major cities
      // In a real app, this would filter based on available departure cities
      const majorCities = ['delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata', 'hyderabad', 'pune', 'ahmedabad'];
      const searchFrom = filters.from.toLowerCase();
      const isMajorCity = majorCities.some(city => 
        searchFrom.includes(city) || city.includes(searchFrom)
      );
      
      // If not a major city, reduce available packages to simulate limited availability
      if (!isMajorCity && searchFrom.length > 2) {
        filteredPackages = filteredPackages.slice(0, Math.max(1, Math.floor(filteredPackages.length * 0.6)));
      }
    }

    // Filter by number of passengers (adjust pricing based on group size)
    if (filters.passengers) {
      const passengerCount = parseInt(filters.passengers);
      // For groups of 4+, prioritize packages that offer group discounts
      if (passengerCount >= 4) {
        filteredPackages = filteredPackages.map(pkg => ({
          ...pkg,
          price: Math.floor(pkg.price * 0.9), // 10% group discount
          discount: pkg.discount.includes('OFF') ? pkg.discount : '10% OFF'
        }));
      }
      // For solo travelers, some packages might have single supplement
      else if (passengerCount === 1) {
        filteredPackages = filteredPackages.map(pkg => ({
          ...pkg,
          price: Math.floor(pkg.price * 1.2), // 20% single supplement
        }));
      }
    }

    // Filter by date availability (simulate date-based filtering)
    if (filters.departure) {
      const departureDate = new Date(filters.departure);
      const currentDate = new Date();
      const daysDifference = Math.ceil((departureDate.getTime() - currentDate.getTime()) / (1000 * 3600 * 24));
      
      // If departure is too soon (less than 7 days), reduce available packages
      if (daysDifference < 7 && daysDifference >= 0) {
        filteredPackages = filteredPackages.slice(0, Math.max(1, Math.floor(filteredPackages.length * 0.3)));
      }
      // If departure is in the past, no packages available
      else if (daysDifference < 0) {
        filteredPackages = [];
      }
      // Peak season pricing (Dec-Jan, June-July)
      const month = departureDate.getMonth();
      if (month === 11 || month === 0 || month === 5 || month === 6) {
        filteredPackages = filteredPackages.map(pkg => ({
          ...pkg,
          price: Math.floor(pkg.price * 1.15), // 15% peak season surcharge
        }));
      }
    }

    // Filter by trip duration (return date)
    if (filters.departure && filters.return) {
      const departureDate = new Date(filters.departure);
      const returnDate = new Date(filters.return);
      const tripDays = Math.ceil((returnDate.getTime() - departureDate.getTime()) / (1000 * 3600 * 24));
      
      if (tripDays > 0) {
        filteredPackages = filteredPackages.filter(pkg => {
          const packageDays = parseInt(pkg.duration.split(' ')[0]);
          // Allow some flexibility (+/- 1 day)
          return Math.abs(packageDays - tripDays) <= 1;
        });
      }
    }

    // Filter by price range
    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      filteredPackages = filteredPackages.filter(pkg =>
        pkg.price >= min && pkg.price <= max
      );
    }

    // Filter by duration
    if (filters.duration && filters.duration.length > 0) {
      filteredPackages = filteredPackages.filter(pkg => {
        const days = parseInt(pkg.duration.split(' ')[0]);
        return filters.duration!.some(range => {
          switch (range) {
            case '2-3': return days >= 2 && days <= 3;
            case '4-5': return days >= 4 && days <= 5;
            case '6-7': return days >= 6 && days <= 7;
            case '8+': return days >= 8;
            default: return false;
          }
        });
      });
    }

    // Filter by inclusions
    if (filters.inclusions && filters.inclusions.length > 0) {
      filteredPackages = filteredPackages.filter(pkg =>
        filters.inclusions!.some(inclusion => 
          pkg.inclusions.includes(inclusion)
        )
      );
    }

    // Sort packages
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price':
          filteredPackages.sort((a, b) => a.price - b.price);
          break;
        case 'rating':
          filteredPackages.sort((a, b) => b.rating - a.rating);
          break;
        case 'duration':
          filteredPackages.sort((a, b) => {
            const aDays = parseInt(a.duration.split(' ')[0]);
            const bDays = parseInt(b.duration.split(' ')[0]);
            return aDays - bDays;
          });
          break;
        case 'popularity':
          filteredPackages.sort((a, b) => b.reviews - a.reviews);
          break;
      }
    }

    return filteredPackages;
  }

  // Enhanced search with detailed results
  searchPackagesWithResults(filters: PackageSearchFilters): SearchResult {
    const packages = this.searchPackages(filters);
    const searchQuery = filters.to || 'packages';
    
    return {
      packages,
      hasResults: packages.length > 0,
      searchQuery,
      totalResults: packages.length
    };
  }

  // Get package by ID
  getPackageById(id: number): PackageDisplay | null {
    return dummyPackages.find(pkg => pkg.id === id) || null;
  }

  // Get trending destinations
  getTrendingDestinations(): TrendingDestination[] {
    return trendingDestinations;
  }

  // Get featured packages (special deals)
  getFeaturedPackages(): PackageDisplay[] {
    return dummyPackages.filter(pkg => 
      parseInt(pkg.discount.replace('% OFF', '')) >= 20
    ).slice(0, 3);
  }

  // Get packages by destination
  getPackagesByDestination(destination: string): PackageDisplay[] {
    return dummyPackages.filter(pkg =>
      pkg.destination.toLowerCase().includes(destination.toLowerCase())
    );
  }
}

// Export singleton instance
export const packageController = new PackageController();