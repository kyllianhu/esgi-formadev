// Copie les fichiers publics dans dist/ : seul ce dossier est publié par Netlify.
import { cpSync, rmSync, mkdirSync } from "node:fs";

const publics = ["index.html", "formation.html", "panier.html", "contact.html", "connexion.html", "css", "js", "assets"];
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const chemin of publics) cpSync(chemin, `dist/${chemin}`, { recursive: true });
console.log(`dist/ prêt : ${publics.join(", ")}`);
