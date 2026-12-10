/* Comportements communs : menu, panier, notifications, pages à créer. */
(function () {
  const CLE_PANIER = "formadev-panier";
  const catalogue = window.CATALOGUE.FORMATIONS;
  const listePanier = document.querySelector("[data-cart-items]");
  let memoire = [];

  function lirePanier() {
    try {
      const valeur = JSON.parse(localStorage.getItem(CLE_PANIER));
      if (!Array.isArray(valeur)) return memoire;
      return [...new Set(valeur)].filter((id) => catalogue.some((f) => f.id === id));
    } catch { return memoire; }
  }

  function ecrirePanier(panier) {
    memoire = panier;
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(panier)); } catch { /* stockage indisponible */ }
  }

  let minuteur;
  function notifier(message) {
    const zone = document.querySelector(".toast");
    zone.textContent = message;
    zone.classList.add("is-visible");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => zone.classList.remove("is-visible"), 4000);
  }

  function majPanier() {
    const panier = lirePanier();
    document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = panier.length));
    if (!listePanier) return;

    const { formaterPrix } = window.Utils;
    const formations = panier.map((id) => catalogue.find((f) => f.id === id));
    listePanier.innerHTML = formations.map((f) => `
      <li class="cart__item">
        <a href="formation.html?id=${f.id}">${f.titre}</a>
        <span class="price">${formaterPrix(f.prix)}</span>
        <button class="btn btn--plain btn--sm" type="button" data-remove="${f.id}">
          Retirer<span class="sr-only"> ${f.titre} du panier</span>
        </button>
      </li>
    `).join("");

    listePanier.hidden = panier.length === 0;
    document.querySelector("[data-cart-empty]").hidden = panier.length > 0;
    document.querySelector("[data-cart-summary]").hidden = panier.length === 0;
    const total = formations.reduce((somme, f) => somme + f.prix, 0);
    document.querySelector("[data-cart-total]").textContent = formaterPrix(total);
  }

  function ajouterAuPanier(id) {
    const formation = catalogue.find((f) => f.id === id);
    if (!formation) return;
    const panier = lirePanier();
    if (panier.includes(id)) return notifier("Cette formation est déjà dans votre panier.");
    ecrirePanier([...panier, id]);
    majPanier();
    notifier(`« ${formation.titre} » ajoutée au panier.`);
  }

  function retirerDuPanier(id) {
    const panier = lirePanier();
    const index = panier.indexOf(id);
    if (index === -1) return;

    ecrirePanier(panier.filter((item) => item !== id));
    majPanier();
    const boutons = listePanier.querySelectorAll("[data-remove]");
    const prochaineAction = boutons[index] ?? boutons[index - 1] ?? document.querySelector(".cart > a");
    prochaineAction.focus();
    const formation = catalogue.find((f) => f.id === id);
    notifier(`« ${formation.titre} » retirée du panier.`);
  }

  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  function fermerMenu() {
    nav.classList.remove("is-open");
    menu.setAttribute("aria-expanded", "false");
  }
  menu.addEventListener("click", () => {
    const ouvert = nav.classList.toggle("is-open");
    menu.setAttribute("aria-expanded", String(ouvert));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { fermerMenu(); menu.focus(); }
  });

  document.addEventListener("click", (e) => {
    const ajout = e.target.closest("[data-add]");
    if (ajout) ajouterAuPanier(ajout.dataset.add);
    const retrait = e.target.closest("[data-remove]");
    if (listePanier && retrait) retirerDuPanier(retrait.dataset.remove);

    const aCreer = e.target.closest("[data-todo]");
    if (aCreer) {
      e.preventDefault();
      notifier(`Page « ${aCreer.dataset.todo} » : à créer pendant le cours.`);
    }
    if (e.target.closest(".nav a")) fermerMenu();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === CLE_PANIER || e.key === null) majPanier();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) majPanier();
  });
  majPanier();
})();
