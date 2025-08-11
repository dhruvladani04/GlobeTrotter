import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Package,
  Plus,
  MapPin,
  Calendar as CalendarIcon,
  Users,
  DollarSign,
  Clock,
  Save,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  Activity,
  Hotel,
  Plane,
  Car,
  Camera,
  Mountain,
  Utensils,
  X,
  CheckCircle,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import { apiCall } from '../utils/supabase/client';
import { generateUnsplashImage } from '../utils/unsplash';
import type { PackageDisplay } from '../data/types';

interface AdminDashboardProps {
  onNavigate: (screen: string, data?: any) => void;
}

interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
  meals: string[];
  accommodation?: string;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [packages, setPackages] = useState<PackageDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [editingPackage, setEditingPackage] = useState<PackageDisplay | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  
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
    discount: '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    maxTravelers: '',
    category: '',
    difficulty: 'easy'
  });

  const [itineraryDays, setItineraryDays] = useState<ItineraryDay[]>([]);
  const [newActivity, setNewActivity] = useState('');
  const [newHighlight, setNewHighlight] = useState('');

  const inclusionOptions = ['flights', 'hotels', 'meals', 'transfers', 'sightseeing', 'breakfast', 'lunch', 'dinner', 'guide', 'insurance'];
  const categoryOptions = ['adventure', 'beach', 'cultural', 'wildlife', 'hill-stations', 'pilgrimage', 'honeymoon', 'family', 'luxury', 'budget'];
  const difficultyOptions = ['easy', 'moderate', 'challenging'];
  const mealOptions = ['breakfast', 'lunch', 'dinner', 'snacks'];

  // Load packages on component mount
  useEffect(() => {
    loadPackages();
  }, []);

  // Update itinerary when duration changes
  useEffect(() => {
    if (formData.duration) {
      const days = parseInt(formData.duration.split(' ')[0]) || 1;
      const newItinerary: ItineraryDay[] = [];
      
      for (let i = 1; i <= days; i++) {
        const existingDay = itineraryDays.find(d => d.day === i);
        newItinerary.push(existingDay || {
          day: i,
          title: i === 1 ? 'Arrival' : i === days ? 'Departure' : `Day ${i} Exploration`,
          activities: [],
          meals: []
        });
      }
      setItineraryDays(newItinerary);
    }
  }, [formData.duration]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  const loadPackages = async () => {
    try {
      setLoading(true);
      const response = await apiCall('/packages', {}, false);
      setPackages(response.packages || []);
      setError('');
    } catch (err) {
      console.error('Failed to load packages:', err);
      setError('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | string[] | Date | undefined) => {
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

  const handleHighlightAdd = () => {
    if (newHighlight.trim() && !formData.highlights.includes(newHighlight.trim())) {
      setFormData(prev => ({
        ...prev,
        highlights: [...prev.highlights, newHighlight.trim()]
      }));
      setNewHighlight('');
    }
  };

  const handleHighlightRemove = (highlight: string) => {
    setFormData(prev => ({
      ...prev,
      highlights: prev.highlights.filter(h => h !== highlight)
    }));
  };

  const handleActivityAdd = (dayIndex: number) => {
    if (newActivity.trim()) {
      const updatedDays = [...itineraryDays];
      updatedDays[dayIndex].activities.push(newActivity.trim());
      setItineraryDays(updatedDays);
      setNewActivity('');
    }
  };

  const handleActivityRemove = (dayIndex: number, activityIndex: number) => {
    const updatedDays = [...itineraryDays];
    updatedDays[dayIndex].activities.splice(activityIndex, 1);
    setItineraryDays(updatedDays);
  };

  const handleMealToggle = (dayIndex: number, meal: string) => {
    const updatedDays = [...itineraryDays];
    const day = updatedDays[dayIndex];
    if (day.meals.includes(meal)) {
      day.meals = day.meals.filter(m => m !== meal);
    } else {
      day.meals.push(meal);
    }
    setItineraryDays(updatedDays);
  };

  const handleDayTitleChange = (dayIndex: number, title: string) => {
    const updatedDays = [...itineraryDays];
    updatedDays[dayIndex].title = title;
    setItineraryDays(updatedDays);
  };

  const handleAccommodationChange = (dayIndex: number, accommodation: string) => {
    const updatedDays = [...itineraryDays];
    updatedDays[dayIndex].accommodation = accommodation;
    setItineraryDays(updatedDays);
  };

  const generateImage = async () => {
    if (!formData.destination) {
      setError('Please enter a destination first');
      return;
    }
    
    setLoadingImage(true);
    try {
      const imageUrl = await generateUnsplashImage(`${formData.destination} travel destination`);
      handleInputChange('image', imageUrl);
    } catch (err) {
      console.error('Failed to generate image:', err);
      setError('Failed to generate image');
    } finally {
      setLoadingImage(false);
    }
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
      discount: '',
      startDate: undefined,
      endDate: undefined,
      maxTravelers: '',
      category: '',
      difficulty: 'easy'
    });
    setItineraryDays([]);
    setNewActivity('');
    setNewHighlight('');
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
      const itineraryText = itineraryDays.map(day => 
        `Day ${day.day}: ${day.title}\n` +
        (day.activities.length > 0 ? `Activities: ${day.activities.join(', ')}\n` : '') +
        (day.meals.length > 0 ? `Meals: ${day.meals.join(', ')}\n` : '') +
        (day.accommodation ? `Stay: ${day.accommodation}\n` : '')
      ).join('\n');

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
        itinerary: itineraryText || formData.duration,
        discount: formData.discount || '20% OFF',
        startDate: formData.startDate?.toISOString(),
        endDate: formData.endDate?.toISOString(),
        maxTravelers: parseInt(formData.maxTravelers) || 10,
        category: formData.category,
        difficulty: formData.difficulty
      };

      if (editingPackage) {
        await apiCall(`/admin/packages/${editingPackage.id}`, {
          method: 'PUT',
          body: JSON.stringify(packageData)
        }, true);
        setSuccess('Package updated successfully!');
      } else {
        await apiCall('/admin/packages', {
          method: 'POST',
          body: JSON.stringify(packageData)
        }, true);
        setSuccess('Package created successfully!');
      }

      await loadPackages();
      resetForm();
      setActiveTab('manage');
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
      discount: pkg.discount,
      startDate: undefined,
      endDate: undefined,
      maxTravelers: '10',
      category: 'cultural',
      difficulty: 'easy'
    });
    setEditingPackage(pkg);
    setActiveTab('add');
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await apiCall(`/admin/packages/${id}`, {
        method: 'DELETE'
      }, true);
      await loadPackages();
      setSuccess('Package deleted successfully!');
    } catch (err) {
      console.error('Failed to delete package:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete package');
    }
  };

  // Filter packages based on search and category
  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pkg.destination.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || 
                           (pkg as any).category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Travel Package Management</h1>
          <p className="text-muted-foreground">Create, edit, and manage travel packages for customers</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadPackages} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Main Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Dashboard Overview</TabsTrigger>
          <TabsTrigger value="add">Add New Trip</TabsTrigger>
          <TabsTrigger value="manage">Edit Trips</TabsTrigger>
        </TabsList>

        {/* Dashboard Overview */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Packages</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{packages.length}</div>
                <p className="text-xs text-muted-foreground">Active travel packages</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{categoryOptions.length}</div>
                <p className="text-xs text-muted-foreground">Available categories</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Rating</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {packages.length > 0 
                    ? (packages.reduce((sum, pkg) => sum + pkg.rating, 0) / packages.length).toFixed(1)
                    : '0'
                  }
                </div>
                <p className="text-xs text-muted-foreground">Customer satisfaction</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Price Range</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{packages.length > 0 
                    ? `${Math.min(...packages.map(p => p.price)).toLocaleString()}-${Math.max(...packages.map(p => p.price)).toLocaleString()}`
                    : '0'
                  }
                </div>
                <p className="text-xs text-muted-foreground">Min - Max pricing</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={() => setActiveTab('add')} className="justify-start h-auto p-4">
                  <Plus className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="font-medium">Create New Package</div>
                    <div className="text-xs text-muted-foreground">Add a new travel package</div>
                  </div>
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('manage')} className="justify-start h-auto p-4">
                  <Edit className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="font-medium">Manage Packages</div>
                    <div className="text-xs text-muted-foreground">Edit existing packages</div>
                  </div>
                </Button>
                <Button variant="outline" onClick={loadPackages} className="justify-start h-auto p-4">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="font-medium">Refresh Data</div>
                    <div className="text-xs text-muted-foreground">Reload all packages</div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Add New Trip */}
        <TabsContent value="add" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                {editingPackage ? 'Edit Travel Package' : 'Add New Travel Package'}
              </CardTitle>
              <CardDescription>
                Create comprehensive travel packages with detailed itineraries and pricing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Package Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Royal Rajasthan Heritage Tour"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination City/State *</Label>
                    <Input
                      id="destination"
                      value={formData.destination}
                      onChange={(e) => handleInputChange('destination', e.target.value)}
                      placeholder="e.g., Rajasthan, India"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Package Category</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Difficulty Level</Label>
                    <Select value={formData.difficulty} onValueChange={(value) => handleInputChange('difficulty', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {difficultyOptions.map(diff => (
                          <SelectItem key={diff} value={diff}>{diff.charAt(0).toUpperCase() + diff.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Duration & Dates */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  Duration & Sample Dates
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Trip Duration *</Label>
                    <Input
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', e.target.value)}
                      placeholder="e.g., 5 Days 4 Nights"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Sample Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.startDate ? formatDate(formData.startDate) : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.startDate}
                          onSelect={(date) => handleInputChange('startDate', date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Sample End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.endDate ? formatDate(formData.endDate) : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.endDate}
                          onSelect={(date) => handleInputChange('endDate', date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Pricing & Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Pricing & Package Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Current Price per Person (₹) *</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      placeholder="45999"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="originalPrice">Original Price (₹)</Label>
                    <Input
                      id="originalPrice"
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => handleInputChange('originalPrice', e.target.value)}
                      placeholder="52999"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxTravelers">Maximum Travelers</Label>
                    <Input
                      id="maxTravelers"
                      type="number"
                      value={formData.maxTravelers}
                      onChange={(e) => handleInputChange('maxTravelers', e.target.value)}
                      placeholder="15"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rating">Package Rating (1-5)</Label>
                    <Input
                      id="rating"
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={formData.rating}
                      onChange={(e) => handleInputChange('rating', e.target.value)}
                      placeholder="4.8"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reviews">Number of Reviews</Label>
                    <Input
                      id="reviews"
                      type="number"
                      value={formData.reviews}
                      onChange={(e) => handleInputChange('reviews', e.target.value)}
                      placeholder="256"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discount">Discount Text</Label>
                    <Input
                      id="discount"
                      value={formData.discount}
                      onChange={(e) => handleInputChange('discount', e.target.value)}
                      placeholder="15% OFF"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Package Image */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Package Image
                </h3>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={formData.image}
                      onChange={(e) => handleInputChange('image', e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="flex-1"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={generateImage}
                      disabled={loadingImage || !formData.destination}
                    >
                      {loadingImage ? 'Generating...' : 'Auto Generate'}
                    </Button>
                  </div>
                  {formData.image && (
                    <div className="w-48 h-32 rounded-md overflow-hidden">
                      <ImageWithFallback
                        src={formData.image}
                        alt="Package preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Description & Highlights */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Description & Highlights</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="description">Package Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe the amazing experience this package offers..."
                      rows={4}
                    />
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
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={newHighlight}
                        onChange={(e) => setNewHighlight(e.target.value)}
                        placeholder="Add a highlight (e.g., 'Palace Tour', 'Sunset Cruise')"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleHighlightAdd();
                          }
                        }}
                      />
                      <Button type="button" onClick={handleHighlightAdd}>Add</Button>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Package Inclusions */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Package Inclusions</h3>
                <div className="flex flex-wrap gap-2">
                  {inclusionOptions.map((inclusion) => (
                    <Badge
                      key={inclusion}
                      variant={formData.inclusions.includes(inclusion) ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() => handleInclusionToggle(inclusion)}
                    >
                      {inclusion === 'flights' && <Plane className="w-3 h-3 mr-1" />}
                      {inclusion === 'hotels' && <Hotel className="w-3 h-3 mr-1" />}
                      {inclusion === 'transfers' && <Car className="w-3 h-3 mr-1" />}
                      {['meals', 'breakfast', 'lunch', 'dinner'].includes(inclusion) && <Utensils className="w-3 h-3 mr-1" />}
                      {inclusion === 'sightseeing' && <Mountain className="w-3 h-3 mr-1" />}
                      {inclusion === 'guide' && <Users className="w-3 h-3 mr-1" />}
                      {inclusion}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Detailed Itinerary Builder */}
              {formData.duration && itineraryDays.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Detailed Day-by-Day Itinerary
                  </h3>
                  <div className="space-y-6">
                    {itineraryDays.map((day, dayIndex) => (
                      <Card key={day.day} className="border-l-4 border-l-primary">
                        <CardHeader>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">Day {day.day}</Badge>
                            <Input
                              value={day.title}
                              onChange={(e) => handleDayTitleChange(dayIndex, e.target.value)}
                              className="font-medium border-none p-0 h-auto text-base"
                              placeholder={`Day ${day.day} title`}
                            />
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Activities */}
                          <div className="space-y-2">
                            <Label className="text-sm text-muted-foreground">Activities & Attractions</Label>
                            <div className="space-y-2">
                              {day.activities.map((activity, actIndex) => (
                                <div key={actIndex} className="flex items-center gap-2 text-sm">
                                  <Activity className="w-4 h-4 text-muted-foreground" />
                                  <span className="flex-1">{activity}</span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleActivityRemove(dayIndex, actIndex)}
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                              <div className="flex gap-2">
                                <Input
                                  value={newActivity}
                                  onChange={(e) => setNewActivity(e.target.value)}
                                  placeholder="Add activity (e.g., 'Visit Red Fort', 'Sunset boat ride')"
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleActivityAdd(dayIndex);
                                    }
                                  }}
                                />
                                <Button
                                  type="button"
                                  onClick={() => handleActivityAdd(dayIndex)}
                                >
                                  Add
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Meals */}
                          <div className="space-y-2">
                            <Label className="text-sm text-muted-foreground">Included Meals</Label>
                            <div className="flex flex-wrap gap-2">
                              {mealOptions.map(meal => (
                                <Badge
                                  key={meal}
                                  variant={day.meals.includes(meal) ? "default" : "outline"}
                                  className="cursor-pointer capitalize"
                                  onClick={() => handleMealToggle(dayIndex, meal)}
                                >
                                  <Utensils className="w-3 h-3 mr-1" />
                                  {meal}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Accommodation */}
                          <div className="space-y-2">
                            <Label className="text-sm text-muted-foreground">Accommodation</Label>
                            <Input
                              value={day.accommodation || ''}
                              onChange={(e) => handleAccommodationChange(dayIndex, e.target.value)}
                              placeholder="e.g., '4-star hotel in city center'"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-4 pt-6 border-t">
                <Button
                  onClick={handleSavePackage}
                  disabled={saving || !formData.name || !formData.destination || !formData.price}
                  className="flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {editingPackage ? 'Update Package' : 'Create Package'}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Edit Trips */}
        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5" />
                Manage Existing Packages
              </CardTitle>
              <CardDescription>
                View, edit, or delete existing travel packages
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search packages by name or destination..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categoryOptions.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Package List */}
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading packages...</p>
                </div>
              ) : filteredPackages.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredPackages.length} of {packages.length} packages
                  </p>
                  {filteredPackages.map((pkg) => (
                    <Card key={pkg.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
                          <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                            <ImageWithFallback
                              src={pkg.image}
                              alt={pkg.name}
                              className="w-full h-full object-cover rounded-l-lg"
                            />
                            <Badge 
                              variant="destructive" 
                              className="absolute top-2 left-2"
                            >
                              {pkg.discount}
                            </Badge>
                          </div>
                          
                          <div className="lg:col-span-2 p-6">
                            <div className="space-y-3">
                              <div>
                                <h3 className="text-lg font-semibold">{pkg.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <MapPin className="w-4 h-4" />
                                  <span>{pkg.destination}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{pkg.duration}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  <span>{pkg.reviews} reviews</span>
                                </div>
                              </div>
                              
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {pkg.description}
                              </p>

                              <div className="flex flex-wrap gap-1">
                                {pkg.inclusions.slice(0, 3).map((inclusion, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {inclusion}
                                  </Badge>
                                ))}
                                {pkg.inclusions.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{pkg.inclusions.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="p-6 border-l bg-muted/20">
                            <div className="space-y-4">
                              <div className="text-center">
                                <div className="text-xl font-semibold text-green-600">
                                  ₹{pkg.price.toLocaleString()}
                                </div>
                                {pkg.originalPrice !== pkg.price && (
                                  <div className="text-sm text-muted-foreground line-through">
                                    ₹{pkg.originalPrice.toLocaleString()}
                                  </div>
                                )}
                                <div className="text-xs text-muted-foreground">per person</div>
                              </div>
                              
                              <div className="space-y-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full"
                                  onClick={() => handleEditPackage(pkg)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Package
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full"
                                  onClick={() => onNavigate('package-details', { package: pkg })}
                                >
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm" 
                                  className="w-full"
                                  onClick={() => handleDeletePackage(pkg.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">No packages found</h3>
                    <p className="text-muted-foreground mb-6">
                      {searchQuery || filterCategory !== 'all' 
                        ? 'No packages match your search criteria' 
                        : 'Start by creating your first travel package'
                      }
                    </p>
                    <Button onClick={() => setActiveTab('add')}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add New Package
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}