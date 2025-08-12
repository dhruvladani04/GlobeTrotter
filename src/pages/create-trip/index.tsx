import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Clock, Phone, Star, X, ChevronRight, Plane, Car, Bus, Train, Hotel, Camera, Plus, Minus, Save, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/router';

const CustomTripCreator = () => {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [tripData, setTripData] = useState({
    title: '',
    home_location: '',
    total_days: 1,
    estimated_budget: '',
    description: ''
  });
  
  // Available options
  const [cities, setCities] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [activities, setActivities] = useState([]);
  
  // Day-wise planning
  const [dayPlans, setDayPlans] = useState([{
    day: 1,
    cities: [],
    hotels: [],
    activities: [],
    transport: ''
  }]);

  const transportOptions = [
    'Flight',
    'Train',
    'Bus',
    'Car/Taxi',
    'Local Transport'
  ];

  useEffect(() => {
    checkAuth();
    fetchOptions();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('userData');
      
      if (!token || !userData) {
        router.push('/');
        return;
      }

      const parsedUserData = JSON.parse(userData);
      setUser(parsedUserData);
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [citiesRes, hotelsRes, activitiesRes] = await Promise.all([
        fetch('/api/cities'),
        fetch('/api/hotels'),
        fetch('/api/activities')
      ]);

      const citiesData = await citiesRes.json();
      const hotelsData = await hotelsRes.json();
      const activitiesData = await activitiesRes.json();

      setCities(citiesData);
      setHotels(hotelsData);
      setActivities(activitiesData);
    } catch (error) {
      console.error('Error fetching options:', error);
    }
  };

  const updateTripData = (field, value) => {
    setTripData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Update day plans when total days change
    if (field === 'total_days') {
      const newDays = parseInt(value);
      if (newDays > dayPlans.length) {
        const newPlans = [...dayPlans];
        for (let i = dayPlans.length; i < newDays; i++) {
          newPlans.push({
            day: i + 1,
            cities: [],
            hotels: [],
            activities: [],
            transport: ''
          });
        }
        setDayPlans(newPlans);
      } else if (newDays < dayPlans.length) {
        setDayPlans(dayPlans.slice(0, newDays));
      }
    }
  };

  const updateDayPlan = (dayIndex, field, value) => {
    const newPlans = [...dayPlans];
    newPlans[dayIndex] = {
      ...newPlans[dayIndex],
      [field]: value
    };
    setDayPlans(newPlans);
  };

  const addItemToDay = (dayIndex, field, itemId) => {
    const newPlans = [...dayPlans];
    if (!newPlans[dayIndex][field].includes(itemId)) {
      newPlans[dayIndex][field] = [...newPlans[dayIndex][field], itemId];
      setDayPlans(newPlans);
    }
  };

  const removeItemFromDay = (dayIndex, field, itemId) => {
    const newPlans = [...dayPlans];
    newPlans[dayIndex][field] = newPlans[dayIndex][field].filter(id => id !== itemId);
    setDayPlans(newPlans);
  };

  const calculateEstimatedCost = () => {
    let total = 0;
    
    dayPlans.forEach(day => {
      // Calculate hotel costs
      day.hotels.forEach(hotelId => {
        const hotel = hotels.find(h => h.id === hotelId);
        if (hotel && hotel.cost_per_night) {
          total += hotel.cost_per_night;
        }
      });
      
      // Calculate activity costs
      day.activities.forEach(activityId => {
        const activity = activities.find(a => a.id === activityId);
        if (activity && activity.cost) {
          total += activity.cost;
        }
      });
    });
    
    // Add estimated transport cost (rough calculation)
    total += tripData.total_days * 500; // ₹500 per day for transport
    
    return total;
  };

  const handleSave = async () => {
    if (!tripData.title || !tripData.home_location || dayPlans.length === 0) {
      alert('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      
      // Prepare sequences
      const citiesSequence = dayPlans.map(day => day.cities.join(',')).join(':');
      const hotelsSequence = dayPlans.map(day => day.hotels.join(',')).join(':');
      const activitiesSequence = dayPlans.map(day => day.activities.join(',')).join(':');
      const transportSequence = dayPlans.map(day => day.transport).join(':');
      
      const customTripData = {
        title: tripData.title,
        home_location: tripData.home_location,
        total_days: tripData.total_days,
        estimated_budget: calculateEstimatedCost(),
        description: tripData.description,
        cities_sequence: citiesSequence,
        hotels_sequence: hotelsSequence,
        activities_sequence: activitiesSequence,
        transport_sequence: transportSequence,
        created_by: user.id
      };

      const response = await fetch('/api/custom_trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(customTripData)
      });

      if (response.ok) {
        alert('Custom trip created successfully!');
        router.push('/users/dashboard');
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to create trip');
      }
    } catch (error) {
      console.error('Error saving trip:', error);
      alert('Failed to create trip');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #007bff',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e9ecef',
        padding: '16px 0'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => router.push('/users/dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'none',
                border: '1px solid #dee2e6',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                color: '#495057'
              }}
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: '#212529' }}>
              Create Custom Trip
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#6c757d' }}>Estimated Cost: ₹{calculateEstimatedCost().toLocaleString()}</span>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.7 : 1
              }}
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Trip'}
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
        {/* Basic Trip Info */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '24px', color: '#212529' }}>
            Basic Information
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057' }}>
                Trip Title *
              </label>
              <input
                type="text"
                value={tripData.title}
                onChange={(e) => updateTripData('title', e.target.value)}
                placeholder="Enter trip title"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ced4da',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057' }}>
                Home Location *
              </label>
              <input
                type="text"
                value={tripData.home_location}
                onChange={(e) => updateTripData('home_location', e.target.value)}
                placeholder="Starting city"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ced4da',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057' }}>
                Total Days *
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={tripData.total_days}
                onChange={(e) => updateTripData('total_days', parseInt(e.target.value) || 1)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ced4da',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057' }}>
              Trip Description
            </label>
            <textarea
              value={tripData.description}
              onChange={(e) => updateTripData('description', e.target.value)}
              placeholder="Describe your trip idea..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ced4da',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>
        </div>

        {/* Day-wise Planning */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '24px', color: '#212529' }}>
            Day-wise Planning
          </h2>
          
          {dayPlans.map((day, dayIndex) => (
            <div key={day.day} style={{
              border: '1px solid #e9ecef',
              borderRadius: '8px',
              padding: '20px',
              marginBottom: '20px',
              backgroundColor: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#495057' }}>
                  Day {day.day}
                </h3>
                <select
                  value={day.transport}
                  onChange={(e) => updateDayPlan(dayIndex, 'transport', e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="">Select Transport</option>
                  {transportOptions.map(transport => (
                    <option key={transport} value={transport}>{transport}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                {/* Cities */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#dc3545' }}>
                    <MapPin size={16} style={{ display: 'inline', marginRight: '8px' }} />
                    Cities to Visit
                  </h4>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToDay(dayIndex, 'cities', parseInt(e.target.value));
                        e.target.value = '';
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ced4da',
                      borderRadius: '6px',
                      marginBottom: '12px'
                    }}
                  >
                    <option value="">Add a city...</option>
                    {cities.map(city => (
                      <option key={city.id} value={city.id}>
                        {city.name}, {city.country}
                      </option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {day.cities.map(cityId => {
                      const city = cities.find(c => c.id === cityId);
                      return city ? (
                        <div key={cityId} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: '#fff3cd',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          border: '1px solid #ffeaa7'
                        }}>
                          {city.name}
                          <button
                            onClick={() => removeItemFromDay(dayIndex, 'cities', cityId)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: '#dc3545',
                              padding: '0',
                              display: 'flex'
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                {/* Hotels */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#28a745' }}>
                    <Hotel size={16} style={{ display: 'inline', marginRight: '8px' }} />
                    Hotels
                  </h4>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToDay(dayIndex, 'hotels', parseInt(e.target.value));
                        e.target.value = '';
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ced4da',
                      borderRadius: '6px',
                      marginBottom: '12px'
                    }}
                  >
                    <option value="">Add a hotel...</option>
                    {hotels.map(hotel => (
                      <option key={hotel.id} value={hotel.id}>
                        {hotel.name} - ₹{hotel.cost_per_night}/night
                      </option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {day.hotels.map(hotelId => {
                      const hotel = hotels.find(h => h.id === hotelId);
                      return hotel ? (
                        <div key={hotelId} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: '#d4edda',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          border: '1px solid #c3e6cb'
                        }}>
                          {hotel.name}
                          <button
                            onClick={() => removeItemFromDay(dayIndex, 'hotels', hotelId)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: '#dc3545',
                              padding: '0',
                              display: 'flex'
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                {/* Activities */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#fd7e14' }}>
                    <Camera size={16} style={{ display: 'inline', marginRight: '8px' }} />
                    Activities
                  </h4>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToDay(dayIndex, 'activities', parseInt(e.target.value));
                        e.target.value = '';
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ced4da',
                      borderRadius: '6px',
                      marginBottom: '12px'
                    }}
                  >
                    <option value="">Add an activity...</option>
                    {activities.map(activity => (
                      <option key={activity.id} value={activity.id}>
                        {activity.name} - ₹{activity.cost} ({activity.duration_hours}h)
                      </option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {day.activities.map(activityId => {
                      const activity = activities.find(a => a.id === activityId);
                      return activity ? (
                        <div key={activityId} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: '#ffeaa7',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          border: '1px solid #fdcb6e'
                        }}>
                          {activity.name}
                          <button
                            onClick={() => removeItemFromDay(dayIndex, 'activities', activityId)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: '#dc3545',
                              padding: '0',
                              display: 'flex'
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomTripCreator;