import { Router } from "express";
import User from "../models/user.js";
import ShoppingList from "../models/shopping-list.js";
import ShoppingListItem from "../models/shopping-list-item.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";

const router = new Router();

// Récupérer toutes les listes et les utilisateurs (réservé aux admins)
router.get("/overview", checkAuth, checkRole("ADMIN", "admin"), async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
    });

    const shoppingLists = await ShoppingList.findAll({
      include: [
        { model: User, attributes: ["id", "email", "role"] },
        ShoppingListItem,
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      users,
      shoppingLists,
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;