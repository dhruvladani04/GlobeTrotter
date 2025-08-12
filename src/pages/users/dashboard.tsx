import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Phone, Star, X, ChevronRight, Plane, Car, Bus, Train, Hotel, Camera, Download, Plus, Heart, Award } from 'lucide-react';
import styles from '../../styles/TravelDashboard.module.css';
import { useRouter } from "next/router";
import TravelChatbot from '../../components/TravelChatbot';
import Script from 'next/script'; // RAZORPAY CHANGE: Import Next.js Script component

// PDF Generation utility functions (code remains the same)
const generatePDF = async (trip, itinerary) => {
  // Create a new jsPDF instance
  const { jsPDF } = window.jspdf || window;
  if (!jsPDF) {
    alert("jsPDF failed to load");
    return;
  }
  const doc = new jsPDF();
  
  let yPosition = 20;
  const pageWidth = 210; // A4 width in mm
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  
  // Helper function to add a new page if needed
  const checkPageBreak = (requiredHeight = 20) => {
    if (yPosition + requiredHeight > 270) { // 270 is near bottom of A4
      doc.addPage();
      yPosition = 20;
    }
  };
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(41, 98, 255);
  doc.text(trip.trip?.title || 'Trip Itinerary', margin, yPosition);
  yPosition += 15;
  
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`${trip.trip?.home_location} • ${trip.trip?.total_days} days`, margin, yPosition);
  yPosition += 10;
  
  // Trip Overview Box
  checkPageBreak(40);
  doc.setDrawColor(230, 230, 230);
  doc.rect(margin, yPosition, contentWidth, 35);
  
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('Trip Overview', margin + 5, yPosition + 10);
  
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(`Duration: ${trip.trip?.total_days} days`, margin + 5, yPosition + 20);
  doc.text(`Total Cost: ₹${trip.final_cost.toLocaleString()}`, margin + 5, yPosition + 25);
  doc.text(`Manager: ${trip.manager_contact}`, margin + 5, yPosition + 30);
  doc.text(`Start Date: ${new Date(trip.start_date).toLocaleDateString()}`, margin + 90, yPosition + 20);
  
  yPosition += 45;
  
  // Budget Breakdown
  checkPageBreak(30);
  doc.setFontSize(16);
  doc.setTextColor(41, 98, 255);
  doc.text('Budget Breakdown', margin, yPosition);
  yPosition += 10;
  
  let totalHotelCost = 0;
  let totalActivityCost = 0;
  let totalTransportCost = 0;
  
  // Calculate costs from itinerary
  itinerary.forEach(day => {
    day.hotels.forEach(hotel => {
      totalHotelCost += hotel.cost_per_night || 0;
    });
    day.activities.forEach(activity => {
      totalActivityCost += activity.cost || 0;
    });
  });
  
  // Estimate transport cost as remainder
  totalTransportCost = Math.max(0, trip.final_cost - totalHotelCost - totalActivityCost);
  
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(`Accommodation: ₹${totalHotelCost.toLocaleString()}`, margin, yPosition);
  doc.text(`Activities: ₹${totalActivityCost.toLocaleString()}`, margin + 60, yPosition);
  doc.text(`Transport: ₹${totalTransportCost.toLocaleString()}`, margin + 120, yPosition);
  yPosition += 15;
  
  // Day-wise Itinerary
  doc.setFontSize(16);
  doc.setTextColor(41, 98, 255);
  doc.text('Day-wise Itinerary', margin, yPosition);
  yPosition += 15;
  
  itinerary.forEach((dayData, index) => {
    checkPageBreak(50);
    
    // Day header
    doc.setFillColor(248, 249, 250);
    doc.rect(margin, yPosition - 5, contentWidth, 12, 'F');
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`Day ${dayData.day}`, margin + 3, yPosition + 3);
    
    if (dayData.transport) {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Transport: ${dayData.transport}`, margin + 50, yPosition + 3);
    }
    
    yPosition += 15;
    
    // Cities
    if (dayData.cities.length > 0) {
      checkPageBreak(20);
      doc.setFontSize(12);
      doc.setTextColor(220, 38, 127);
      doc.text('Cities to Visit:', margin + 5, yPosition);
      yPosition += 8;
      
      dayData.cities.forEach(city => {
        checkPageBreak(10);
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text(`• ${city.name}, ${city.country}`, margin + 10, yPosition);
        if (city.description && city.description.length < 80) {
          yPosition += 5;
          doc.setTextColor(100, 100, 100);
          doc.text(`  ${city.description}`, margin + 15, yPosition);
        }
        yPosition += 8;
      });
      yPosition += 3;
    }
    
    // Hotels
    if (dayData.hotels.length > 0) {
      checkPageBreak(20);
      doc.setFontSize(12);
      doc.setTextColor(16, 185, 129);
      doc.text('Accommodation:', margin + 5, yPosition);
      yPosition += 8;
      
      dayData.hotels.forEach(hotel => {
        checkPageBreak(15);
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text(`• ${hotel.name} - ₹${hotel.cost_per_night}/night`, margin + 10, yPosition);
        if (hotel.meals_included) {
          yPosition += 5;
          doc.setTextColor(16, 185, 129);
          doc.text('  ✓ Meals included', margin + 15, yPosition);
        }
        yPosition += 8;
      });
      yPosition += 3;
    }
    
    // Activities
    if (dayData.activities.length > 0) {
      checkPageBreak(20);
      doc.setFontSize(12);
      doc.setTextColor(245, 158, 11);
      doc.text('Activities:', margin + 5, yPosition);
      yPosition += 8;
      
      dayData.activities.forEach(activity => {
        checkPageBreak(15);
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text(`• ${activity.name} - ₹${activity.cost} (${activity.duration_hours}h)`, margin + 10, yPosition);
        yPosition += 5;
        if (activity.category) {
          doc.setTextColor(100, 100, 100);
          doc.text(`  Category: ${activity.category}`, margin + 15, yPosition);
          yPosition += 5;
        }
        yPosition += 3;
      });
      yPosition += 3;
    }
    
    yPosition += 8; // Space between days
  });
  
  // Footer
  checkPageBreak(20);
  yPosition = Math.max(yPosition, 260); // Ensure footer is at bottom
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, yPosition);
  doc.text('Travel Itinerary & Budget', pageWidth - margin - 50, yPosition);
  
  // Save the PDF
  const fileName = `${trip.trip?.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'trip'}_itinerary.pdf`;
  doc.save(fileName);
};
const loadJsPDF = () => {
  return new Promise((resolve, reject) => {
    if (window.jsPDF) {
      resolve();
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load jsPDF'));
    document.head.appendChild(script);
  });
};

const TripDetailModal = ({ trip, isOpen, onClose, onBook, isBooked, isProcessing }) => {
  const [itinerary, setItinerary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [activities, setActivities] = useState([]);
  const [pdfLoading, setPdfLoading] = useState(false);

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

  const handleDownloadPDF = async () => {
    if (itinerary.length === 0) {
      alert('Please wait for the itinerary to load before downloading.');
      return;
    }

    setPdfLoading(true);
    try {
      await loadJsPDF();
      await generatePDF(trip, itinerary);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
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
          <div className={styles.modalHeaderActions}>
            <button 
              onClick={handleDownloadPDF}
              className={styles.downloadButton}
              disabled={pdfLoading || loading}
              title="Download itinerary as PDF"
            >
              {pdfLoading ? (
                <div className={styles.spinnerSmall}></div>
              ) : (
                <Download className={styles.iconSmall} />
              )}
              {pdfLoading ? 'Generating...' : 'Download PDF'}
            </button>
            <button onClick={onClose} className={styles.closeButton}>
              <X className={styles.iconMedium} />
            </button>
          </div>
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
                    <p className={styles.overviewLabel}>{trip.isCommunityTrip ? 'Est. Budget' : 'Price'}</p>
                    <p className={styles.overviewValue}>₹{trip.final_cost.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className={`${styles.overviewCard} ${styles.overviewCardPurple}`}>
                <div className={styles.overviewCardContent}>
                  <Phone className={styles.iconLarge} />
                  <div>
                    <p className={styles.overviewLabel}>{trip.isCommunityTrip ? 'Proposed By' : 'Manager'}</p>
                    <p className={styles.overviewValue}>{trip.manager_contact}</p>
                  </div>
                </div>
              </div>

              <div className={`${styles.overviewCard} ${styles.overviewCardOrange}`}>
                <div className={styles.overviewCardContent}>
                  <Star className={styles.iconLarge} />
                  <div>
                    <p className={styles.overviewLabel}>Start Date</p>
                    <p className={styles.overviewValue}>
                        {trip.isCommunityTrip ? 'TBD' : new Date(trip.start_date).toLocaleDateString()}
                    </p>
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
                  {itinerary.length > 0 ? itinerary.map((dayData) => (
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
                  )) : (
                    <div className={styles.emptyStateSmall}>
                        <p>No day-wise itinerary provided for this trip idea.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MODIFIED: Footer with booking button logic */}
        <div className={styles.modalFooter}>
          {trip.isCommunityTrip ? (
            <div className={styles.modalFooterContent}>
                <div className={styles.communityFooterText}>
                    This is a community idea. Vote for it to make it a real trip!
                </div>
            </div>
          ) : (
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
                    disabled={isProcessing}
                >
                    {isProcessing ? 'Processing...' : 'Book This Trip'}
                </button>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CommunityTripCard = ({ trip, onVote, userVote, isLoggedIn, onViewDetails }) => {
  const [voting, setVoting] = useState(false);
  
  const handleVote = async () => {
    if (!isLoggedIn || voting) return;
    
    setVoting(true);
    await onVote(trip.id);
    setVoting(false);
  };

  return (
    <div className={styles.communityTripCard}>
      <div className={styles.communityTripHeader}>
        <div>
          <h3 className={styles.communityTripTitle}>{trip.title}</h3>
          <div className={styles.communityTripMeta}>
            <span className={styles.creatorName}>By {trip.creator_name}</span>
            <span className={styles.tripDuration}>{trip.total_days} days</span>
            <span className={styles.estimatedCost}>₹{trip.estimated_budget?.toLocaleString()}</span>
          </div>
        </div>
        <div className={styles.voteSection}>
          <button
            onClick={handleVote}
            disabled={!isLoggedIn || voting}
            className={`${styles.voteButton} ${userVote ? styles.voteButtonActive : ''}`}
            title={isLoggedIn ? 'Vote for this trip' : 'Login to vote'}
          >
            {voting ? (
              <div className={styles.spinnerSmall}></div>
            ) : (
              <>
                <Heart 
                  className={styles.iconSmall} 
                  fill={userVote ? '#dc3545' : 'none'}
                  color={userVote ? '#dc3545' : 'currentColor'}
                />
                <span>{trip.vote_count || 0}</span>
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className={styles.communityTripContent}>
        <div className={styles.tripLocation}>
          <MapPin className={styles.iconSmall} />
          <span>{trip.home_location}</span>
        </div>
        
        {trip.description && (
          <p className={styles.tripDescription}>
            {trip.description.length > 150 
              ? `${trip.description.substring(0, 150)}...` 
              : trip.description
            }
          </p>
        )}
        
        <div className={styles.communityTripFooter}>
          <div className={styles.tripStats}>
            <span className={styles.statItem}>
              <Calendar className={styles.iconSmall} />
              Created {new Date(trip.created_at).toLocaleDateString()}
            </span>
            <button onClick={() => onViewDetails(trip)} className={styles.viewDetailsButtonSmall}>
                View Details <ChevronRight className={styles.iconSmall} />
            </button>
          </div>
          
          <div className={styles.tripRanking}>
            {trip.ranking && trip.ranking <= 10 && (
              <div className={styles.rankingBadge}>
                <Award className={styles.iconSmall} />
                Rank #{trip.ranking}
              </div>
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
  const [communityTrips, setCommunityTrips] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showTripModal, setShowTripModal] = useState(false);
  const [activeTab, setActiveTab] = useState('myTrips');
  const router = useRouter();

  // RAZORPAY CHANGE: Add state to manage payment processing
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchLiveTrips();
      fetchUserTrips();
      fetchCommunityTrips();
      fetchUserVotes();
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

      try {
        const parsedUserData = JSON.parse(userData);
        setUser(parsedUserData);
        setIsLoggedIn(true);
      } catch (parseError) {
        console.error('Invalid user data in localStorage:', parseError);
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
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

  const fetchCommunityTrips = async () => {
    try {
      const response = await fetch('/api/community_trips');
      if (response.ok) {
        const data = await response.json();
        setCommunityTrips(data);
      }
    } catch (error) {
      console.error('Error fetching community trips:', error);
    }
  };

  const fetchUserVotes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user_votes', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const votesMap = {};
        data.forEach(vote => {
          votesMap[vote.custom_trip_id] = true;
        });
        setUserVotes(votesMap);
      }
    } catch (error) {
      console.error('Error fetching user votes:', error);
    }
  };

  const handleVote = async (tripId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/vote_trip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ custom_trip_id: tripId })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Update local state
        setUserVotes(prev => ({
          ...prev,
          [tripId]: !prev[tripId]
        }));
        
        // Update community trips vote count
        setCommunityTrips(prev => prev.map(trip => 
          trip.id === tripId 
            ? { 
                ...trip, 
                vote_count: data.new_vote_count,
                ranking: data.ranking 
              }
            : trip
        ));
      }
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    localStorage.removeItem("userToken");
    
    setIsLoggedIn(false);
    setUser(null);
    setLiveTrips([]);
    setUserTrips([]);
    setCommunityTrips([]);
    setUserVotes({});
    
    router.push("/");
  };

  // RAZORPAY CHANGE: The original bookTrip function now acts as the final step after payment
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
        fetchUserTrips(); // Refresh user's booked trips
        setShowTripModal(false); // Close the modal
      } else {
        alert(data.message || 'Final booking step failed. Please contact support.');
      }
    } catch (error) {
      alert('An error occurred during the final booking step.');
    } finally {
      setIsPaying(false); // Reset payment state
    }
  };

  // RAZORPAY CHANGE: New function to handle the entire payment and booking flow
  const handleBookWithPayment = async (trip) => {
    if (trip.isCommunityTrip || isPaying) return;

    setIsPaying(true);

    try {
        // Step 1: Create a Razorpay Order from our server
        const orderRes = await fetch('/api/createOrder', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: trip.final_cost * 100 }), // Amount in the smallest currency unit (paise)
        });

        if (!orderRes.ok) {
            throw new Error('Failed to create Razorpay order.');
        }
        const orderData = await orderRes.json();

        // Step 2: Configure and Open Razorpay Checkout
        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: orderData.amount,
            currency: "INR",
            name: "Wanderlust Adventures",
            description: `Booking for ${trip.trip.title}`,
            order_id: orderData.id,
            handler: async function (response) {
                // Step 3: Verify the payment on our server
                const verifyRes = await fetch('/api/verifyOrder', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderId: response.razorpay_order_id,
                        razorpayPaymentId: response.razorpay_payment_id,
                        razorpaySignature: response.razorpay_signature,
                    }),
                });

                const verifyData = await verifyRes.json();

                if (verifyData.isOk) {
                    // Step 4: If payment is verified, call the original booking logic
                    alert('Payment successful! Finalizing your booking...');
                    await bookTrip(trip);
                } else {
                    alert('Payment verification failed. Please contact support.');
                    setIsPaying(false);
                }
            },
            prefill: {
                name: user?.name || "",
                email: user?.email || "",
                contact: user?.phone || ""
            },
            notes: {
                trip_id: trip.id,
            },
            theme: {
                color: "#2962FF"
            }
        };
        
        const paymentObject = new window.Razorpay(options);
        paymentObject.open();

        paymentObject.on('payment.failed', function (response) {
            alert(`Payment failed: ${response.error.description}`);
            setIsPaying(false);
        });

    } catch (error) {
        console.error('Payment process error:', error);
        alert('An error occurred during the booking process. Please try again.');
        setIsPaying(false);
    }
  };

  const openTripModal = (trip) => {
    setSelectedTrip(trip);
    setShowTripModal(true);
  };

  const openCommunityTripModal = (communityTrip) => {
    const adaptedTripForModal = {
      id: communityTrip.id,
      final_cost: communityTrip.estimated_budget || 0,
      manager_contact: communityTrip.creator_name,
      start_date: new Date(), // Placeholder date
      isCommunityTrip: true, 
      trip: {
        ...communityTrip,
      }
    };
    
    setSelectedTrip(adaptedTripForModal);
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
      {/* RAZORPAY CHANGE: Add the Razorpay checkout script */}
      <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
      />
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
            <div className={styles.headerActions}>
              <button
                onClick={() => router.push('/create-trip')}
                className={styles.createTripButton}
              >
                <Plus className={styles.iconSmall} />
                Create Custom Trip
              </button>
              <button 
                onClick={handleLogout}
                className={styles.logoutButton}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={styles.mainContent}>
        {/* Navigation Tabs */}
        <div className={styles.tabNavigation}>
          <button
            onClick={() => setActiveTab('myTrips')}
            className={`${styles.tabButton} ${activeTab === 'myTrips' ? styles.tabButtonActive : ''}`}
          >
            <Calendar className={styles.iconSmall} />
            My Booked Trips
          </button>
          <button
            onClick={() => setActiveTab('liveTrips')}
            className={`${styles.tabButton} ${activeTab === 'liveTrips' ? styles.tabButtonActive : ''}`}
          >
            <MapPin className={styles.iconSmall} />
            Available Trips
          </button>
          <button
            onClick={() => setActiveTab('community')}
            className={`${styles.tabButton} ${activeTab === 'community' ? styles.tabButtonActive : ''}`}
          >
            <Users className={styles.iconSmall} />
            Community Trips
            {communityTrips.length > 0 && (
              <span className={styles.communityBadge}>{communityTrips.length}</span>
            )}
          </button>
        </div>

        {/* My Trips Section */}
        {activeTab === 'myTrips' && (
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
                <p className={styles.emptyStateText}>Start planning your next adventure by exploring our available trips!</p>
              </div>
            )}
          </section>
        )}

        {/* Available Live Trips Section */}
        {activeTab === 'liveTrips' && (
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
        )}

        {/* Community Trips Section */}
        {activeTab === 'community' && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <Users className={styles.iconMedium} />
              </div>
              <h2 className={styles.sectionTitle}>Community Trip Ideas</h2>
              <p className={styles.sectionSubtitle}>
                Vote for your favorite custom trips! Top-voted trips may become available for booking.
              </p>
            </div>
            
            {communityTrips.length > 0 ? (
              <div className={styles.communityTripsGrid}>
                {communityTrips
                  .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
                  .map((trip, index) => (
                    <CommunityTripCard
                      key={trip.id}
                      trip={{ ...trip, ranking: index + 1 }}
                      onVote={handleVote}
                      userVote={userVotes[trip.id]}
                      isLoggedIn={isLoggedIn}
                      onViewDetails={openCommunityTripModal}
                    />
                  ))
                }
              </div>
            ) : (
              <div className={styles.emptyState}>
                <div className={styles.emptyStateIcon}>
                  <Users className={styles.iconLarge} />
                </div>
                <h3 className={styles.emptyStateTitle}>No community trips yet</h3>
                <p className={styles.emptyStateText}>
                  Be the first to create a custom trip idea and get the community excited!
                </p>
                <button
                  onClick={() => router.push('/create-trip')}
                  className={styles.createFirstTripButton}
                >
                  <Plus className={styles.iconSmall} />
                  Create First Trip
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Trip Detail Modal */}
      {selectedTrip && (
        <TripDetailModal
          trip={selectedTrip}
          isOpen={showTripModal}
          onClose={() => setShowTripModal(false)}
          onBook={handleBookWithPayment}
          isBooked={
            !selectedTrip.isCommunityTrip && 
            userTrips.some(ut => ut.live_trip_id === selectedTrip.id)
          }
          isProcessing={isPaying}
        />
      )}
      
      <TravelChatbot />
    </div>
  );
}