import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Edit, 
  Save,
  Camera,
  Settings,
  Bell,
  CreditCard,
  Package
} from 'lucide-react';

export function UserProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Demo User',
    email: 'demo@holidayhub.com',
    phone: '+91 98765 43210',
    location: 'Mumbai, India',
    dateOfBirth: '1990-01-15',
    preferences: 'Adventure, Beach, Culture'
  });

  const handleSave = () => {
    setIsEditing(false);
    // Here you would typically save to backend
  };

  const stats = [
    { label: 'Trips Booked', value: '12', icon: Package },
    { label: 'Countries Visited', value: '8', icon: MapPin },
    { label: 'Total Savings', value: '₹45,000', icon: CreditCard },
    { label: 'Member Since', value: '2022', icon: Calendar }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage src="" />
                <AvatarFallback className="text-2xl">
                  {profileData.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <Button
                size="sm"
                variant="outline"
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full p-0"
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-semibold">{profileData.name}</h1>
                <Badge variant="secondary">Premium Member</Badge>
              </div>
              <p className="text-muted-foreground mb-1">{profileData.email}</p>
              <p className="text-muted-foreground flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {profileData.location}
              </p>
            </div>
            
            <Button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="flex items-center gap-2"
            >
              {isEditing ? (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="pt-6 text-center">
                <Icon className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-semibold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              {isEditing ? (
                <Input
                  value={profileData.name}
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                />
              ) : (
                <p className="p-2 bg-muted rounded">{profileData.name}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Email Address</Label>
              {isEditing ? (
                <Input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                />
              ) : (
                <p className="p-2 bg-muted rounded">{profileData.email}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Phone Number</Label>
              {isEditing ? (
                <Input
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                />
              ) : (
                <p className="p-2 bg-muted rounded">{profileData.phone}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Location</Label>
              {isEditing ? (
                <Input
                  value={profileData.location}
                  onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                />
              ) : (
                <p className="p-2 bg-muted rounded">{profileData.location}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Preferences & Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Preferences & Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Travel Preferences</Label>
              {isEditing ? (
                <Input
                  value={profileData.preferences}
                  onChange={(e) => setProfileData({...profileData, preferences: e.target.value})}
                  placeholder="Adventure, Beach, Culture..."
                />
              ) : (
                <p className="p-2 bg-muted rounded">{profileData.preferences}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              {isEditing ? (
                <Input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                />
              ) : (
                <p className="p-2 bg-muted rounded">{new Date(profileData.dateOfBirth).toLocaleDateString()}</p>
              )}
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <h4 className="font-medium">Notification Settings</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-sm">Email notifications for deals</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-sm">SMS alerts for bookings</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">Marketing communications</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Methods
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">VISA</span>
                </div>
                <div>
                  <p className="font-medium">**** **** **** 4567</p>
                  <p className="text-sm text-muted-foreground">Expires 12/26</p>
                </div>
              </div>
              <Button variant="outline" size="sm">Edit</Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-8 bg-red-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">MC</span>
                </div>
                <div>
                  <p className="font-medium">**** **** **** 8901</p>
                  <p className="text-sm text-muted-foreground">Expires 08/25</p>
                </div>
              </div>
              <Button variant="outline" size="sm">Edit</Button>
            </div>
            
            <Button variant="outline" className="w-full">
              + Add New Payment Method
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}