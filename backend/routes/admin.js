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

// Supprimer n'importe quelle liste de courses (admin)
router.delete("/shopping-lists/:id", checkAuth, checkRole("ADMIN", "admin"), async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.status(404).json({ message: "Liste introuvable" });
    }

    await list.destroy();
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Supprimer un utilisateur (admin)
router.delete("/users/:id", checkAuth, checkRole("ADMIN", "admin"), async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte" });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    await user.destroy();
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;