import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000/shopping-lists";

function ShoppingLists() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isShared, setIsShared] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchLists = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Erreur lors du chargement des listes");
      const data = await response.json();
      setLists(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleCreateList = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description, isShared }),
      });

      if (!response.ok) throw new Error("Impossible de créer la liste");

      setName("");
      setDescription("");
      setIsShared(false);
      fetchLists();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Mes listes de courses</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleCreateList} style={{ marginBottom: "30px" }}>
        <h3>Créer une liste</h3>
        <div style={{ marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="Nom de la liste"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="Description (facultatif)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label>
            <input
              type="checkbox"
              checked={isShared}
              onChange={(e) => setIsShared(e.target.checked)}
            />
            {" "}Partager cette liste
          </label>
        </div>
        <button type="submit">Créer</button>
      </form>

      <div>
        {lists.length === 0 ? (
          <p>Aucune liste de courses pour le moment.</p>
        ) : (
          lists.map((list) => (
            <div
              key={list.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "15px",
              }}
            >
              <h2>
                {list.name} {list.isShared && <small>(Partagée)</small>}
              </h2>
              {list.description && <p>{list.description}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ShoppingLists;