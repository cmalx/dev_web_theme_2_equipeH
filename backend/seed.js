import db from "./models/db.js";
import User from "./models/user.js";

async function seed() {
    try {
        await db.authenticate();

        // Vérifie si l'admin existe déjà
        const adminExists = await User.findOne({ where: { email: "admin@test.com" } });
        if (!adminExists) {
            await User.create({
                email: "admin@test.com",
                password: "password",
                role: "admin",
            });
        }

        // Vérifie si le user existe déjà
        const userExists = await User.findOne({ where: { email: "user@test.com" } });
        if (!userExists) {
            await User.create({
                email: "user@test.com",
                password: "password",
                role: "user",
            });
        }

        process.exit(0);
    } catch (error) {
        process.exit(1);
    }
}

seed();