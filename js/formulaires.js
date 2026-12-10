/* Validation des formulaires Contact et Connexion. */
(function () {
  const formulaire = document.querySelector("[data-validation]");
  const message = formulaire.querySelector(".form-msg");
  const champs = formulaire.querySelectorAll("[required]");
  formulaire.noValidate = true;

  formulaire.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
    event.target.removeAttribute("aria-invalid");
    message.textContent = "";
  });

  formulaire.addEventListener("invalid", (event) => {
    event.target.setAttribute("aria-invalid", "true");
  }, true);

  formulaire.addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "";
    champs.forEach((champ) => {
      champ.setCustomValidity("");
      champ.removeAttribute("aria-invalid");
      if (champ.value && !champ.value.trim()) {
        champ.setCustomValidity("Ce champ est obligatoire.");
      } else if (champ.type === "email" && champ.value && !window.Utils.emailValide(champ.value)) {
        champ.setCustomValidity("Saisissez une adresse e-mail valide.");
      }
    });
    if (formulaire.reportValidity()) message.textContent = formulaire.dataset.validation;
  });
})();
