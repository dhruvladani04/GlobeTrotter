import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Package,
  Plus,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Clock,
  Save,
  Eye,
  Edit,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { apiCall } from '../utils/supabase/client';
import type { PackageDisplay } from '../data/types';

interface AdminDashboardProps {
  onNavigate: (screen: string, data?: any) => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [packages, setPackages] = useState<PackageDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddingPackage, setIsAddingPackage] = useState(false);
  const [editingPackage, setEditingPackage] = useState<PackageDisplay | null>(null);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    destination: '',
    duration: '',
    price: '',
    originalPrice: '',
    image: '',
    rating: '',
    reviews: '',
    inclusions: [] as string[],
    highlights: [] as string[],
    description: '',
    itinerary: '',
    discount: ''
  });

  const inclusionOptions = ['flights', 'hotels', 'meals', 'transfers', 'sightseeing', 'breakfast'];

  // Load packages on component mount
  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    try {
      setLoading(true);
      const response = await apiCall('/packages', {}, false); // Public endpoint
      setPackages(response.packages || []);
      setError('');
    } catch (err) {
      console.error('Failed to load packages:', err);
      setError('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleInclusionToggle = (inclusion: string) => {
    setFormData(prev => ({
      ...prev,
      inclusions: prev.inclusions.includes(inclusion)
        ? prev.inclusions.filter(i => i !== inclusion)
        : [...prev.inclusions, inclusion]
    }));
  };

  const handleHighlightAdd = (highlight: string) => {
    if (highlight.trim() && !formData.highlights.includes(highlight.trim())) {
      setFormData(prev => ({
        ...prev,
        highlights: [...prev.highlights, highlight.trim()]
      }));
    }
  };

  const handleHighlightRemove = (highlight: string) => {
    setFormData(prev => ({
      ...prev,
      highlights: prev.highlights.filter(h => h !== highlight)
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      destination: '',
      duration: '',
      price: '',
      originalPrice: '',
      image: '',
      rating: '',
      reviews: '',
      inclusions: [],
      highlights: [],
      description: '',
      itinerary: '',
      discount: ''
    });
    setIsAddingPackage(false);
    setEditingPackage(null);
  };

  const handleSavePackage = async () => {
    if (!formData.name || !formData.destination || !formData.price) {
      setError('Name, destination, and price are required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const packageData = {
        name: formData.name,
        destination: formData.destination,
        duration: formData.duration || '4 Days 3 Nights',
        price: parseInt(formData.price),
        originalPrice: parseInt(formData.originalPrice) || parseInt(formData.price),
        image: formData.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
        rating: parseFloat(formData.rating) || 4.5,
        reviews: parseInt(formData.reviews) || 100,
        inclusions: formData.inclusions,
        highlights: formData.highlights,
        description: formData.description || 'Amazing travel experience awaits you.',
        itinerary: formData.itinerary || formData.duration,
        discount: formData.discount || '20% OFF'
      };

      if (editingPackage) {
        await apiCall(`/admin/packages/${editingPackage.id}`, {
          method: 'PUT',
          body: JSON.stringify(packageData)
        }, true);
      } else {
        await apiCall('/admin/packages', {
          method: 'POST',
          body: JSON.stringify(packageData)
        }, true);
      }

      await loadPackages(); // Reload packages
      resetForm();
    } catch (err) {
      console.error('Failed to save package:', err);
      setError(err instanceof Error ? err.message : 'Failed to save package');
    } finally {
      setSaving(false);
    }
  };

  const handleEditPackage = (pkg: PackageDisplay) => {
    setFormData({
      name: pkg.name,
      destination: pkg.destination,
      duration: pkg.duration,
      price: pkg.price.toString(),
      originalPrice: pkg.originalPrice.toString(),
      image: pkg.image,
      rating: pkg.rating.toString(),
      reviews: pkg.reviews.toString(),
      inclusions: pkg.inclusions,
      highlights: pkg.highlights,
      description: pkg.description,
      itinerary: pkg.itinerary,
      discount: pkg.discount
    });
    setEditingPackage(pkg);
    setIsAddingPackage(true);
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await apiCall(`/admin/packages/${id}`, {
        method: 'DELETE'
      }, true);
      await loadPackages(); // Reload packages
    } catch (err) {
      console.error('Failed to delete package:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete package');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage holiday packages and destinations</p>
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md mt-2">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
        </div>
        <Button 
          onClick={() => setIsAddingPackage(true)}
          className="flex items-center gap-2"
          disabled={isAddingPackage}
        >
          <Plus className="w-4 h-4" />
          Add Package
        </Button>
      </div>

      {/* Add/Edit Package Form */}
      {isAddingPackage && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              {editingPackage ? 'Edit Package' : 'Add New Package'}
            </CardTitle>
            <CardDescription>
              Fill in the details to {editingPackage ? 'update' : 'create'} a holiday package
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Package Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Dubai Delights"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="destination">Destination *</Label>
                <Input
                  id="destination"
                  value={formData.destination}
                  onChange={(e) => handleInputChange('destination', e.target.value)}
                  placeholder="e.g., Dubai, UAE"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  placeholder="e.g., 4 Days 3 Nights"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  placeholder="25999"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="originalPrice">Original Price (₹)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) => handleInputChange('originalPrice', e.target.value)}
                  placeholder="32999"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Discount Text</Label>
                <Input
                  id="discount"
                  value={formData.discount}
                  onChange={(e) => handleInputChange('discount', e.target.value)}
                  placeholder="21% OFF"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rating">Rating (1-5)</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={formData.rating}
                  onChange={(e) => handleInputChange('rating', e.target.value)}
                  placeholder="4.6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviews">Number of Reviews</Label>
                <Input
                  id="reviews"
                  type="number"
                  value={formData.reviews}
                  onChange={(e) => handleInputChange('reviews', e.target.value)}
                  placeholder="1850"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                value={formData.image}
                onChange={(e) => handleInputChange('image', e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe the package experience..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Inclusions</Label>
              <div className="flex flex-wrap gap-2">
                {inclusionOptions.map((inclusion) => (
                  <Badge
                    key={inclusion}
                    variant={formData.inclusions.includes(inclusion) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleInclusionToggle(inclusion)}
                  >
                    {inclusion}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Package Highlights</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.highlights.map((highlight, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer">
                    {highlight}
                    <button 
                      onClick={() => handleHighlightRemove(highlight)}
                      className="ml-1 text-xs"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <Input
                placeholder="Add a highlight and press Enter"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleHighlightAdd(e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-2 pt-4">
              <Button 
                onClick={handleSavePackage} 
                className="flex items-center gap-2"
                disabled={saving}
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : (editingPackage ? 'Update Package' : 'Save Package')}
              </Button>
              <Button variant="outline" onClick={resetForm} disabled={saving}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Packages List */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Packages ({packages.length})</CardTitle>
          <CardDescription>Manage your holiday packages</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading packages...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {packages.map((pkg) => (
              <div key={pkg.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="w-20 h-16 flex-shrink-0">
                  <ImageWithFallback
                    src={pkg.image}
                    alt={pkg.name}
                    className="w-full h-full object-cover rounded"
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium truncate">{pkg.name}</h4>
                    <Badge variant="outline">{pkg.discount}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{pkg.destination}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                    <span>{pkg.duration}</span>
                    <span>₹{pkg.price.toLocaleString()}</span>
                    <span>{pkg.rating} ⭐ ({pkg.reviews})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditPackage(pkg)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDeletePackage(pkg.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}