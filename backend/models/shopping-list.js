import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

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

export default ShoppingList;