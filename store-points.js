/* Tienda de Bienestar: puntos dorados sobre la foto para tocar cada producto (nombre, descripción, precio de ejemplo).
   Se agrega encima de lo que ya pinta hall.js (la foto no cambia). Posiciones en % de la imagen (1600x800). */
(function () {
  "use strict";
  const P = [
    { id: "matcha-cafe", x: 15, y: 38, es: ["Matcha y café Código ML", "Matcha ceremonial, matcha con sabores, café de especialidad y tés wellness en bolsas y latas con nuestra marca.", "Desde US$ 14"], en: ["Código ML matcha and coffee", "Ceremonial matcha, flavored matcha, specialty coffee and wellness teas in our branded bags and tins.", "From US$ 14"] },
    { id: "matcha-bowl", x: 9, y: 80, es: ["Ritual de matcha", "Matcha en polvo con su tazón y utensilios para preparar tu pausa del día.", "Desde US$ 28"], en: ["Matcha ritual", "Matcha powder with its bowl and tools to prepare your daily pause.", "From US$ 28"] },
    { id: "aceites", x: 49, y: 58, es: ["Aceites esenciales y difusores", "Aceites esenciales y difusores de varillas para llenar tu casa de calma. Frascos de vidrio.", "Desde US$ 22"], en: ["Essential oils and diffusers", "Essential oils and reed diffusers to fill your home with calm. Glass bottles.", "From US$ 22"] },
    { id: "collares", x: 62, y: 60, es: ["Collares difusores", "Collares que llevan tu esencia contigo todo el día. Se recargan con tu aceite favorito.", "Desde US$ 36"], en: ["Diffuser necklaces", "Necklaces that carry your essence with you all day. Refill with your favorite oil.", "From US$ 36"] },
    { id: "cuadro-central", x: 58, y: 46, es: ["Esencia con tu nombre", "Crea tu propia esencia, ponle tu nombre y arma tu caja de regalo en el Atelier de Esencias.", "Experiencia"], en: ["Essence with your name", "Create your own essence, name it and wrap your gift box in the Essence Atelier.", "Experience"], atelier: true },
    { id: "kits", x: 86, y: 36, es: ["Kits de bienestar", "Regalos con propósito: cajas con aceites, cremas y detalles para cuidar a alguien especial.", "Desde US$ 45"], en: ["Wellness kits", "Gifts with purpose: boxes with oils, creams and little extras to care for someone special.", "From US$ 45"] },
    { id: "joyeria", x: 95, y: 38, es: ["Collares y piezas con propósito", "Piezas delicadas para llevar cada día, presentadas en su caja de regalo.", "Desde US$ 32"], en: ["Necklaces and pieces with purpose", "Delicate pieces to wear every day, presented in their gift box.", "From US$ 32"] },
    { id: "cremas", x: 86, y: 72, es: ["Cremas para rostro y cuerpo", "Cremas y aceites para el cuidado diario de tu piel, en frascos de vidrio.", "Desde US$ 24"], en: ["Face and body creams", "Creams and oils for your daily skin care, in glass jars.", "From US$ 24"] }
  ];
  const T = { es: { ex: "Precio de ejemplo", want: "Me interesa", thanks: "¡Gracias! Anotamos tu interés 🌸", close: "Cerrar", atelier: "Abrir el Atelier de Esencias", soon: "Muy pronto en tu ciudad" }, en: { ex: "Example price", want: "I'm interested", thanks: "Thank you! We noted your interest 🌸", close: "Close", atelier: "Open the Essence Atelier", soon: "Coming soon to your city" } };
  const lang = () => (window.CML && window.CML.lang && window.CML.lang() === "en") ? "en" : "es";

  function sheet(p) {
    const L = lang(), t = T[L], d = p[L];
    const old = document.querySelector(".tp-ov"); if (old) old.remove();
    const ov = document.createElement("div"); ov.className = "tp-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    const box = document.createElement("div"); box.className = "tp-box";
    const h = document.createElement("h3"); h.textContent = d[0];
    const para = document.createElement("p"); para.textContent = d[1];
    const price = document.createElement("div"); price.className = "tp-price"; price.textContent = d[2];
    const note = document.createElement("small"); note.textContent = t.ex + " · " + t.soon;
    const act = document.createElement("div"); act.className = "tp-act";
    const main = document.createElement("button"); main.type = "button"; main.className = "primary";
    main.textContent = p.atelier ? t.atelier : t.want;
    main.addEventListener("click", () => {
      if (p.atelier && window.CMLEssenceLab) { ov.remove(); window.CMLEssenceLab.open(); return; }
      try { const q = JSON.parse(localStorage.getItem("cml_pending_interest") || "[]"); q.push({ k: "promo_tap", r: ("tienda:" + p.id).slice(0, 80) }); localStorage.setItem("cml_pending_interest", JSON.stringify(q)); } catch (e) { /* sin almacenamiento */ }
      main.textContent = t.thanks; main.disabled = true;
    });
    const close = document.createElement("button"); close.type = "button"; close.className = "secondary"; close.textContent = t.close;
    close.addEventListener("click", () => ov.remove());
    act.append(main, close); box.append(h, para, price, note, act); ov.appendChild(box);
    ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov); main.focus();
  }

  function paint() {
    const host = document.getElementById("tienda"); if (!host || !host.classList.contains("active")) return;
    const sc = host.querySelector(".tn-scroll"), im = sc && sc.querySelector(".tn-img"); if (!im || sc.querySelector(".tp-stage")) return;
    const stage = document.createElement("div"); stage.className = "tp-stage";
    im.parentNode.insertBefore(stage, im); stage.appendChild(im);
    const L = lang();
    P.forEach(p => {
      const b = document.createElement("button"); b.type = "button"; b.className = "tp-dot";
      b.style.left = p.x + "%"; b.style.top = p.y + "%"; b.setAttribute("aria-label", p[L][0]);
      b.addEventListener("click", () => sheet(p)); stage.appendChild(b);
    });
    const center = () => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; };
    center(); im.addEventListener("load", center);
  }
  const later = () => { setTimeout(paint, 60); setTimeout(paint, 400); };
  document.addEventListener("cml:page", e => { if (e.detail && e.detail.page === "tienda") later(); });
  document.addEventListener("cml:lang", later);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", later, { once: true }); else later();
})();
