import { Router } from "express";
import { Op } from "sequelize";
import ShoppingList from "../models/shopping-list.js";
import ShoppingListItem from "../models/shopping-list-item.js";
import checkAuth from "../middlewares/check-auth.js";

const router = new Router();

// Récupérer les listes de l'utilisateur connecté (et les listes partagées)
router.get("/", checkAuth, async (req, res) => {
  try {
    const lists = await ShoppingList.findAll({
      where: {
        [Op.or]: [{ UserId: req.user.id }, { isShared: true }],
      },
      include: [ShoppingListItem],
      order: [["createdAt", "DESC"]],
    });

    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;