import { Router } from "express";
import movieRouter from "./movies.js";
import userRouter from "./user.js";
import articleRouter from "./article.js";
import securityRouter from "./security.js";
import recipeRouter from "./recipe.js";

const router = new Router();

router.use("/movies", movieRouter);
router.use('/users', userRouter);
router.use('/articles', articleRouter);
router.use('/security', securityRouter);
router.use('/recipes', recipeRouter);

export default router;