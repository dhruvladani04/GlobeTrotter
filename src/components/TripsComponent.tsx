import { useEffect, useState, useCallback } from "react";

type City = { id: number; name: string };
type Hotel = { id: number; name: string; city_id?: number; cost_per_night?: number };
type Activity = { id: number; name: string; city_id?: number; cost?: number };
type Trip = {
  id: number;
  title: string;
  home_location: string;
  total_days: number;
  estimated_budget: number;
  travel_cost: number;
  base_cost: number;
  cities_sequence: string;
  hotels_sequence: string;
  activities_sequence: string;
  transport_sequence: string;
  is_live: boolean;
  created_by: number;
  created_at?: string;
};

const transportOptions = ["Flight", "Train", "Bus", "Taxi"];

export default function TripsComponent() {
  const [numDays, setNumDays] = useState(1);
  const [cities, setCities] = useState<City[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);

  // State for each day's selections
  const [tripDays, setTripDays] = useState<
    {
      city: number | null;
      hotels: number[];
      activities: number[];
      transport: string[];
    }[]
  >([{ city: null, hotels: [], activities: [], transport: [] }]);

  const [title, setTitle] = useState("");
  const [homeLocation, setHomeLocation] = useState("");
  const [travelCost, setTravelCost] = useState<number>(0);

  // Wrap data fetching in useCallback to prevent re-creation on every render
  const fetchData = useCallback(async () => {
    try {
      const citiesRes = await fetch("/api/cities");
      const citiesData = await citiesRes.json();
      setCities(citiesData);

      const hotelsRes = await fetch("/api/hotels");
      const hotelsData = await hotelsRes.json();
      setHotels(hotelsData);

      const activitiesRes = await fetch("/api/activities");
      const activitiesData = await activitiesRes.json();
      setActivities(activitiesData);

      const tripsRes = await fetch("/api/trips");
      const tripsData = await tripsRes.json();
      // Filter to only show non-live trips
      setTrips(tripsData.filter((trip: Trip) => !trip.is_live));
    } catch (e) {
      alert("Failed to load dropdown data");
    }
  }, []);

  // Effect for the initial data load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Effect to listen for custom 'dataUpdated' event from other components
  useEffect(() => {
    const handleDataUpdate = () => {
      console.log("Data update detected, refetching...");
      fetchData();
    };

    const handleTripAdded = () => {
      console.log("Trip added, refetching...");
      fetchData();
    };

    window.addEventListener('dataUpdated', handleDataUpdate);
    window.addEventListener('tripAdded', handleTripAdded);

    // Cleanup: remove the event listeners when the component unmounts
    return () => {
      window.removeEventListener('dataUpdated', handleDataUpdate);
      window.removeEventListener('tripAdded', handleTripAdded);
    };
  }, [fetchData]);

  // Adjust days array on numDays change
  useEffect(() => {
    setTripDays((old) => {
      const newDays = [...old];
      while (newDays.length < numDays) {
        newDays.push({ city: null, hotels: [], activities: [], transport: [] });
      }
      while (newDays.length > numDays) {
        newDays.pop();
      }
      return newDays;
    });
  }, [numDays]);

  function calculateBaseCost() {
    let totalHotelCost = 0;
    let totalActivityCost = 0;

    tripDays.forEach((day) => {
      day.hotels.forEach((hId) => {
        const hotel = hotels.find((h) => h.id === hId);
        if (hotel?.cost_per_night) totalHotelCost += hotel.cost_per_night;
      });
      day.activities.forEach((aId) => {
        const activity = activities.find((a) => a.id === aId);
        if (activity?.cost) totalActivityCost += activity.cost;
      });
    });

    return totalHotelCost + totalActivityCost + travelCost;
  }

  // Update day field helper
  function updateDayField(
    dayIndex: number,
    field: "city" | "hotels" | "activities" | "transport",
    value: any
  ) {
    const newDays = [...tripDays];
    newDays[dayIndex] = { ...newDays[dayIndex], [field]: value };
    setTripDays(newDays);
  }

  // Validate all fields filled
  function validate() {
    if (!title.trim()) {
      alert("Please enter the trip title");
      return false;
    }
    if (!homeLocation.trim()) {
      alert("Please enter the home location");
      return false;
    }
    if (!numDays || numDays < 1) {
      alert("Number of days must be at least 1");
      return false;
    }
    for (let i = 0; i < tripDays.length; i++) {
      const day = tripDays[i];
      if (!day.city) {
        alert(`Please select city for day ${i + 1}`);
        return false;
      }
      if (day.hotels.length === 0) {
        alert(`Please select at least one hotel for day ${i + 1}`);
        return false;
      }
      if (day.activities.length === 0) {
        alert(`Please select at least one activity for day ${i + 1}`);
        return false;
      }
      if (day.transport.length === 0) {
        alert(`Please select at least one transport option for day ${i + 1}`);
        return false;
      }
    }
    if (travelCost < 0) {
      alert("Travel cost cannot be negative");
      return false;
    }
    return true;
  }

  function handleSubmit() {
    if (!validate()) return;

    // Format sequences
    const cities_sequence = tripDays.map((d) => d.city).join(":");
    const hotels_sequence = tripDays.map((d) => d.hotels.join(",")).join(":");
    const activities_sequence = tripDays.map((d) => d.activities.join(",")).join(":");
    const transport_sequence = tripDays.map((d) => d.transport.join(",")).join(":");

    const estimated_budget = calculateBaseCost() - travelCost;

    const data = {
      title,
      home_location: homeLocation,
      total_days: numDays,
      estimated_budget,
      travel_cost: travelCost,
      base_cost: calculateBaseCost(),
      cities_sequence,
      hotels_sequence,
      activities_sequence,
      transport_sequence,
      is_live: false,
      created_by: 1, // TODO: dynamically set admin id
    };

    fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((res) => {
        if (res.ok) {
          alert("Trip added successfully!");
          window.dispatchEvent(new CustomEvent('tripAdded'));
          // Reset form
          setTitle("");
          setHomeLocation("");
          setNumDays(1);
          setTravelCost(0);
          setTripDays([{ city: null, hotels: [], activities: [], transport: [] }]);
        } else {
          alert("Error adding trip");
        }
      })
      .catch(() => alert("Network error"));
  }

  // Helper function to get city name by ID
  const getCityName = (cityId: number) => {
    const city = cities.find(c => c.id === cityId);
    return city ? city.name : 'Unknown City';
  };

  // Helper function to get hotel names by IDs
  const getHotelNames = (hotelIds: number[]) => {
    return hotelIds.map(id => {
      const hotel = hotels.find(h => h.id === id);
      return hotel ? hotel.name : 'Unknown Hotel';
    });
  };

  // Helper function to get activity names by IDs
  const getActivityNames = (activityIds: number[]) => {
    return activityIds.map(id => {
      const activity = activities.find(a => a.id === id);
      return activity ? activity.name : 'Unknown Activity';
    });
  };

  // Helper function to parse sequences
  const parseSequence = (sequence: string, type: 'cities' | 'hotels' | 'activities' | 'transport') => {
    if (!sequence) return [];
    
    return sequence.split(':').map((dayData, dayIndex) => {
      if (type === 'cities') {
        return dayData ? parseInt(dayData) : null;
      } else if (type === 'transport') {
        return dayData ? dayData.split(',') : [];
      } else {
        return dayData ? dayData.split(',').map(id => parseInt(id)) : [];
      }
    });
  };

  const formStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "15px",
    maxWidth: "600px",
    marginBottom: "30px",
  };

  const inputStyle = {
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
  };

  const dayStyle = {
    marginBottom: "20px",
    border: "1px solid #ddd",
    padding: "15px",
    borderRadius: "5px",
    backgroundColor: "#f8f9fa",
  };

  const buttonStyle = {
    padding: "12px 24px",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold",
    fontSize: "14px",
  };

  const selectStyle = {
    ...inputStyle,
    height: "100px",
  };

  const tripCardStyle = {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "20px",
    marginBottom: "20px",
    backgroundColor: "#f8f9fa",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  };

  const tripHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
    paddingBottom: "10px",
    borderBottom: "2px solid #dee2e6",
  };

  const tripDayStyle = {
    backgroundColor: "white",
    border: "1px solid #dee2e6",
    borderRadius: "5px",
    padding: "15px",
    marginBottom: "10px",
  };

  return (
    <div>
      <h2>Add Trip</h2>

      <div style={formStyle}>
        <div>
          <label style={labelStyle}>Trip Title:</label>
          <input
            style={inputStyle}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter trip title"
          />
        </div>

        <div>
          <label style={labelStyle}>Home Location:</label>
          <input
            style={inputStyle}
            required
            value={homeLocation}
            onChange={(e) => setHomeLocation(e.target.value)}
            placeholder="Enter home location"
          />
        </div>

        <div>
          <label style={labelStyle}>Number of Days:</label>
          <input
            style={inputStyle}
            type="number"
            min={1}
            value={numDays}
            onChange={(e) => setNumDays(parseInt(e.target.value) || 1)}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Travel Cost ($):</label>
          <input
            style={inputStyle}
            type="number"
            step="0.01"
            min={0}
            value={travelCost}
            onChange={(e) => setTravelCost(parseFloat(e.target.value) || 0)}
            required
            placeholder="0.00"
          />
        </div>

        <hr style={{ margin: "20px 0", border: "none", borderTop: "2px solid #ddd" }} />

        <h3 style={{ margin: "0 0 20px 0", color: "#dc3545" }}>Daily Itinerary</h3>

        {tripDays.map((day, i) => (
          <div key={i} style={dayStyle}>
            <h4 style={{ margin: "0 0 15px 0", color: "#495057" }}>Day {i + 1}</h4>

            <div style={{ marginBottom: "15px" }}>
              <label style={labelStyle}>City:</label>
              <select
                style={inputStyle}
                value={day.city ?? ""}
                onChange={(e) =>
                  updateDayField(i, "city", e.target.value ? parseInt(e.target.value) : null)
                }
                required
              >
                <option value="">Select City</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={labelStyle}>Hotels (Hold Ctrl/Cmd to select multiple):</label>
              <select
                style={selectStyle}
                multiple
                value={day.hotels.map(String)}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions);
                  const vals = options.map((o) => parseInt(o.value));
                  updateDayField(i, "hotels", vals);
                }}
                required
              >
                {hotels
                  .filter((h) => h.city_id === day.city)
                  .map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} (${h.cost_per_night?.toFixed(2) ?? "N/A"})
                    </option>
                  ))}
              </select>
              {day.city && hotels.filter((h) => h.city_id === day.city).length === 0 && (
                <p style={{ color: "#dc3545", fontSize: "12px", margin: "5px 0 0 0" }}>
                  No hotels available for selected city
                </p>
              )}
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={labelStyle}>Activities (Hold Ctrl/Cmd to select multiple):</label>
              <select
                style={selectStyle}
                multiple
                value={day.activities.map(String)}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions);
                  const vals = options.map((o) => parseInt(o.value));
                  updateDayField(i, "activities", vals);
                }}
                required
              >
                {activities
                  .filter((a) => a.city_id === day.city)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} (${a.cost?.toFixed(2) ?? "N/A"})
                    </option>
                  ))}
              </select>
              {day.city && activities.filter((a) => a.city_id === day.city).length === 0 && (
                <p style={{ color: "#dc3545", fontSize: "12px", margin: "5px 0 0 0" }}>
                  No activities available for selected city
                </p>
              )}
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label style={labelStyle}>Transport Options (Hold Ctrl/Cmd to select multiple):</label>
              <select
                style={{ ...inputStyle, height: "80px" }}
                multiple
                value={day.transport}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions);
                  const vals = options.map((o) => o.value);
                  updateDayField(i, "transport", vals);
                }}
                required
              >
                {transportOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        <hr style={{ margin: "20px 0", border: "none", borderTop: "2px solid #ddd" }} />
        
        <div style={{ 
          backgroundColor: "#e9ecef", 
          padding: "20px", 
          borderRadius: "8px", 
          marginBottom: "20px",
          border: "1px solid #dee2e6" 
        }}>
          <h4 style={{ margin: "0 0 15px 0", color: "#495057" }}>Cost Summary</h4>
          <div style={{ marginBottom: "10px", fontSize: "16px" }}>
            <strong>Estimated Budget (Hotels + Activities): </strong>
            <span style={{ color: "#28a745", fontWeight: "bold" }}>
              ${(calculateBaseCost() - travelCost).toFixed(2)}
            </span>
          </div>
          <div style={{ fontSize: "16px" }}>
            <strong>Total Base Cost (Including Travel): </strong>
            <span style={{ color: "#dc3545", fontWeight: "bold", fontSize: "18px" }}>
              ${calculateBaseCost().toFixed(2)}
            </span>
          </div>
        </div>

        <button type="button" style={buttonStyle} onClick={handleSubmit}>
          Add Trip
        </button>
      </div>

      {/* Non-Live Trips Display */}
      <div style={{ marginTop: "50px" }}>
        <hr style={{ margin: "30px 0", border: "none", borderTop: "3px solid #dc3545" }} />
        <h2 style={{ color: "#dc3545", marginBottom: "30px" }}>Non-Live Trips</h2>
        
        {trips.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "40px",
            backgroundColor: "#f8f9fa",
            border: "1px solid #dee2e6",
            borderRadius: "8px",
            color: "#6c757d"
          }}>
            <h4 style={{ margin: "0 0 10px 0" }}>No trips found</h4>
            <p style={{ margin: "0" }}>Add your first trip using the form above!</p>
          </div>
        ) : (
          trips.map((trip) => {
            const citiesSeq = parseSequence(trip.cities_sequence, 'cities') as (number | null)[];
            const hotelsSeq = parseSequence(trip.hotels_sequence, 'hotels') as number[][];
            const activitiesSeq = parseSequence(trip.activities_sequence, 'activities') as number[][];
            const transportSeq = parseSequence(trip.transport_sequence, 'transport') as string[][];

            return (
              <div key={trip.id} style={tripCardStyle}>
                <div style={tripHeaderStyle}>
                  <div>
                    <h3 style={{ margin: "0 0 5px 0", color: "#dc3545" }}>{trip.title}</h3>
                    <p style={{ margin: "0", color: "#6c757d" }}>
                      From: <strong>{trip.home_location}</strong> • {trip.total_days} days
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "14px", color: "#6c757d", marginBottom: "5px" }}>
                      Budget: ${trip.estimated_budget.toFixed(2)}
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: "bold", color: "#28a745" }}>
                      Total: ${trip.base_cost.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <h4 style={{ margin: "0 0 15px 0", color: "#495057" }}>Itinerary</h4>
                  {citiesSeq.map((cityId, dayIndex) => (
                    <div key={dayIndex} style={tripDayStyle}>
                      <h5 style={{ margin: "0 0 10px 0", color: "#495057" }}>
                        Day {dayIndex + 1}: {cityId ? getCityName(cityId) : 'No City Selected'}
                      </h5>
                      
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "15px" }}>
                        <div>
                          <strong style={{ color: "#6c757d", fontSize: "14px" }}>Hotels:</strong>
                          <div style={{ fontSize: "13px", marginTop: "3px" }}>
                            {hotelsSeq[dayIndex]?.length > 0 
                              ? getHotelNames(hotelsSeq[dayIndex]).join(', ')
                              : 'None selected'
                            }
                          </div>
                        </div>
                        
                        <div>
                          <strong style={{ color: "#6c757d", fontSize: "14px" }}>Activities:</strong>
                          <div style={{ fontSize: "13px", marginTop: "3px" }}>
                            {activitiesSeq[dayIndex]?.length > 0 
                              ? getActivityNames(activitiesSeq[dayIndex]).join(', ')
                              : 'None selected'
                            }
                          </div>
                        </div>
                        
                        <div>
                          <strong style={{ color: "#6c757d", fontSize: "14px" }}>Transport:</strong>
                          <div style={{ fontSize: "13px", marginTop: "3px" }}>
                            {transportSeq[dayIndex]?.length > 0 
                              ? transportSeq[dayIndex].join(', ')
                              : 'None selected'
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center",
                  paddingTop: "15px",
                  borderTop: "1px solid #dee2e6",
                  fontSize: "14px",
                  color: "#6c757d"
                }}>
                  <span>Trip ID: {trip.id}</span>
                  <span>Status: Not Live</span>
                  {trip.created_at && (
                    <span>Created: {new Date(trip.created_at).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}