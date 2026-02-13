import { useEffect, useState } from "react";

function App() {
  const [stores, setStores] = useState([]);
  const [storeName, setStoreName] = useState("");

  const fetchStores = async () => {
    try {
      const res = await fetch("http://localhost:4000/stores");
      const data = await res.json();
      setStores(data);
    } catch (err) {
      console.error("API ERROR:", err);
    }
  };

  /* AUTO REFRESH */
  useEffect(() => {
    fetchStores();

    const interval = setInterval(fetchStores, 5000);

    return () => clearInterval(interval);
  }, []);

  const createStore = async () => {
    if (!storeName) return alert("Enter store name");

    await fetch("http://localhost:4000/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: storeName })
    });

    setStoreName("");
    fetchStores();
  };

  const deleteStore = async (name) => {
    await fetch(`http://localhost:4000/stores/${name}`, {
      method: "DELETE"
    });

    fetchStores();
  };

  return (
    <div style={{
      padding: 40,
      fontFamily: "system-ui",
      backgroundColor: "#0f172a",
      minHeight: "100vh",
      color: "white"
    }}>
      <h1 style={{ marginBottom: 30 }}>
        🛍 Urumi Store Dashboard
      </h1>

      <div style={{
        display: "flex",
        gap: 10,
        marginBottom: 30
      }}>
        <input
          placeholder="Enter store name"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          style={{
            padding: 10,
            borderRadius: 8,
            border: "none",
            width: 250
          }}
        />

        <button
          onClick={createStore}
          style={{
            padding: "10px 20px",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#22c55e",
            color: "black",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Create Store
        </button>
      </div>

      <h2 style={{ marginBottom: 20 }}>Provisioned Stores</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        gap: 20
      }}>
        {stores.map(store => (
          <div
            key={store.name}
            style={{
              backgroundColor: "#1e293b",
              padding: 20,
              borderRadius: 12,
              boxShadow: "0 10px 20px rgba(0,0,0,0.3)",
              transition: "0.2s"
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.transform = "scale(1.02)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.transform = "scale(1)")
            }
          >
            <h3>{store.name}</h3>

            <div style={{
              margin: "10px 0",
              fontWeight: "bold",
              color:
                store.status === "Ready"
                  ? "#22c55e"
                  : store.status === "Provisioning"
                  ? "#f59e0b"
                  : "#ef4444"
            }}>
              {store.status === "Provisioning"
                ? "⏳ Provisioning..."
                : `● ${store.status}`}
            </div>

            <div style={{ fontSize: 12, opacity: 0.7 }}>
              Created: {new Date(store.createdAt).toLocaleString()}
            </div>

            <div style={{ margin: "10px 0" }}>
              <a
                href={store.url}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#38bdf8" }}
              >
                {store.url}
              </a>
            </div>

            <button
              onClick={() => deleteStore(store.name)}
              style={{
                padding: "8px 15px",
                borderRadius: 8,
                border: "none",
                backgroundColor: "#ef4444",
                color: "white",
                cursor: "pointer"
              }}
            >
              Delete Store
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
