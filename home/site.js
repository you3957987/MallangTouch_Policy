const friends = document.querySelectorAll("[data-friend]");
const gifts = document.querySelectorAll("[data-gift]");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");

for (const button of friends) {
  button.addEventListener("click", () => {
    for (const other of friends) other.setAttribute("aria-pressed", String(other === button));
    document.querySelector("#friend").textContent = button.textContent;
    for (const gift of gifts) {
      gift.src = new URL(button.dataset.friend + "-" + gift.dataset.gift + ".png", gift.src);
    }
    if (motion.matches) {
      button.querySelector("img").animate([
        { transform: "scale(1.08,.9)" },
        { transform: "translateY(-9px)" },
        { transform: "translateY(0)" }
      ], { duration: 340, easing: "ease-out" });
    }
  });
}

const languages = document.querySelector("#languages");
document.querySelector(".language").addEventListener("click", () => {
  languages.showModal();
  languages.querySelector('[aria-current="page"]').focus();
});
languages.querySelector('[aria-current="page"]').addEventListener("click", event => {
  event.preventDefault();
  languages.close();
});
const viewer = document.querySelector("#viewer");
const photo = viewer.querySelector("img");
for (const link of document.querySelectorAll(".album a")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    photo.src = link.href;
    photo.alt = link.querySelector("img").alt;
    viewer.showModal();
  });
}
for (const modal of [languages, viewer]) {
  modal.querySelector("button").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
}
