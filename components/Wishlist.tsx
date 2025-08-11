import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Heart,
  MapPin,
  Star,
  Clock,
  Share2,
  ShoppingCart
} from 'lucide-react';
import { trendingDestinations } from '../data/packages';
import { apiCall } from '../utils/supabase/client';

interface WishlistProps {
  onNavigate: (screen: string, data?: any) => void;
}

export function Wishlist({ onNavigate }: WishlistProps) {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      setLoading(true);
      const response = await apiCall('/user/wishlist', {}, true);
      const wishlistIds = response.wishlist || [];
      
      // Get full destination data for wishlist items
      const destinations = trendingDestinations.filter(dest => 
        wishlistIds.includes(dest.id.toString())
      );
      
      setWishlistItems(destinations);
    } catch (err) {
      console.error('Failed to load wishlist:', err);
      // If authentication error, redirect to login
      if (err instanceof Error && err.message.includes('Authentication required')) {
        onNavigate('login');
        return;
      }
      // Fallback to empty wishlist for other errors
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (id: number) => {
    try {
      await apiCall(`/user/wishlist/${id}`, {
        method: 'DELETE'
      }, true);
      
      setWishlistItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
      if (err instanceof Error && err.message.includes('Authentication required')) {
        onNavigate('login');
      }
    }
  };

  const handleBookNow = (item: any) => {
    onNavigate('package-booking', { package: item });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1>My Wishlist</h1>
          <p className="text-muted-foreground">Loading your saved destinations...</p>
        </div>
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading wishlist...</p>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1>My Wishlist</h1>
          <p className="text-muted-foreground">Your saved holiday packages and destinations</p>
        </div>

        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <Heart className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-medium">Your wishlist is empty</h3>
                <p className="text-muted-foreground">
                  Start browsing and save your favorite destinations
                </p>
              </div>
              <Button onClick={() => onNavigate('destinations')}>
                Explore Destinations
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>My Wishlist</h1>
          <p className="text-muted-foreground">
            {wishlistItems.length} saved {wishlistItems.length === 1 ? 'destination' : 'destinations'}
          </p>
        </div>
        <Button variant="outline" onClick={() => onNavigate('destinations')}>
          Browse More
        </Button>
      </div>

      {/* Wishlist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlistItems.map((item) => (
          <Card key={item.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
            <div className="relative">
              <div className="aspect-[4/3] relative">
                <ImageWithFallback
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-500"
                  onClick={() => handleRemoveFromWishlist(item.id)}
                >
                  <Heart className="w-4 h-4 fill-current" />
                </Button>
                <Badge 
                  variant="destructive" 
                  className="absolute bottom-2 left-2"
                >
                  {item.discount} OFF
                </Badge>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{item.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{item.country}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{item.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{item.rating}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl font-semibold text-green-600">{item.price}</div>
                    <div className="text-xs text-muted-foreground">per person</div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleBookNow(item)}
                  >
                    <ShoppingCart className="w-4 h-4 mr-1" />
                    Book Now
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State CTA */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="text-center py-8">
          <h3 className="font-medium mb-2">Discover More Destinations</h3>
          <p className="text-muted-foreground mb-4">
            Explore our extensive collection of holiday packages and destinations
          </p>
          <Button onClick={() => onNavigate('destinations')}>
            Browse All Destinations
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}