import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import ConfirmModal from "../components/ConfirmModal";
import RecipeDetail from "./recipe-detail";
import { useAuth } from "./AuthContext";

const API_URL = "http://localhost:3000/api/recipes";

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const token = localStorage.getItem("token");
  const { user } = useAuth();

  const fetchRecipes = async () => {
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Erreur lors du chargement des recettes.");
      setRecipes(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleCreateRecipe = async (event) => {
    event.preventDefault();
    setError("");

    const parsedIngredients = ingredients
      .split(/\r?\n/)
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({ name, quantity: 1 }));

    const existingIngredients = editingRecipe?.Ingredients || [];
    const recipeIngredients = parsedIngredients.map(({ name }) => ({
      name,
      quantity:
        existingIngredients.find((ingredient) => ingredient.name === name)
          ?.RecipeIngredient?.quantity ?? 1,
    }));

    try {
      const response = await fetch(
        editingRecipe ? `${API_URL}/${editingRecipe.id}` : API_URL,
        {
        method: editingRecipe ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          isPublic,
          ingredients: recipeIngredients,
        }),
        },
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.message ||
            (editingRecipe
              ? "Impossible de modifier la recette."
              : "Impossible de créer la recette."),
        );
      }

      setEditingRecipe(null);
      setTitle("");
      setDescription("");
      setIngredients("");
      setIsPublic(false);
      await fetchRecipes();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditRecipe = (recipe) => {
    setEditingRecipe(recipe);
    setTitle(recipe.title);
    setDescription(recipe.description || "");
    setIngredients((recipe.Ingredients || []).map((ingredient) => ingredient.name).join("\n"));
    setIsPublic(recipe.isPublic);
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingRecipe(null);
    setTitle("");
    setDescription("");
    setIngredients("");
    setIsPublic(false);
  };

  const handleDeleteRecipe = async () => {
    if (!recipeToDelete) return;
    setError("");

    try {
      const response = await fetch(`${API_URL}/${recipeToDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || "Impossible de supprimer la recette.");
      }

      setRecipeToDelete(null);
      if (editingRecipe?.id === recipeToDelete.id) handleCancelEdit();
      await fetchRecipes();
    } catch (err) {
      setError(err.message);
      setRecipeToDelete(null);
    }
  };

  const columns = [
    {
      key: "title",
      label: "Recette",
      render: (recipe) => (
        <button type="button" onClick={() => setSelectedRecipe(recipe)}>
          {recipe.title}
        </button>
      ),
    },
    {
      key: "ingredients",
      label: "Ingrédients",
      render: (recipe) => recipe.Ingredients?.length ?? 0,
    },
    {
      key: "sharing",
      label: "Partage",
      render: (recipe) => (recipe.isPublic ? "Public" : "Privé"),
    },
    {
      key: "actions",
      label: "Actions",
      render: (recipe) =>
        recipe.UserId === user?.id ? (
          <>
            <button type="button" onClick={() => handleEditRecipe(recipe)}>
              Modifier
            </button>
            {" "}
            <button type="button" onClick={() => setRecipeToDelete(recipe)}>
              Supprimer
            </button>
          </>
        ) : null,
    },
  ];

  return (
    <main style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Recettes</h1>
      {error && <p role="alert" style={{ color: "red" }}>{error}</p>}

      {selectedRecipe ? (
        <RecipeDetail recipe={selectedRecipe} onBack={() => setSelectedRecipe(null)} />
      ) : (
        <>
          <form onSubmit={handleCreateRecipe} style={{ marginBottom: "30px" }}>
            <h2>{editingRecipe ? "Modifier la recette" : "Créer une recette"}</h2>
            <div style={{ marginBottom: "10px" }}>
              <input
                type="text"
                placeholder="Titre"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </div>
            <div style={{ marginBottom: "10px" }}>
              <textarea
                placeholder="Description (facultatif)"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                style={{ resize: "none" }}
              />
            </div>
            <div style={{ marginBottom: "10px" }}>
              <textarea
                placeholder="Un ingrédient par ligne"
                value={ingredients}
                onChange={(event) => setIngredients(event.target.value)}
                style={{ resize: "none" }}
              />
            </div>
            <label>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(event) => setIsPublic(event.target.checked)}
              />
              {" "}Partager cette recette publiquement
            </label>
            <div style={{ marginTop: "10px" }}>
              <button type="submit">
                {editingRecipe ? "Enregistrer les modifications" : "Créer la recette"}
              </button>
              {editingRecipe && (
                <button type="button" onClick={handleCancelEdit} style={{ marginLeft: "8px" }}>
                  Annuler
                </button>
              )}
            </div>
          </form>

          <h2>Recettes disponibles</h2>
          {isLoading ? (
            <p>Chargement des recettes...</p>
          ) : (
            <DataTable columns={columns} rows={recipes} emptyMessage="Aucune recette disponible." />
          )}
        </>
      )}
      <ConfirmModal
        isOpen={Boolean(recipeToDelete)}
        title="Supprimer la recette"
        message={`Voulez-vous vraiment supprimer la recette "${recipeToDelete?.title}" ?`}
        onConfirm={handleDeleteRecipe}
        onCancel={() => setRecipeToDelete(null)}
      />
    </main>
  );
}

export default Recipes;
