import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Clock, Phone, Star, X, ChevronRight, Plane, Car, Bus, Train, Hotel, Camera } from 'lucide-react';
import styles from '../../styles/TravelDashboard.module.css';
import { useRouter } from "next/router";
// At the top of your dashboard file, add:
import TravelChatbot from '../../components/TravelChatbot'; // Adjust path as needed

const TripDetailModal = ({ trip, isOpen, onClose, onBook, isBooked }) => {
  const [itinerary, setItinerary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    if (isOpen && trip.trip) {
      fetchItineraryData();
    }
  }, [isOpen, trip]);

  const fetchItineraryData = async () => {
    setLoading(true);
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

      parseItinerary(citiesData, hotelsData, activitiesData);
    } catch (error) {
      console.error('Error fetching itinerary data:', error);
    } finally {
      setLoading(false);
    }
  };

  const parseItinerary = (citiesData, hotelsData, activitiesData) => {
    if (!trip.trip) return;

    const { cities_sequence, hotels_sequence, activities_sequence, transport_sequence, total_days } = trip.trip;
    const parsedItinerary = [];

    for (let day = 1; day <= total_days; day++) {
      const dayIndex = day - 1;
      
      const cityIds = cities_sequence?.split(':')[dayIndex]?.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id)) || [];
      const dayCities = cityIds.map(id => citiesData.find(city => city.id === id)).filter(Boolean);

      const hotelIds = hotels_sequence?.split(':')[dayIndex]?.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id)) || [];
      const dayHotels = hotelIds.map(id => hotelsData.find(hotel => hotel.id === id)).filter(Boolean);

      const activityIds = activities_sequence?.split(':')[dayIndex]?.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id)) || [];
      const dayActivities = activityIds.map(id => activitiesData.find(activity => activity.id === id)).filter(Boolean);

      const dayTransport = transport_sequence?.split(':')[dayIndex] || '';

      parsedItinerary.push({
        day,
        cities: dayCities,
        hotels: dayHotels,
        activities: dayActivities,
        transport: dayTransport
      });
    }

    setItinerary(parsedItinerary);
  };

  const getTransportIcon = (transport) => {
    const transportLower = transport.toLowerCase();
    if (transportLower.includes('flight')) return <Plane className={styles.iconSmall} />;
    if (transportLower.includes('car') || transportLower.includes('taxi')) return <Car className={styles.iconSmall} />;
    if (transportLower.includes('bus')) return <Bus className={styles.iconSmall} />;
    if (transportLower.includes('train')) return <Train className={styles.iconSmall} />;
    return <Car className={styles.iconSmall} />;
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>{trip.trip?.title}</h2>
            <p className={styles.modalLocation}>
              <MapPin className={styles.iconSmall} />
              {trip.trip?.home_location}
            </p>
          </div>
          <button onClick={onClose} className={styles.closeButton}>
            <X className={styles.iconMedium} />
          </button>
        </div>

        <div className={styles.modalContent}>
          <div className={styles.modalBody}>
            {/* Trip Overview */}
            <div className={styles.overviewGrid}>
              <div className={styles.overviewCard}>
                <div className={styles.overviewCardContent}>
                  <Calendar className={styles.iconLarge} />
                  <div>
                    <p className={styles.overviewLabel}>Duration</p>
                    <p className={styles.overviewValue}>{trip.trip?.total_days} days</p>
                  </div>
                </div>
              </div>
              
              <div className={`${styles.overviewCard} ${styles.overviewCardGreen}`}>
                <div className={styles.overviewCardContent}>
                  <span className={styles.rupeeSymbol}>₹</span>
                  <div>
                    <p className={styles.overviewLabel}>Price</p>
                    <p className={styles.overviewValue}>₹{trip.final_cost.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className={`${styles.overviewCard} ${styles.overviewCardPurple}`}>
                <div className={styles.overviewCardContent}>
                  <Phone className={styles.iconLarge} />
                  <div>
                    <p className={styles.overviewLabel}>Manager</p>
                    <p className={styles.overviewValue}>{trip.manager_contact}</p>
                  </div>
                </div>
              </div>

              <div className={`${styles.overviewCard} ${styles.overviewCardOrange}`}>
                <div className={styles.overviewCardContent}>
                  <Star className={styles.iconLarge} />
                  <div>
                    <p className={styles.overviewLabel}>Start Date</p>
                    <p className={styles.overviewValue}>{new Date(trip.start_date).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Day-wise Itinerary */}
            <div>
              <h3 className={styles.itineraryTitle}>
                <Calendar className={styles.iconSmall} />
                Day-wise Itinerary
              </h3>
              
              {loading ? (
                <div className={styles.loadingContainer}>
                  <div className={styles.spinner}></div>
                  <p className={styles.loadingText}>Loading itinerary...</p>
                </div>
              ) : (
                <div className={styles.itineraryContainer}>
                  {itinerary.map((dayData) => (
                    <div key={dayData.day} className={styles.dayCard}>
                      <div className={styles.dayHeader}>
                        <h4 className={styles.dayTitle}>Day {dayData.day}</h4>
                        {dayData.transport && (
                          <div className={styles.transportInfo}>
                            {getTransportIcon(dayData.transport)}
                            <span className={styles.transportText}>{dayData.transport}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className={styles.dayContent}>
                        {/* Cities */}
                        {dayData.cities.length > 0 && (
                          <div className={styles.section}>
                            <h5 className={styles.sectionTitle}>
                              <MapPin className={styles.iconSmall} />
                              Cities to Visit
                            </h5>
                            <div className={styles.itemGrid}>
                              {dayData.cities.map((city) => (
                                <div key={city.id} className={styles.itemCard}>
                                  <h6 className={styles.itemTitle}>{city.name}, {city.country}</h6>
                                  {city.description && (
                                    <p className={styles.itemDescription}>{city.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Hotels */}
                        {dayData.hotels.length > 0 && (
                          <div className={styles.section}>
                            <h5 className={styles.sectionTitle}>
                              <Hotel className={styles.iconSmall} />
                              Accommodation
                            </h5>
                            <div className={styles.itemGrid}>
                              {dayData.hotels.map((hotel) => (
                                <div key={hotel.id} className={styles.itemCard}>
                                  <h6 className={styles.itemTitle}>{hotel.name}</h6>
                                  <div className={styles.itemDetails}>
                                    <p>₹{hotel.cost_per_night}/night</p>
                                    {hotel.meals_included && <p className={styles.mealsIncluded}>✓ Meals included</p>}
                                    {hotel.description && <p>{hotel.description}</p>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Activities */}
                        {dayData.activities.length > 0 && (
                          <div className={styles.section}>
                            <h5 className={styles.sectionTitle}>
                              <Camera className={styles.iconSmall} />
                              Activities
                            </h5>
                            <div className={styles.itemGrid}>
                              {dayData.activities.map((activity) => (
                                <div key={activity.id} className={styles.itemCard}>
                                  <h6 className={styles.itemTitle}>{activity.name}</h6>
                                  <div className={styles.itemDetails}>
                                    <div className={styles.activityMeta}>
                                      <span>₹{activity.cost}</span>
                                      <span>{activity.duration_hours}h</span>
                                    </div>
                                    <p className={styles.categoryTag}>
                                      {activity.category}
                                    </p>
                                    {activity.description && <p>{activity.description}</p>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer with booking button */}
        <div className={styles.modalFooter}>
          <div className={styles.modalFooterContent}>
            <div className={styles.totalPrice}>
              Total: ₹{trip.final_cost.toLocaleString()}
            </div>
            {isBooked ? (
              <div className={styles.bookedButton}>
                Already Booked
              </div>
            ) : (
              <button
                onClick={() => onBook(trip)}
                className={styles.bookButton}
              >
                Book This Trip
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function EnhancedTravelDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [liveTrips, setLiveTrips] = useState([]);
  const [userTrips, setUserTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showTripModal, setShowTripModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchLiveTrips();
      fetchUserTrips();
    }
  }, [isLoggedIn]);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('userData');
      
      if (!token || !userData) {
        setIsLoading(false);
        return;
      }

      // Try to parse userData to verify it's valid
      try {
        const parsedUserData = JSON.parse(userData);
        setUser(parsedUserData);
        setIsLoggedIn(true);
      } catch (parseError) {
        console.error('Invalid user data in localStorage:', parseError);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
      }

      // Optional: Verify token with server (if you have this endpoint)
      // Commenting this out since it might not exist or be causing issues
      /*
      const response = await fetch('/api/auth/verify', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const serverUserData = await response.json();
        setUser(serverUserData);
        setIsLoggedIn(true);
      } else {
        // Clear invalid token
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
      }
      */
    } catch (error) {
      console.error('Auth check failed:', error);
      // Clear potentially corrupted data
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLiveTrips = async () => {
    try {
      const response = await fetch('/api/user_live_trips');
      if (response.ok) {
        const data = await response.json();
        setLiveTrips(data);
      }
    } catch (error) {
      console.error('Error fetching live trips:', error);
    }
  };

  const fetchUserTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user_trips', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUserTrips(data);
      }
    } catch (error) {
      console.error('Error fetching user trips:', error);
      setUserTrips([]);
    }
  };

  const handleLogout = () => {
    // Clear all authentication-related localStorage items
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    localStorage.removeItem("userToken"); // Legacy cleanup
    
    // Reset state
    setIsLoggedIn(false);
    setUser(null);
    setLiveTrips([]);
    setUserTrips([]);
    
    // Redirect to homepage
    router.push("/");
  };

  const bookTrip = async (liveTrip) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/book_trip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          live_trip_id: liveTrip.id,
          start_date: liveTrip.start_date
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        alert('Trip booked successfully!');
        fetchUserTrips();
        setShowTripModal(false);
      } else {
        alert(data.message || 'Booking failed');
      }
    } catch (error) {
      alert('Booking error');
    }
  };

  const openTripModal = (trip) => {
    setSelectedTrip(trip);
    setShowTripModal(true);
  };

  if (isLoading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingContent}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingScreenText}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className={styles.loginPrompt}>
        <div className={styles.loginPromptContent}>
          <h1>Please log in to access your dashboard</h1>
          <p>You need to be logged in to view your trips and book new ones.</p>
          <button 
            onClick={() => router.push('/')}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              marginTop: '20px'
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerInfo}>
            <div>
              <h1 className={styles.welcomeTitle}>
                Welcome back, {user?.name}! 👋
              </h1>
              <p className={styles.welcomeSubtitle}>Ready for your next adventure?</p>
            </div>
            <button 
              onClick={handleLogout}
              className={styles.logoutButton}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className={styles.mainContent}>
        {/* My Trips Section */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <Calendar className={styles.iconMedium} />
            </div>
            <h2 className={styles.sectionTitle}>My Booked Trips</h2>
          </div>
          
          {userTrips.length > 0 ? (
            <div className={styles.tripsGrid}>
              {userTrips.map(userTrip => (
                <div key={userTrip.id} className={styles.tripCard}>
                  <div className={styles.tripCardHeader}>
                    <h3 className={styles.tripCardTitle}>
                      {userTrip.live_trip?.trip?.title || 'Trip Details'}
                    </h3>
                    <div className={styles.statusBadgeContainer}>
                      <span className={`${styles.statusBadge} ${
                        userTrip.status === 'enrolled' 
                          ? styles.statusBadgeGreen
                          : styles.statusBadgeYellow
                      }`}>
                        {userTrip.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className={styles.tripCardContent}>
                    <div className={styles.tripDetailsGrid}>
                      <div>
                        <p className={styles.tripDetailLabel}>Enrollment Date</p>
                        <p className={styles.tripDetailValue}>
                          {new Date(userTrip.enrollment_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className={styles.tripDetailLabel}>Trip Start</p>
                        <p className={styles.tripDetailValue}>
                          {userTrip.start_date ? new Date(userTrip.start_date).toLocaleDateString() : 'TBD'}
                        </p>
                      </div>
                      <div>
                        <p className={styles.tripDetailLabel}>Trip End</p>
                        <p className={styles.tripDetailValue}>
                          {userTrip.end_date ? new Date(userTrip.end_date).toLocaleDateString() : 'TBD'}
                        </p>
                      </div>
                      <div>
                        <p className={styles.tripDetailLabel}>Total Cost</p>
                        <p className={styles.tripCost}>
                          ₹{userTrip.live_trip?.final_cost?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    {userTrip.live_trip?.manager_contact && (
                      <div className={styles.managerContact}>
                        <Phone className={styles.iconSmall} />
                        <span>Manager: {userTrip.live_trip.manager_contact}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <Calendar className={styles.iconLarge} />
              </div>
              <h3 className={styles.emptyStateTitle}>No trips booked yet</h3>
              <p className={styles.emptyStateText}>Start planning your next adventure by exploring our available trips below!</p>
            </div>
          )}
        </section>

        {/* Available Live Trips Section */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <MapPin className={styles.iconMedium} />
            </div>
            <h2 className={styles.sectionTitle}>Available Live Trips</h2>
          </div>
          
          {liveTrips.length > 0 ? (
            <div className={styles.liveTripsGrid}>
              {liveTrips.map(liveTrip => {
                const isBooked = userTrips.some(ut => ut.live_trip_id === liveTrip.id);
                return (
                  <div key={liveTrip.id} className={styles.liveTripCard}>
                    <div className={styles.liveTripHeader}>
                      <h3 className={styles.liveTripTitle}>
                        {liveTrip.trip?.title || 'Live Trip'}
                      </h3>
                      <div className={styles.liveTripLocation}>
                        <MapPin className={styles.iconSmall} />
                        <span>{liveTrip.trip?.home_location}</span>
                      </div>
                    </div>
                    
                    <div className={styles.liveTripContent}>
                      <div className={styles.liveTripDetailsGrid}>
                        <div>
                          <p className={styles.tripDetailLabel}>Duration</p>
                          <p className={styles.tripDetailValue}>{liveTrip.trip?.total_days} days</p>
                        </div>
                        <div>
                          <p className={styles.tripDetailLabel}>Start Date</p>
                          <p className={styles.tripDetailValue}>
                            {new Date(liveTrip.start_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <p className={styles.tripDetailLabel}>Price</p>
                        <p className={styles.liveTripPrice}>₹{liveTrip.final_cost.toLocaleString()}</p>
                      </div>
                      
                      <div className={styles.managerContact}>
                        <Phone className={styles.iconSmall} />
                        <span>{liveTrip.manager_contact}</span>
                      </div>
                      
                      {liveTrip.trip?.cities_sequence && (
                        <div>
                          <p className={styles.tripDetailLabel}>Cities</p>
                          <p className={styles.citiesInfo}>
                            {liveTrip.trip.cities_sequence.split(':').length} destinations
                          </p>
                        </div>
                      )}
                      
                      <div className={styles.liveTripFooter}>
                        <span className={`${styles.statusBadge} ${
                          liveTrip.is_active 
                            ? styles.statusBadgeGreen
                            : styles.statusBadgeRed
                        }`}>
                          {liveTrip.is_active ? 'Active' : 'Inactive'}
                        </span>
                        
                        <button
                          onClick={() => openTripModal(liveTrip)}
                          className={styles.viewDetailsButton}
                        >
                          View Details <ChevronRight className={styles.iconSmall} />
                        </button>
                      </div>
                      
                      <div className={styles.bookingButtonContainer}>
                        {isBooked ? (
                          <div className={styles.alreadyBookedButton}>
                            ✓ Already Booked
                          </div>
                        ) : liveTrip.is_active ? (
                          <button 
                            onClick={() => openTripModal(liveTrip)}
                            className={styles.bookNowButton}
                          >
                            Book Now
                          </button>
                        ) : (
                          <div className={styles.notAvailableButton}>
                            Not Available
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <MapPin className={styles.iconLarge} />
              </div>
              <h3 className={styles.emptyStateTitle}>No live trips available</h3>
              <p className={styles.emptyStateText}>Check back soon for new exciting destinations!</p>
            </div>
          )}
        </section>
      </div>

      {/* Trip Detail Modal */}
      {selectedTrip && (
        <TripDetailModal
          trip={selectedTrip}
          isOpen={showTripModal}
          onClose={() => setShowTripModal(false)}
          onBook={bookTrip}
          isBooked={userTrips.some(ut => ut.live_trip_id === selectedTrip.id)}
        />
      )}
      <TravelChatbot />
    </div>
  );
}