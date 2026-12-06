import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Ingredient extends Model {}

Ingredient.init(
    {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        unit: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize: connection,
    }
);

export default Ingredient;