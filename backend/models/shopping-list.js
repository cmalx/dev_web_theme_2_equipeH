import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class ShoppingList extends Model {}

ShoppingList.init(
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isShared: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize: connection,
  }
);

ShoppingList.belongsTo(User, { onDelete: "CASCADE" });
User.hasMany(ShoppingList, { onDelete: "CASCADE" });

export default ShoppingList;