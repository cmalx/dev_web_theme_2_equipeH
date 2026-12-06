import { useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";

const API_URL = "http://localhost:3000/shopping-lists";

function ShoppingLists() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isShared, setIsShared] = useState(false);
  const [newItems, setNewItems] = useState({});
  const [listToDelete, setListToDelete] = useState(null);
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

      const newList = await response.json();

      setLists((prev) => [{ ...newList, ShoppingListItems: [] }, ...prev]);

      setName("");
      setDescription("");
      setIsShared(false);
      fetchLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteList = async () => {
    if (!listToDelete) return;
    setError("");

    try {
      const response = await fetch(`${API_URL}/${listToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Impossible de supprimer la liste");

      setListToDelete(null);
      fetchLists();
    } catch (err) {
      setError(err.message);
      setListToDelete(null);
    }
  };

  const handleItemInputChange = (listId, field, value) => {
    setNewItems((prev) => ({
      ...prev,
      [listId]: {
        ...prev[listId],
        [field]: value,
      },
    }));
  };

  const handleAddItem = async (e, listId) => {
    e.preventDefault();
    setError("");

    const itemData = newItems[listId] || {};
    if (!itemData.name) return;

    try {
      const response = await fetch(`${API_URL}/${listId}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: itemData.name,
          quantity: Number(itemData.quantity) || 1,
          unit: itemData.unit || "",
        }),
      });

      if (!response.ok) throw new Error("Impossible d'ajouter l'article");

      setNewItems((prev) => ({
        ...prev,
        [listId]: { name: "", quantity: 1, unit: "" },
      }));
      fetchLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleItem = async (listId, item) => {
    try {
      const response = await fetch(`${API_URL}/${listId}/items/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ checked: !item.checked }),
      });

      if (!response.ok) throw new Error("Impossible de modifier l'article");
      fetchLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteItem = async (listId, itemId) => {
    try {
      const response = await fetch(`${API_URL}/${listId}/items/${itemId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Impossible de supprimer l'article");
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
          lists.map((list) => {
            const itemForm = newItems[list.id] || { name: "", quantity: 1, unit: "" };
            return (
              <div
                key={list.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "15px",
                  marginBottom: "15px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2>
                    {list.name} {list.isShared && <small>(Partagée)</small>}
                  </h2>
                  <button
                    onClick={() => setListToDelete(list)}
                    style={{ backgroundColor: "#d9534f", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}
                  >
                    Supprimer la liste
                  </button>
                </div>

                {list.description && <p>{list.description}</p>}

                <ul style={{ listStyle: "none", padding: 0 }}>
                  {(list.ShoppingListItems || []).map((item) => (
                    <li
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "6px",
                      }}
                    >
                      <label style={{ textDecoration: item.checked ? "line-through" : "none" }}>
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleToggleItem(list.id, item)}
                        />
                        {" "}{item.name} ({item.quantity} {item.unit || ""})
                      </label>
                      <button onClick={() => handleDeleteItem(list.id, item.id)}>
                        X
                      </button>
                    </li>
                  ))}
                </ul>

                <form onSubmit={(e) => handleAddItem(e, list.id)} style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                  <input
                    type="text"
                    placeholder="Article"
                    value={itemForm.name || ""}
                    onChange={(e) => handleItemInputChange(list.id, "name", e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="Qté"
                    value={itemForm.quantity || 1}
                    onChange={(e) => handleItemInputChange(list.id, "quantity", e.target.value)}
                    style={{ width: "70px" }}
                  />
                  <input
                    type="text"
                    placeholder="Unité (kg, L...)"
                    value={itemForm.unit || ""}
                    onChange={(e) => handleItemInputChange(list.id, "unit", e.target.value)}
                    style={{ width: "110px" }}
                  />
                  <button type="submit">Ajouter</button>
                </form>
              </div>
            );
          })
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(listToDelete)}
        title="Supprimer la liste"
        message={`Voulez-vous vraiment supprimer la liste "${listToDelete?.name}" ?`}
        onConfirm={handleDeleteList}
        onCancel={() => setListToDelete(null)}
      />
    </div>
  );
}

export default ShoppingLists;