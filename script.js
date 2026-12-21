const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".site-nav");
const openStatus = document.querySelector("#open-status");

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuButton.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      menuButton.focus();
    }
  });
}

if (openStatus) {
  const now = new Date();
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = day !== 1 && minutes >= 7 * 60 && minutes < 15 * 60;

  openStatus.textContent = isOpen
    ? "Open now · closes at 3pm"
    : "Closed now · open Tue–Sun, 7am–3pm";
  openStatus.classList.toggle("is-closed", !isOpen);
}
