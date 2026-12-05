import { useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";

const API_URL = "http://localhost:3000/admin";

function Admin() {
  const [users, setUsers] = useState([]);
  const [shoppingLists, setShoppingLists] = useState([]);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: "user" | "list", id, label }
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchOverview = async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/overview`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 403) {
        throw new Error("Accès refusé : réservé aux administrateurs.");
      }
      if (!response.ok) {
        throw new Error("Erreur lors du chargement des données admin");
      }

      const data = await response.json();
      setUsers(data.users || []);
      setShoppingLists(data.shoppingLists || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setError("");

    const endpoint =
      itemToDelete.type === "user"
        ? `${API_URL}/users/${itemToDelete.id}`
        : `${API_URL}/shopping-lists/${itemToDelete.id}`;

    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Erreur lors de la suppression");
      }

      setItemToDelete(null);
      fetchOverview();
    } catch (err) {
      setError(err.message);
      setItemToDelete(null);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Administration</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <section style={{ marginBottom: "30px" }}>
        <h2>Utilisateurs ({users.length})</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {users.map((user) => (
            <li
              key={user.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #ddd",
                padding: "10px 0",
              }}
            >
              <span>
                {user.email} — <strong>{user.role}</strong>
              </span>
              <button
                onClick={() =>
                  setItemToDelete({
                    type: "user",
                    id: user.id,
                    label: user.email,
                  })
                }
                style={{
                  backgroundColor: "#d9534f",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Toutes les listes de courses ({shoppingLists.length})</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {shoppingLists.map((list) => (
            <li
              key={list.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #ddd",
                padding: "10px 0",
              }}
            >
              <span>
                <strong>{list.name}</strong> (par {list.User?.email || "Inconnu"}) —{" "}
                {(list.ShoppingListItems || []).length} article(s)
              </span>
              <button
                onClick={() =>
                  setItemToDelete({
                    type: "list",
                    id: list.id,
                    label: list.name,
                  })
                }
                style={{
                  backgroundColor: "#d9534f",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        title="Confirmer la suppression"
        message={`Voulez-vous vraiment supprimer "${itemToDelete?.label}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}

export default Admin;