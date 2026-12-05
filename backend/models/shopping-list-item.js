import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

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

export default ShoppingListItem;