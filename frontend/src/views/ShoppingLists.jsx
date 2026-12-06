import { useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";
import { useAuth } from "./AuthContext";

const API_URL = "http://localhost:3000/shopping-lists";

function ShoppingLists() {
  const { user } = useAuth();
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isShared, setIsShared] = useState(false);
  const [newItems, setNewItems] = useState({});
  const [editingListId, setEditingListId] = useState(null);
  const [listDraft, setListDraft] = useState({ name: "", description: "", isShared: false });
  const [editingItem, setEditingItem] = useState(null);
  const [itemDraft, setItemDraft] = useState({ name: "", quantity: 1, unit: "" });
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

  const handleUpdateList = async (e, listId) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_URL}/${listId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(listDraft),
      });

      if (!response.ok) throw new Error("Impossible de modifier la liste");

      setEditingListId(null);
      fetchLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateItem = async (e, listId, itemId) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_URL}/${listId}/items/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...itemDraft,
          quantity: Number(itemDraft.quantity),
        }),
      });

      if (!response.ok) throw new Error("Impossible de modifier l'article");

      setEditingItem(null);
      fetchLists();
    } catch (err) {
      setError(err.message);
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
            const isOwner = list.UserId === user?.id;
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
                  {editingListId === list.id ? (
                    <form
                      onSubmit={(e) => handleUpdateList(e, list.id)}
                      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}
                    >
                      <input
                        type="text"
                        aria-label="Nom de la liste"
                        value={listDraft.name}
                        onChange={(e) => setListDraft((draft) => ({ ...draft, name: e.target.value }))}
                        required
                      />
                      <input
                        type="text"
                        placeholder="Description (facultatif)"
                        aria-label="Description"
                        value={listDraft.description}
                        onChange={(e) => setListDraft((draft) => ({ ...draft, description: e.target.value }))}
                      />
                      <label>
                        <input
                          type="checkbox"
                          checked={listDraft.isShared}
                          onChange={(e) => setListDraft((draft) => ({ ...draft, isShared: e.target.checked }))}
                        />
                        Partagée
                      </label>
                      <button type="submit">Enregistrer</button>
                      <button type="button" onClick={() => setEditingListId(null)}>
                        Annuler
                      </button>
                    </form>
                  ) : (
                    <h2>
                      {list.name} {list.isShared && <small>(Partagée)</small>}
                    </h2>
                  )}
                  {isOwner && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      {editingListId !== list.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setListDraft({
                              name: list.name,
                              description: list.description || "",
                              isShared: list.isShared,
                            });
                            setEditingListId(list.id);
                          }}
                        >
                          Modifier
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setListToDelete(list)}
                        style={{ backgroundColor: "#d9534f", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}
                      >
                        Supprimer la liste
                      </button>
                    </div>
                  )}
                </div>

                {editingListId !== list.id && list.description && <p>{list.description}</p>}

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
                      {editingItem?.listId === list.id && editingItem?.itemId === item.id ? (
                        <form
                          onSubmit={(e) => handleUpdateItem(e, list.id, item.id)}
                          style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
                        >
                          <input
                            type="text"
                            aria-label="Nom de l'article"
                            value={itemDraft.name}
                            onChange={(e) => setItemDraft((draft) => ({ ...draft, name: e.target.value }))}
                            required
                          />
                          <input
                            type="number"
                            aria-label="Quantité"
                            min="0.1"
                            step="0.1"
                            value={itemDraft.quantity}
                            onChange={(e) => setItemDraft((draft) => ({ ...draft, quantity: e.target.value }))}
                            required
                            style={{ width: "70px" }}
                          />
                          <input
                            type="text"
                            aria-label="Unité"
                            placeholder="Unité"
                            value={itemDraft.unit}
                            onChange={(e) => setItemDraft((draft) => ({ ...draft, unit: e.target.value }))}
                            style={{ width: "110px" }}
                          />
                          <button type="submit">Enregistrer</button>
                          <button type="button" onClick={() => setEditingItem(null)}>
                            Annuler
                          </button>
                        </form>
                      ) : (
                        <label style={{ textDecoration: item.checked ? "line-through" : "none" }}>
                          {isOwner && (
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => handleToggleItem(list.id, item)}
                            />
                          )}
                          {" "}{item.name} ({item.quantity} {item.unit || ""})
                        </label>
                      )}
                      {isOwner && editingItem?.itemId !== item.id && (
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setItemDraft({
                                name: item.name,
                                quantity: item.quantity,
                                unit: item.unit || "",
                              });
                              setEditingItem({ listId: list.id, itemId: item.id });
                            }}
                          >
                            Modifier
                          </button>
                          <button type="button" onClick={() => handleDeleteItem(list.id, item.id)}>
                            Supprimer
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                {isOwner && (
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
                )}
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