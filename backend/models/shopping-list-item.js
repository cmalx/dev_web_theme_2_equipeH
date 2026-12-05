import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import ShoppingList from "./shopping-list.js";

class ShoppingListItem extends Model {}

ShoppingListItem.init(
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 0.1,
      },
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    checked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize: connection,
  }
);

ShoppingListItem.belongsTo(ShoppingList);
ShoppingList.hasMany(ShoppingListItem, { onDelete: "CASCADE" });

export default ShoppingListItem;