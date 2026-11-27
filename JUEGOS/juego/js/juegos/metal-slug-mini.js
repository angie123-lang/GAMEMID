(() => {
  const root = document.getElementById("juego-activo");

  if (!root) {
    console.error("No se encontró el contenedor del juego.");
    return;
  }

  const frame = document.createElement("iframe");
  frame.title = "Metal Slug Mini";
  frame.src = new URL("../metal_slug_mini.html", document.baseURI).href;
  frame.allowFullscreen = true;
  root.style.width = "100%";
  root.style.minWidth = "0";
  frame.style.cssText = [
    "display:block",
    "width:100%",
    "height:min(720px,100vh)",
    "min-height:600px",
    "border:0",
    "border-radius:18px",
    "background:#101010"
  ].join(";");

  root.appendChild(frame);
})();
