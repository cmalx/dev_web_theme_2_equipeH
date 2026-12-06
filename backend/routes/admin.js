import { Router } from "express";
import User from "../models/user.js";
import ShoppingList from "../models/shopping-list.js";
import ShoppingListItem from "../models/shopping-list-item.js";
import Recipe from "../models/recipe.js";
import RecipeIngredient from "../models/recipe-ingredient.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";

const router = new Router();

// Récupérer toutes les listes et les utilisateurs (réservé aux admins)
router.get("/overview", checkAuth, checkRole("admin"), async (req, res) => {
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

    const recipes = await Recipe.findAll({
      include: [
        { model: User, attributes: ["id", "email", "role"] }
      ],
      order: [["createdAt", "DESC"]],
    })

    res.json({
      users,
      shoppingLists,
      recipes
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Supprimer n'importe quelle liste de courses (admin)
router.delete("/shopping-lists/:id", checkAuth, checkRole("admin"), async (req, res) => {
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

router.patch("/users/:id", checkAuth, checkRole("admin"), async (req, res) => {
  const updates = req.body;
  const allowedFields = ["email", "role"];

  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0 ||
    Object.keys(updates).some((field) => !allowedFields.includes(field))
  ) {
    return res.status(400).json({ message: "Seuls l'email et le rôle peuvent être modifiés" });
  }

  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    if (Object.hasOwn(updates, "email")) user.email = updates.email;
    if (Object.hasOwn(updates, "role")) user.role = updates.role;

    await user.save();

    const safeUser = user.toJSON();
    delete safeUser.password;
    res.json(safeUser);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json({ message: "Email ou rôle invalide" });
    }
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Cette adresse email est déjà utilisée" });
    }
    res.status(500).json({ message: "Erreur serveur" });
  }
});


router.delete("/users/:id", checkAuth, checkRole("admin"), async (req, res) => {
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

router.delete("/recipes/:id", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    const recipe = await Recipe.findByPk(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recette introuvable" });
    }

    await RecipeIngredient.destroy({ where: { RecipeId: recipe.id } });
    
    await recipe.destroy();
    
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;