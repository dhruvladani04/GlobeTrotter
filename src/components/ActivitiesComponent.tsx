import { useEffect, useState, useCallback } from "react";

type City = {
  id: number;
  name: string;
  country: string;
};

type Activity = {
  id: number;
  name: string;
  city_id?: number | null;
  cost?: number | null;
  duration_hours?: number | null;
  category?: string | null;
  description?: string | null;
};

export default function ActivitiesComponent() {
  const [activity, setActivity] = useState({ 
    name: "", 
    city_id: 0, 
    cost: 0, 
    duration_hours: 0, 
    category: "", 
    description: "" 
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const citiesRes = await fetch("/api/cities");
      const citiesData = await citiesRes.json();
      setCities(citiesData);

      const activitiesRes = await fetch("/api/activities");
      const activitiesData = await activitiesRes.json();
      setActivities(activitiesData);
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

  async function addActivity(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(activity),
    });
    alert("Activity added!");
    setActivity({ name: "", city_id: 0, cost: 0, duration_hours: 0, category: "", description: "" });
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
    backgroundColor: "#fd7e14",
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
      {/* Add Activity Form */}
      <form onSubmit={addActivity} style={formStyle}>
        <h2>Add Activity</h2>
        <input
          style={inputStyle}
          placeholder="Name"
          value={activity.name}
          onChange={e => setActivity({ ...activity, name: e.target.value })}
          required
        />
        <select
          style={inputStyle}
          value={activity.city_id}
          onChange={e => setActivity({ ...activity, city_id: Number(e.target.value) })}
          required
        >
          <option value={0} disabled>Select City</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          style={inputStyle}
          type="number"
          step="0.01"
          placeholder="Cost"
          value={activity.cost}
          onChange={e => setActivity({ ...activity, cost: Number(e.target.value) })}
          min={0}
        />
        <input
          style={inputStyle}
          type="number"
          placeholder="Duration (hours)"
          value={activity.duration_hours}
          onChange={e => setActivity({ ...activity, duration_hours: Number(e.target.value) })}
          min={0}
        />
        <input
          style={inputStyle}
          placeholder="Category"
          value={activity.category}
          onChange={e => setActivity({ ...activity, category: e.target.value })}
        />
        <textarea
          style={inputStyle}
          placeholder="Description"
          value={activity.description}
          onChange={e => setActivity({ ...activity, description: e.target.value })}
          rows={3}
        />
        <button type="submit" style={buttonStyle}>Add Activity</button>
      </form>

      {/* List Activities */}
      <div>
        <h3>All Activities ({activities.length})</h3>
        <div style={{ display: "grid", gap: "15px", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))" }}>
          {activities.map((a) => (
            <div key={a.id} style={{ 
              padding: "15px", 
              border: "1px solid #ddd", 
              borderRadius: "5px", 
              backgroundColor: "#f9f9f9" 
            }}>
              <h4 style={{ margin: "0 0 10px 0" }}>{a.name}</h4>
              <p style={{ margin: "5px 0", color: "#666" }}>City: {getCityName(a.city_id)}</p>
              <p style={{ margin: "5px 0" }}>
                <span style={{ fontWeight: "bold" }}>Cost: </span>
                ${a.cost?.toFixed(2) || "N/A"}
              </p>
              <p style={{ margin: "5px 0" }}>
                <span style={{ fontWeight: "bold" }}>Duration: </span>
                {a.duration_hours ? `${a.duration_hours} hours` : "N/A"}
              </p>
              {a.category && (
                <p style={{ margin: "5px 0" }}>
                  <span style={{ fontWeight: "bold" }}>Category: </span>
                  <span style={{ 
                    padding: "2px 8px", 
                    backgroundColor: "#e9ecef", 
                    borderRadius: "12px", 
                    fontSize: "12px" 
                  }}>
                    {a.category}
                  </span>
                </p>
              )}
              {a.description && (
                <p style={{ margin: "10px 0 0 0", fontSize: "14px", fontStyle: "italic" }}>
                  {a.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}