import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class Recipe extends Model {}

Recipe.init(
    {
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        isPublic: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        sequelize: connection,
    }
);

Recipe.belongsTo(User, { onDelete: "CASCADE" });
User.hasMany(Recipe, { onDelete: "CASCADE" });

export default Recipe;