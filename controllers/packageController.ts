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