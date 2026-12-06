import db from "./models/db.js";
import User from "./models/user.js";
import ShoppingList from "./models/shopping-list.js";
import ShoppingListItem from "./models/shopping-list-item.js";
import Recipe from "./models/recipe.js";
import Ingredient from "./models/ingredient.js";
import RecipeIngredient from "./models/recipe-ingredient.js";

db
  .sync({ alter: true })
  .then(() => console.log('Database synced'))
  .then(() => db.close());