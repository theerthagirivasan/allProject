const image = document.querySelector(".card-img");
const title = document.querySelector(".card-title");
const text = document.querySelector(".card-text");

setTimeout(() => {

  image.src = "https://picsum.photos/400/300?random=" + Math.floor(Math.random() * 100);

  title.textContent = "Skeleton Loading Card";
  text.textContent =
    "This card demonstrates how skeleton loaders improve UX while content is loading.";


  document.querySelectorAll(".skeleton").forEach(el => el.remove());

  document.querySelectorAll(".hidden").forEach(el =>
    el.classList.remove("hidden")
  );
}, 2500);