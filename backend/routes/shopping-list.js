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

// Créer une nouvelle liste de courses
router.post("/", checkAuth, async (req, res) => {
  try {
    const { name, description, isShared } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Le nom est obligatoire" });
    }

    const list = await ShoppingList.create({
      name,
      description: description || null,
      isShared: isShared === true || isShared === "true",
      UserId: req.user.id,
    });

    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Modifier une liste de courses
router.put("/:id", checkAuth, async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.sendStatus(404);
    }

    if (list.UserId !== req.user.id) {
      return res.sendStatus(403);
    }

    const { name, description, isShared } = req.body;
    await list.update({
      name: name ?? list.name,
      description: description ?? list.description,
      isShared: isShared !== undefined 
        ? (isShared === true || isShared === "true")
        : list.isShared,
    });

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Supprimer une liste de courses
router.delete("/:id", checkAuth, async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.sendStatus(404);
    }

    if (list.UserId !== req.user.id) {
      return res.sendStatus(403);
    }

    await list.destroy();
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Ajouter un article à une liste
router.post("/:id/items", checkAuth, async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.sendStatus(404);
    }

    if (list.UserId !== req.user.id) {
      return res.sendStatus(403);
    }

    const { name, quantity, unit } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Le nom de l'article est obligatoire" });
    }

    const item = await ShoppingListItem.create({
      name,
      quantity: quantity || 1,
      unit: unit || null,
      ShoppingListId: list.id,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Modifier un article (quantité, nom ou cocher/décocher)
router.put("/:id/items/:itemId", checkAuth, async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.sendStatus(404);
    }

    if (list.UserId !== req.user.id) {
      return res.sendStatus(403);
    }

    const item = await ShoppingListItem.findOne({
      where: { id: req.params.itemId, ShoppingListId: list.id },
    });

    if (!item) {
      return res.sendStatus(404);
    }

    const { name, quantity, unit, checked } = req.body;
    await item.update({
      name: name ?? item.name,
      quantity: quantity ?? item.quantity,
      unit: unit ?? item.unit,
      checked: checked !== undefined ? Boolean(checked) : item.checked,
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Supprimer un article d'une liste
router.delete("/:id/items/:itemId", checkAuth, async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);

    if (!list) {
      return res.sendStatus(404);
    }

    if (list.UserId !== req.user.id) {
      return res.sendStatus(403);
    }

    const item = await ShoppingListItem.findOne({
      where: { id: req.params.itemId, ShoppingListId: list.id },
    });

    if (!item) {
      return res.sendStatus(404);
    }

    await item.destroy();
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;