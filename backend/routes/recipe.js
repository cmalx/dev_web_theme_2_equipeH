import { Router } from 'express';
import { Op } from 'sequelize';
import Recipe from '../models/recipe.js';
import Ingredient from '../models/ingredient.js';
import RecipeIngredient from '../models/recipe-ingredient.js';
import User from '../models/user.js';
import checkAuth from '../middlewares/check-auth.js';

const router = new Router();

const isBooleanInput = (value) =>
    typeof value === "boolean" || value === "true" || value === "false";
const parseBoolean = (value) => value === true || value === "true";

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
        if (isPublic !== undefined && !isBooleanInput(isPublic)) {
            return res.status(400).json({ message: "Le champ isPublic doit être un booléen." });
        }

        const recipe = await Recipe.create({
            title,
            description: description || null,
            isPublic: parseBoolean(isPublic),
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

router.put("/:id", checkAuth, async (req, res) => {
    const { title, description, isPublic, ingredients } = req.body;

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({ message: "Le titre ne peut pas être vide." });
    }

    if (isPublic !== undefined && !isBooleanInput(isPublic)) {
        return res.status(400).json({ message: "Le champ isPublic doit être un booléen." });
    }

    if (ingredients !== undefined && !Array.isArray(ingredients)) {
        return res.status(400).json({ message: "Les ingrédients doivent être une liste." });
    }

    try {
        const result = await Recipe.sequelize.transaction(async (transaction) => {
            const recipe = await Recipe.findByPk(req.params.id, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!recipe) return { status: 404 };
            if (recipe.UserId !== req.user.id) return { status: 403 };

            await recipe.update({
                ...(title !== undefined && { title: title.trim() }),
                ...(description !== undefined && { description: description || null }),
                ...(isPublic !== undefined && {
                    isPublic: parseBoolean(isPublic),
                }),
            }, { transaction });

            if (ingredients !== undefined) {
                await RecipeIngredient.destroy({
                    where: { RecipeId: recipe.id },
                    transaction,
                });

                for (const ing of ingredients) {
                    const name = typeof ing.name === "string" ? ing.name.trim() : "";
                    if (!name) continue;

                    const [ingredient] = await Ingredient.findOrCreate({
                        where: { name },
                        transaction,
                    });

                    await RecipeIngredient.create({
                        RecipeId: recipe.id,
                        IngredientId: ingredient.id,
                        quantity: ing.quantity ?? 1,
                    }, { transaction });
                }
            }

            const updatedRecipe = await Recipe.findByPk(recipe.id, {
                include: [
                    { model: User, attributes: ["id", "email"] },
                    { model: Ingredient, through: { attributes: ["quantity"] } },
                ],
                transaction,
            });

            return { status: 200, recipe: updatedRecipe };
        });

        if (result.status !== 200) return res.sendStatus(result.status);
        res.json(result.recipe);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la modification de la recette." });
    }
});

router.delete("/:id", checkAuth, async (req, res) => {
    try {
        const result = await Recipe.sequelize.transaction(async (transaction) => {
            const recipe = await Recipe.findByPk(req.params.id, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!recipe) return 404;
            if (recipe.UserId !== req.user.id) return 403;

            await RecipeIngredient.destroy({
                where: { RecipeId: recipe.id },
                transaction,
            });
            await recipe.destroy({ transaction });
            return 204;
        });

        res.sendStatus(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la suppression de la recette." });
    }
});

export default router;