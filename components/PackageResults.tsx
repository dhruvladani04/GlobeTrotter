import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  MapPin, 
  Calendar, 
  Users, 
  Star,
  ArrowLeft,
  Filter,
  SortAsc,
  Heart,
  Plane,
  Hotel,
  Car,
  Camera,
  Utensils,
  Wifi,
  Clock,
  Package,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { packageController } from '../controllers/packageController';
import type { PackageSearchFilters } from '../controllers/packageController';

interface PackageResultsProps {
  searchData?: any;
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function PackageResults({ searchData, onNavigate, onBack }: PackageResultsProps) {
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'duration' | 'popularity'>('price');
  const [priceRange, setPriceRange] = useState([10000, 100000]);
  const [selectedDuration, setSelectedDuration] = useState<string[]>([]);
  const [selectedInclusions, setSelectedInclusions] = useState<string[]>([]);

  // Get packages using the controller with filters
  const filters: PackageSearchFilters = {
    from: searchData?.from,
    to: searchData?.to,
    departure: searchData?.departure,
    return: searchData?.return,
    passengers: searchData?.passengers,
    priceRange: [priceRange[0], priceRange[1]] as [number, number],
    duration: selectedDuration,
    inclusions: selectedInclusions,
    sortBy: sortBy
  };

  const searchResult = packageController.searchPackagesWithResults(filters);
  const packages = searchResult.packages || [];

  const handleRetrySearch = () => {
    onBack();
  };

  const durations = [
    { label: "2-3 Days", value: "2-3" },
    { label: "4-5 Days", value: "4-5" },
    { label: "6-7 Days", value: "6-7" },
    { label: "8+ Days", value: "8+" }
  ];

  const inclusions = [
    { label: "Flights Included", value: "flights", icon: Plane },
    { label: "Hotels Included", value: "hotels", icon: Hotel },
    { label: "Meals Included", value: "meals", icon: Utensils },
    { label: "Transfers Included", value: "transfers", icon: Car },
    { label: "Sightseeing Included", value: "sightseeing", icon: Camera }
  ];

  const getInclusionIcon = (inclusion: string) => {
    const item = inclusions.find(i => i.value === inclusion);
    if (item) {
      const Icon = item.icon;
      return <Icon className="w-4 h-4" />;
    }
    return null;
  };

  const handleBookPackage = (pkg: any) => {
    onNavigate('package-booking', { package: pkg });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1>Holiday Package Results</h1>
            <p className="text-muted-foreground">
              {searchData?.from || 'Delhi'} → {searchData?.to || 'International'} • 
              {searchData?.departure || 'Flexible Dates'} • 
              {searchData?.passengers || '2'} Travelers
            </p>
          </div>
        </div>

      </div>

      {/* Package Results */}
      <div className="space-y-4">
        {!searchResult.hasResults ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No Packages Found</h3>
              <p className="text-muted-foreground mb-6">
                We couldn't find any packages matching your search criteria for "{searchData?.to}".
              </p>
              <Alert className="mb-6 max-w-md mx-auto">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Try adjusting your search dates, destination, or number of travelers to find more options.
                </AlertDescription>
              </Alert>
              <div className="space-y-3">
                <Button onClick={handleRetrySearch} className="mr-2">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Modify Search
                </Button>
                <Button variant="outline" onClick={() => onNavigate('destinations')}>
                  Browse All Destinations
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">
                {packages.length} packages found
                {searchData?.departure && (
                  <span> for {new Date(searchData.departure).toLocaleDateString()}</span>
                )}
                {searchData?.passengers && (
                  <span> • {searchData.passengers} traveler{searchData.passengers !== '1' ? 's' : ''}</span>
                )}
              </p>
            </div>

          {packages.map((pkg) => (
            <Card key={pkg.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  {/* Package Image */}
                  <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                    <ImageWithFallback
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover rounded-l-lg"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                    <Badge 
                      variant="destructive" 
                      className="absolute bottom-2 left-2"
                    >
                      {pkg.discount}
                    </Badge>
                  </div>

                  {/* Package Details */}
                  <div className="lg:col-span-2 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{pkg.name}</h3>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{pkg.destination}</span>
                          <span>•</span>
                          <Clock className="w-4 h-4" />
                          <span>{pkg.duration}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">{pkg.description}</p>
                        
                        <div className="flex items-center gap-1 mb-3">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{pkg.rating}</span>
                          <span className="text-sm text-muted-foreground">({pkg.reviews} reviews)</span>
                        </div>

                        {/* Highlights */}
                        <div className="mb-4">
                          <h4 className="text-sm font-medium mb-2">Package Highlights:</h4>
                          <div className="flex flex-wrap gap-1">
                            {pkg.highlights.slice(0, 3).map((highlight, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {highlight}
                              </Badge>
                            ))}
                            {pkg.highlights.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{pkg.highlights.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Inclusions */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {pkg.inclusions.slice(0, 4).map((inclusion, index) => (
                            <div key={index} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                              {getInclusionIcon(inclusion)}
                              <span className="capitalize">{inclusion}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Price & Booking */}
                      <div className="text-right ml-4">
                        <div className="space-y-2">
                          <div>
                            <div className="text-xs text-muted-foreground line-through">₹{pkg.originalPrice.toLocaleString()}</div>
                            <div className="text-xl font-semibold text-green-600">₹{pkg.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">per person</div>
                          </div>
                          <Button 
                            onClick={() => handleBookPackage(pkg)}
                            className="w-full min-w-[120px]"
                          >
                            Book Now
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => onNavigate('package-details', { package: pkg })}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

            {/* Load More */}
            <div className="text-center">
              <Button variant="outline">Load More Packages</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}