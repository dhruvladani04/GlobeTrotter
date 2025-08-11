import { useEffect, useState, useCallback } from "react";

type City = {
  id: number;
  name: string;
  country: string;
};

type Hotel = {
  id: number;
  name: string;
  city_id?: number | null;
  meals_included?: boolean;
  rooms_available?: number | null;
  cost_per_night?: number | null;
  description?: string | null;
};

export default function HotelsComponent() {
  const [hotel, setHotel] = useState({ 
    name: "", 
    city_id: 0, 
    meals_included: false, 
    rooms_available: 0, 
    cost_per_night: 0, 
    description: "" 
  });
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const citiesRes = await fetch("/api/cities");
      const citiesData = await citiesRes.json();
      setCities(citiesData);

      const hotelsRes = await fetch("/api/hotels");
      const hotelsData = await hotelsRes.json();
      setHotels(hotelsData);
    } catch (e) {
      alert("Failed to load data");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for data updates from other components
  useEffect(() => {
    const handleDataUpdate = () => {
      fetchData();
    };
    window.addEventListener('dataUpdated', handleDataUpdate);
    return () => {
      window.removeEventListener('dataUpdated', handleDataUpdate);
    };
  }, [fetchData]);

  async function addHotel(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/hotels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hotel),
    });
    alert("Hotel added!");
    setHotel({ name: "", city_id: 0, meals_included: false, rooms_available: 0, cost_per_night: 0, description: "" });
    fetchData();
    window.dispatchEvent(new CustomEvent('dataUpdated'));
  }

  const formStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "10px",
    maxWidth: "500px",
    marginBottom: "30px",
  };

  const inputStyle = {
    padding: "8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
  };

  const buttonStyle = {
    padding: "10px 20px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  };

  const getCityName = (cityId?: number | null) => {
    if (!cityId) return "N/A";
    const city = cities.find(c => c.id === cityId);
    return city ? city.name : "Unknown";
  };

  return (
    <div>
      {/* Add Hotel Form */}
      <form onSubmit={addHotel} style={formStyle}>
        <h2>Add Hotel</h2>
        <input
          style={inputStyle}
          placeholder="Name"
          value={hotel.name}
          onChange={e => setHotel({ ...hotel, name: e.target.value })}
          required
        />
        <select
          style={inputStyle}
          value={hotel.city_id}
          onChange={e => setHotel({ ...hotel, city_id: Number(e.target.value) })}
          required
        >
          <option value={0} disabled>Select City</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input
            type="checkbox"
            checked={hotel.meals_included}
            onChange={e => setHotel({ ...hotel, meals_included: e.target.checked })}
          />
          Meals Included
        </label>
        <input
          style={inputStyle}
          type="number"
          placeholder="Rooms Available"
          value={hotel.rooms_available}
          onChange={e => setHotel({ ...hotel, rooms_available: Number(e.target.value) })}
          required
          min={0}
        />
        <input
          style={inputStyle}
          type="number"
          step="0.01"
          placeholder="Cost Per Night"
          value={hotel.cost_per_night}
          onChange={e => setHotel({ ...hotel, cost_per_night: Number(e.target.value) })}
          required
          min={0}
        />
        <textarea
          style={inputStyle}
          placeholder="Description"
          value={hotel.description}
          onChange={e => setHotel({ ...hotel, description: e.target.value })}
          rows={3}
        />
        <button type="submit" style={buttonStyle}>Add Hotel</button>
      </form>

      {/* List Hotels */}
      <div>
        <h3>All Hotels ({hotels.length})</h3>
        <div style={{ display: "grid", gap: "15px", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))" }}>
          {hotels.map((h) => (
            <div key={h.id} style={{ 
              padding: "15px", 
              border: "1px solid #ddd", 
              borderRadius: "5px", 
              backgroundColor: "#f9f9f9" 
            }}>
              <h4 style={{ margin: "0 0 10px 0" }}>{h.name}</h4>
              <p style={{ margin: "5px 0", color: "#666" }}>City: {getCityName(h.city_id)}</p>
              <p style={{ margin: "5px 0" }}>
                <span style={{ fontWeight: "bold" }}>Meals: </span>
                <span style={{ color: h.meals_included ? "#28a745" : "#dc3545" }}>
                  {h.meals_included ? "Included" : "Not Included"}
                </span>
              </p>
              <p style={{ margin: "5px 0" }}>
                <span style={{ fontWeight: "bold" }}>Rooms: </span>{h.rooms_available || "N/A"}
              </p>
              <p style={{ margin: "5px 0" }}>
                <span style={{ fontWeight: "bold" }}>Cost/Night: </span>
                ${h.cost_per_night?.toFixed(2) || "N/A"}
              </p>
              {h.description && (
                <p style={{ margin: "10px 0 0 0", fontSize: "14px", fontStyle: "italic" }}>
                  {h.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}