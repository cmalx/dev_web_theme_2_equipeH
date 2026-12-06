import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";

class RecipeIngredient extends Model {}

RecipeIngredient.init(
    {
        quantity: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 1,
        },
    },
    {
        sequelize: connection,
    }
);

Recipe.belongsToMany(Ingredient, { through: RecipeIngredient });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient });

export default RecipeIngredient;