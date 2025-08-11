import { useEffect, useState } from "react";

type Trip = {
  id: number;
  title: string;
  base_cost: number;
  is_live: boolean;
};

export default function LiveTripsComponent() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(null);
  const [profitMargin, setProfitMargin] = useState<number>(0);
  const [managerContact, setManagerContact] = useState("");
  const [startDate, setStartDate] = useState("");
  const [baseCost, setBaseCost] = useState(0);

  // Fetch trips where is_live = false
  useEffect(() => {
    async function fetchTrips() {
      try {
        const res = await fetch("/api/trips?is_live=false");
        const data = await res.json();
        setTrips(data);
      } catch {
        alert("Failed to load trips");
      }
    }
    fetchTrips();
  }, []);

  // Listen for trip additions from other components
  useEffect(() => {
    const handleTripAdded = () => {
      console.log("Trip added, refetching...");
      fetch("/api/trips?is_live=false")
        .then(res => res.json())
        .then(setTrips)
        .catch(() => alert("Failed to refresh trips"));
    };

    window.addEventListener('tripAdded', handleTripAdded);
    return () => {
      window.removeEventListener('tripAdded', handleTripAdded);
    };
  }, []);

  // Update base cost when selected trip changes
  useEffect(() => {
    const trip = trips.find((t) => t.id === selectedTripId);
    setBaseCost(trip?.base_cost || 0);
  }, [selectedTripId, trips]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTripId) {
      alert("Please select a trip");
      return;
    }
    if (profitMargin < 0) {
      alert("Profit margin cannot be negative");
      return;
    }
    if (!managerContact.trim()) {
      alert("Please enter manager contact");
      return;
    }
    if (!startDate) {
      alert("Please select a start date");
      return;
    }

    const finalCost = baseCost + profitMargin;

    fetch("/api/live_trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trip_id: selectedTripId,
        profit_margin: profitMargin,
        final_cost: finalCost,
        manager_contact: managerContact,
        start_date: startDate,
        is_active: true,
        created_by: 1, // TODO: set admin id dynamically
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          alert("Live trip created!");
          // Optionally update trips list to remove the live one
          setTrips(trips.filter((t) => t.id !== selectedTripId));
          setSelectedTripId(null);
          setProfitMargin(0);
          setManagerContact("");
          setStartDate("");
        } else {
          const errorData = await res.json();
          alert("Failed to create live trip: " + errorData.message || "");
        }
      })
      .catch(() => alert("Network error"));
  }

  const formStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "15px",
    maxWidth: "500px",
    marginBottom: "30px",
  };

  const inputStyle = {
    padding: "8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
  };

  const buttonStyle = {
    padding: "12px 24px",
    backgroundColor: "#6f42c1",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  };

  const costDisplayStyle = {
    backgroundColor: "#e9ecef",
    padding: "15px",
    borderRadius: "5px",
    marginBottom: "20px",
  };

  return (
    <div>
      <h2>Make Trip Live</h2>

      <form onSubmit={handleSubmit} style={formStyle}>
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Select Trip:
          </label>
          <select
            style={inputStyle}
            value={selectedTripId ?? ""}
            onChange={(e) =>
              setSelectedTripId(e.target.value ? parseInt(e.target.value) : null)
            }
            required
          >
            <option value="">-- Select a trip --</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.title} (Base Cost: ${trip.base_cost.toFixed(2)})
              </option>
            ))}
          </select>
          {trips.length === 0 && (
            <p style={{ color: "#666", fontSize: "14px", marginTop: "5px" }}>
              No trips available. Add some trips first to make them live.
            </p>
          )}
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Start Date:
          </label>
          <input
            style={inputStyle}
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Profit Margin:
          </label>
          <input
            style={inputStyle}
            type="number"
            step="0.01"
            min="0"
            value={profitMargin}
            onChange={(e) => setProfitMargin(parseFloat(e.target.value) || 0)}
            required
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Manager Contact:
          </label>
          <input
            style={inputStyle}
            type="text"
            value={managerContact}
            onChange={(e) => setManagerContact(e.target.value)}
            required
            placeholder="Email or phone number"
          />
        </div>

        {selectedTripId && (
          <div style={costDisplayStyle}>
            <div style={{ marginBottom: "10px" }}>
              <strong>Base Cost: </strong>${baseCost.toFixed(2)}
            </div>
            <div style={{ marginBottom: "10px" }}>
              <strong>Profit Margin: </strong>${profitMargin.toFixed(2)}
            </div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: "#6f42c1" }}>
              <strong>Final Cost: </strong>${(baseCost + profitMargin).toFixed(2)}
            </div>
            {startDate && (
              <div style={{ marginTop: "10px", fontSize: "14px", color: "#666" }}>
                <strong>Start Date: </strong>{new Date(startDate).toLocaleString()}
              </div>
            )}
          </div>
        )}

        <button type="submit" style={buttonStyle} disabled={!selectedTripId}>
          Make Live
        </button>
      </form>

      {/* Display available trips */}
      <div style={{ marginTop: "40px" }}>
        <h3>Available Trips ({trips.length})</h3>
        {trips.length > 0 ? (
          <div style={{ display: "grid", gap: "15px", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
            {trips.map((trip) => (
              <div
                key={trip.id}
                style={{
                  padding: "15px",
                  border: selectedTripId === trip.id ? "2px solid #6f42c1" : "1px solid #ddd",
                  borderRadius: "5px",
                  backgroundColor: selectedTripId === trip.id ? "#f8f7ff" : "#f9f9f9",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedTripId(trip.id)}
              >
                <h4 style={{ margin: "0 0 10px 0" }}>{trip.title}</h4>
                <p style={{ margin: "5px 0", color: "#666" }}>
                  Base Cost: ${trip.base_cost.toFixed(2)}
                </p>
                <p style={{ margin: "5px 0", fontSize: "12px", color: "#666" }}>
                  Click to select this trip
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "#666", fontStyle: "italic" }}>
            No trips available to make live. Create some trips first!
          </p>
        )}
      </div>
    </div>
  );
}