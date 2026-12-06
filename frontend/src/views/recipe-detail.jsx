function RecipeDetail({ recipe, onBack }) {
  const ingredients = recipe.Ingredients || [];

  return (
    <section>
      <button type="button" onClick={onBack} style={{ marginBottom: "16px" }}>
        Retour aux recettes
      </button>
      <h2>{recipe.title}</h2>
      <p>{recipe.description || "Aucune description."}</p>
      <p>
        Partage : <strong>{recipe.isPublic ? "Public" : "Privé"}</strong>
      </p>
      <h3>Ingrédients</h3>
      {ingredients.length === 0 ? (
        <p>Aucun ingrédient renseigné.</p>
      ) : (
        <ul>
          {ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              {ingredient.RecipeIngredient?.quantity ?? 1} × {ingredient.name}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecipeDetail;
