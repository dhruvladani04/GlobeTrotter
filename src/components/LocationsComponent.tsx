import { useEffect, useState } from "react";

type City = {
  id: number;
  name: string;
  country: string;
  description?: string | null;
  image_url?: string | null;
};

export default function LocationsComponent() {
  const [city, setCity] = useState({ name: "", country: "", description: "", image_url: "" });
  const [cities, setCities] = useState<City[]>([]);

  // Load cities on mount
  useEffect(() => {
    fetch("/api/cities").then(res => res.json()).then(setCities);
  }, []);

  async function addCity(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(city),
    });
    alert("City added!");
    setCity({ name: "", country: "", description: "", image_url: "" });
    fetch("/api/cities").then(res => res.json()).then(setCities);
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
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  };

  return (
    <div>
      {/* Add City Form */}
      <form onSubmit={addCity} style={formStyle}>
        <h2>Add City</h2>
        <input
          style={inputStyle}
          placeholder="Name"
          value={city.name}
          onChange={e => setCity({ ...city, name: e.target.value })}
          required
        />
        <input
          style={inputStyle}
          placeholder="Country"
          value={city.country}
          onChange={e => setCity({ ...city, country: e.target.value })}
          required
        />
        <textarea
          style={inputStyle}
          placeholder="Description"
          value={city.description}
          onChange={e => setCity({ ...city, description: e.target.value })}
          rows={3}
        />
        <input
          style={inputStyle}
          placeholder="Image URL"
          value={city.image_url}
          onChange={e => setCity({ ...city, image_url: e.target.value })}
        />
        <button type="submit" style={buttonStyle}>Add City</button>
      </form>

      {/* List Cities */}
      <div>
        <h3>All Cities ({cities.length})</h3>
        <div style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {cities.map((c) => (
            <div key={c.id} style={{ 
              padding: "15px", 
              border: "1px solid #ddd", 
              borderRadius: "5px", 
              backgroundColor: "#f9f9f9" 
            }}>
              <h4 style={{ margin: "0 0 10px 0" }}>{c.name}</h4>
              <p style={{ margin: "5px 0", color: "#666" }}>Country: {c.country}</p>
              {c.description && <p style={{ margin: "5px 0", fontSize: "14px" }}>{c.description}</p>}
              {c.image_url && (
                <img 
                  src={c.image_url} 
                  alt={c.name} 
                  style={{ width: "100%", height: "150px", objectFit: "cover", borderRadius: "4px", marginTop: "10px" }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}