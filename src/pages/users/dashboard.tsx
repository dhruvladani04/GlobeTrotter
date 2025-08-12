import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Phone, Star, X, ChevronRight, Plane, Car, Bus, Train, Hotel, Camera, Download, Plus, Heart, Award, User } from 'lucide-react';import styles from '../../styles/TravelDashboard.module.css';
import { useRouter } from "next/router";
import TravelChatbot from '../../components/TravelChatbot';
import Script from 'next/script'; // RAZORPAY CHANGE: Import Next.js Script component
import UserProfilePopup from '../../components/UserProfilePopup';

// PDF Generation utility functions (code remains the same)
const generatePDF = async (trip, itinerary) => {
  const { jsPDF } = window.jspdf || window;
  if (!jsPDF) {
    alert("jsPDF failed to load");
    return;
  }
  
  const doc = new jsPDF();
  let yPosition = 20;
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  const centerX = pageWidth / 2;
  
  // Color palette (RGB values)
  const colors = {
    primary: [41, 98, 255],
    secondary: [16, 185, 129], 
    accent: [245, 158, 11],
    danger: [239, 68, 68],
    dark: [31, 41, 55],
    gray: [107, 114, 128],
    lightGray: [229, 231, 235],
    success: [34, 197, 94],
    background: [248, 250, 252]
  };
  
  // Helper functions
  const setTextColor = (colorArray) => doc.setTextColor(...colorArray);
  const setFillColor = (colorArray) => doc.setFillColor(...colorArray);
  const setDrawColor = (colorArray) => doc.setDrawColor(...colorArray);
  
  const checkPageBreak = (requiredHeight = 20) => {
    if (yPosition + requiredHeight > pageHeight - 30) {
      doc.addPage();
      drawPageBackground();
      yPosition = 30;
      return true;
    }
    return false;
  };
  
  const drawPageBackground = () => {
    // Light background
    setFillColor(colors.background);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Header accent bar
    setFillColor(colors.primary);
    doc.rect(0, 0, pageWidth, 8, 'F');
    
    // Side accents
    setFillColor(colors.lightGray);
    doc.rect(0, 8, 3, pageHeight - 16, 'F');
    doc.rect(pageWidth - 3, 8, 3, pageHeight - 16, 'F');
  };
  
  const drawCard = (x, y, width, height, bgColor = [255, 255, 255], borderColor = colors.lightGray, shadowOffset = 2) => {
    // Shadow
    setFillColor([0, 0, 0, 0.1]);
    doc.rect(x + shadowOffset, y + shadowOffset, width, height, 'F');
    
    // Main card
    setFillColor(bgColor);
    setDrawColor(borderColor);
    doc.setLineWidth(0.5);
    doc.rect(x, y, width, height, 'FD');
    
    return { contentX: x + 4, contentY: y + 6 };
  };
  
  const drawRoadElement = (x, y, type = 'dot', size = 4, color = colors.primary) => {
    setFillColor(color);
    setDrawColor([255, 255, 255]);
    doc.setLineWidth(1);
    
    switch(type) {
      case 'start':
        doc.circle(x, y, size + 2, 'FD');
        setFillColor([255, 255, 255]);
        doc.circle(x, y, size, 'F');
        setTextColor(color);
        doc.setFontSize(8);
        doc.text('START', x, y + 1, { align: 'center' });
        break;
      case 'end':
        doc.circle(x, y, size + 2, 'FD');
        setFillColor([255, 255, 255]);
        doc.circle(x, y, size, 'F');
        setTextColor(color);
        doc.setFontSize(8);
        doc.text('END', x, y + 1, { align: 'center' });
        break;
      case 'milestone':
        doc.circle(x, y, size + 1, 'FD');
        setFillColor([255, 255, 255]);
        doc.circle(x, y, size - 1, 'F');
        break;
      default:
        doc.circle(x, y, size, 'FD');
    }
  };
  
  const drawConnectingLine = (startY, endY, x = centerX) => {
    setDrawColor(colors.gray);
    doc.setLineWidth(3);
    doc.line(x, startY, x, endY);
    
    // Road dashes
    setDrawColor(colors.lightGray);
    doc.setLineWidth(1);
    for (let dashY = startY; dashY < endY; dashY += 8) {
      doc.line(x - 1, dashY, x + 1, Math.min(dashY + 4, endY));
    }
  };
  
  // Start drawing
  drawPageBackground();
  
  // HEADER SECTION
  yPosition = 25;
  
  // Main title
  doc.setFontSize(28);
  setTextColor(colors.dark);
  doc.text(trip.trip?.title || 'Travel Roadmap', centerX, yPosition, { align: 'center' });
  
  yPosition += 12;
  doc.setFontSize(14);
  setTextColor(colors.gray);
  doc.text(`${trip.trip?.home_location} • ${trip.trip?.total_days} Days Journey`, centerX, yPosition, { align: 'center' });
  
  yPosition += 20;
  
  // Trip overview card
  const overviewHeight = 45;
  let cardPos = drawCard(margin, yPosition, contentWidth, overviewHeight, [255, 255, 255], colors.primary, 3);
  
  // Header bar for overview
  setFillColor(colors.primary);
  doc.rect(margin, yPosition, contentWidth, 12, 'F');
  
  doc.setFontSize(12);
  setTextColor([255, 255, 255]);
  doc.text('JOURNEY OVERVIEW', margin + 5, yPosition + 8);
  
  // Overview content
  doc.setFontSize(10);
  setTextColor(colors.dark);
  doc.text(`Duration: ${trip.trip?.total_days} days`, cardPos.contentX, cardPos.contentY + 12);
  doc.text(`Total Budget: Rs. ${trip.final_cost.toLocaleString()}`, cardPos.contentX, cardPos.contentY + 22);
  doc.text(`Trip Manager: ${trip.manager_contact}`, cardPos.contentX, cardPos.contentY + 32);
  
  const startDate = new Date(trip.start_date);
  doc.text(`Start Date: ${startDate.toLocaleDateString()}`, cardPos.contentX + 85, cardPos.contentY + 12);
  
  yPosition += overviewHeight + 15;
  
  // Budget breakdown
  checkPageBreak(50);
  
  doc.setFontSize(16);
  setTextColor(colors.dark);
  doc.text('BUDGET BREAKDOWN', margin, yPosition);
  yPosition += 12;
  
  // Calculate costs
  let totalHotelCost = 0;
  let totalActivityCost = 0;
  let totalTransportCost = 0;
  
  itinerary.forEach(day => {
    if (day.hotels && Array.isArray(day.hotels)) {
      day.hotels.forEach(hotel => totalHotelCost += hotel.cost_per_night || 0);
    }
    if (day.activities && Array.isArray(day.activities)) {
      day.activities.forEach(activity => totalActivityCost += activity.cost || 0);
    }
  });
  
  totalTransportCost = Math.max(0, trip.final_cost - totalHotelCost - totalActivityCost);
  
  // Budget cards
  const budgetCardWidth = (contentWidth - 10) / 3;
  const budgets = [
    { label: 'Accommodation', amount: totalHotelCost, color: colors.secondary },
    { label: 'Activities', amount: totalActivityCost, color: colors.accent },
    { label: 'Transport', amount: totalTransportCost, color: colors.primary }
  ];
  
  budgets.forEach((budget, index) => {
    const cardX = margin + (index * (budgetCardWidth + 5));
    let budgetCardPos = drawCard(cardX, yPosition, budgetCardWidth, 30, [255, 255, 255], budget.color);
    
    setFillColor(budget.color);
    doc.rect(cardX, yPosition, budgetCardWidth, 8, 'F');
    
    doc.setFontSize(8);
    setTextColor([255, 255, 255]);
    doc.text(budget.label.toUpperCase(), cardX + 2, yPosition + 5);
    
    doc.setFontSize(12);
    setTextColor(colors.dark);
    doc.text(`Rs. ${budget.amount.toLocaleString()}`, budgetCardPos.contentX, budgetCardPos.contentY + 15);
  });
  
  yPosition += 45;
  
  // ROADMAP SECTION
  checkPageBreak(60);
  
  doc.setFontSize(18);
  setTextColor(colors.primary);
  doc.text('TRAVEL ROADMAP', centerX, yPosition, { align: 'center' });
  yPosition += 20;
  
  // Start point
  drawRoadElement(centerX, yPosition, 'start', 8, colors.success);
  yPosition += 25;
  
  // Process each day
  itinerary.forEach((dayData, dayIndex) => {
    checkPageBreak(100);
    
    // Day milestone
    drawRoadElement(centerX, yPosition, 'milestone', 6, colors.primary);
    
    // Day number inside milestone
    doc.setFontSize(10);
    setTextColor([255, 255, 255]);
    doc.text(dayData.day.toString(), centerX, yPosition + 2, { align: 'center' });
    
    // Day content - alternating sides
    const isLeftSide = dayIndex % 2 === 0;
    const contentX = isLeftSide ? margin : centerX + 30;
    const maxContentWidth = isLeftSide ? centerX - margin - 20 : contentWidth - (centerX - margin) - 30;
    
    let contentY = yPosition - 10;
    
    // Day header card
    let dayHeaderPos = drawCard(contentX, contentY, maxContentWidth, 20, [255, 255, 255], colors.primary);
    
    setFillColor(colors.primary);
    doc.rect(contentX, contentY, maxContentWidth, 8, 'F');
    
    doc.setFontSize(10);
    setTextColor([255, 255, 255]);
    doc.text(`DAY ${dayData.day}`, contentX + 3, contentY + 5);
    
    if (dayData.transport) {
      setTextColor([255, 255, 255]);
      doc.text(`Transport: ${dayData.transport}`, contentX + 35, contentY + 5);
    }
    
    contentY += 25;
    
    // Cities section
    if (dayData.cities && dayData.cities.length > 0) {
      checkPageBreak(30);
      const citiesHeight = 15 + (dayData.cities.length * 6);
      let citiesPos = drawCard(contentX, contentY, maxContentWidth, citiesHeight, [254, 242, 242], colors.danger);
      
      doc.setFontSize(9);
      setTextColor(colors.danger);
      doc.text('DESTINATIONS', citiesPos.contentX, citiesPos.contentY);
      
      dayData.cities.forEach((city, cityIndex) => {
        doc.setFontSize(8);
        setTextColor(colors.dark);
        const cityText = `${city.name}, ${city.country}`;
        doc.text(`• ${cityText}`, citiesPos.contentX + 2, citiesPos.contentY + 8 + (cityIndex * 6));
      });
      
      contentY += citiesHeight + 8;
    }
    
    // Hotels section
    if (dayData.hotels && dayData.hotels.length > 0) {
      checkPageBreak(35);
      const hotelsHeight = 15 + (dayData.hotels.length * 12);
      let hotelsPos = drawCard(contentX, contentY, maxContentWidth, hotelsHeight, [240, 253, 250], colors.secondary);
      
      doc.setFontSize(9);
      setTextColor(colors.secondary);
      doc.text('ACCOMMODATION', hotelsPos.contentX, hotelsPos.contentY);
      
      dayData.hotels.forEach((hotel, hotelIndex) => {
        doc.setFontSize(8);
        setTextColor(colors.dark);
        doc.text(`• ${hotel.name}`, hotelsPos.contentX + 2, hotelsPos.contentY + 8 + (hotelIndex * 12));
        doc.text(`  Rs. ${hotel.cost_per_night}/night`, hotelsPos.contentX + 4, hotelsPos.contentY + 14 + (hotelIndex * 12));
        
        if (hotel.meals_included) {
          setTextColor(colors.secondary);
          doc.text('  * Meals included', hotelsPos.contentX + 4, hotelsPos.contentY + 20 + (hotelIndex * 12));
        }
      });
      
      contentY += hotelsHeight + 8;
    }
    
    // Activities section
    if (dayData.activities && dayData.activities.length > 0) {
      checkPageBreak(35);
      const activitiesHeight = 15 + (dayData.activities.length * 15);
      let activitiesPos = drawCard(contentX, contentY, maxContentWidth, activitiesHeight, [255, 251, 235], colors.accent);
      
      doc.setFontSize(9);
      setTextColor(colors.accent);
      doc.text('ACTIVITIES', activitiesPos.contentX, activitiesPos.contentY);
      
      dayData.activities.forEach((activity, actIndex) => {
        doc.setFontSize(8);
        setTextColor(colors.dark);
        doc.text(`• ${activity.name}`, activitiesPos.contentX + 2, activitiesPos.contentY + 8 + (actIndex * 15));
        doc.text(`  Rs. ${activity.cost} • ${activity.duration_hours} hours`, activitiesPos.contentX + 4, activitiesPos.contentY + 14 + (actIndex * 15));
        
        if (activity.category) {
          setTextColor(colors.gray);
          doc.text(`  Category: ${activity.category}`, activitiesPos.contentX + 4, activitiesPos.contentY + 20 + (actIndex * 15));
        }
      });
      
      contentY += activitiesHeight + 8;
    }
    
    // Move to next day position
    yPosition = Math.max(contentY + 10, yPosition + 40);
    
    // Draw connecting line to next day (if not last day)
    if (dayIndex < itinerary.length - 1) {
      drawConnectingLine(yPosition - 35, yPosition - 10);
    }
  });
  
  // End point
  yPosition += 15;
  drawConnectingLine(yPosition - 25, yPosition - 5);
  drawRoadElement(centerX, yPosition, 'end', 8, colors.danger);
  
  yPosition += 20;
  
  // Footer
  checkPageBreak(25);
  
  setFillColor(colors.lightGray);
  doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
  
  doc.setFontSize(8);
  setTextColor(colors.gray);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, pageHeight - 8);
  doc.text('Travel Roadmap & Itinerary', pageWidth - margin - 50, pageHeight - 8);
  
  // Add page numbers
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    setTextColor(colors.gray);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 15, 15);
  }
  
  // Save the PDF
  const fileName = `${trip.trip?.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'Travel'}_Roadmap.pdf`;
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
  const [showProfileModal, setShowProfileModal] = useState(false);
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
  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
    // Also update localStorage to keep it in sync
    localStorage.setItem('userData', JSON.stringify(updatedUser));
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
          onClick={() => setShowProfileModal(true)}
          className={styles.profileButton}
          title="Manage your profile"
        >
          <User className={styles.iconSmall} />
          <span className={styles.buttonText}>Profile</span>
        </button>
        <button
          onClick={() => router.push('/create-trip')}
          className={styles.createTripButton}
        >
          <Plus className={styles.iconSmall} />
          <span className={styles.buttonText}>Create Custom Trip</span>
        </button>
        <button 
          onClick={handleLogout}
          className={styles.logoutButton}
        >
          <span className={styles.buttonText}>Logout</span>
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
      {showProfileModal && (
  <UserProfilePopup
    isOpen={showProfileModal}
    onClose={() => setShowProfileModal(false)}
    user={user}
    onUpdateProfile={handleUserUpdate}
  />
)}
    </div>
  );
}