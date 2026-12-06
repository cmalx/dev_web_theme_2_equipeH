import { Router } from 'express';
import { Op } from 'sequelize';
import Recipe from '../models/recipe.js';
import Ingredient from '../models/ingredient.js';
import RecipeIngredient from '../models/recipe-ingredient.js';
import User from '../models/user.js';
import checkAuth from '../middlewares/check-auth.js';

const router = new Router();

router.get('/', checkAuth, async (req, res) => {
    try {
        const whereClause = req.user.role === "admin"
            ? {}
            : { [Op.or]: [{ UserId: req.user.id }, { isPublic: true }] };
        
        const recipes = await Recipe.findAll({
            where: whereClause,
            include: [
                {model: User, attributes: ["id", "email"]},
                {model: Ingredient, through: { attributes: ["quantity"] }},
            ],
            order: [["createdAt", "DESC"]],
        });
        res.json(recipes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors du chargement des recettes." });
    }
});

router.post("/", checkAuth, async (req, res) => {
    try {
        const { title, description, isPublic, ingredients } = req.body;
        
        if (!title) {
            return res.status(400).json({ message: "Le titre est requis." });
        }

        const recipe = await Recipe.create({
            title,
            description: description || null,
            isPublic: Boolean(isPublic),
            UserId: req.user.id
        });

        if (ingredients && Array.isArray(ingredients)) {
            for (const ing of ingredients) {
                if (!ing.name) continue;

                const [ingredient] = await Ingredient.findOrCreate({
                    where: { name: ing.name }
                });

                await RecipeIngredient.create({
                    RecipeId: recipe.id,
                    IngredientId: ingredient.id,
                    quantity: ing.quantity || 1
                });
            }
        }
        res.status(201).json(recipe);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la création de la recette." });
    }
});

export default router;