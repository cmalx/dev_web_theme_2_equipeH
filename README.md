Pour lancer le projet :
1. Cloner le repository : git clone https://github.com/cmalx/dev_web_theme_2_equipeH
2. Aller dans le dossier : cd dev_web_theme_2_equipeH
3. Lancer les services : docker compose up --build
4. Accéder aux services aux adresses : frontend : http://localhost:5173
                                       backend : http://localhost:3000
                                       localhost:5432
5. Arrêter en fermant le container docker, ou bien docker compose down
6. Si vous voulez supprimer la base de données : docker compose down -v