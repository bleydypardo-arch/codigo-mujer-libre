/* Medición de visitas: guarda UNA fila por mujer y por día (hora Bogotá) cada vez que abre la app con su cuenta.
   Solo guarda quién entró y cuándo: no guarda qué miró. Las administradoras lo ven en Comunidad → Visitas. */
(function () {
  "use strict";
  let logged = "";
  function tryLog() {
    const C = window.CML; if (!C || !C.session || !C.db) return;
    const s = C.session(); if (!s || !s.user) return;
    const key = s.user.id + "|" + new Date().toISOString().slice(0, 13); // como mucho una vez por hora y por pestaña
    if (logged === key) return; logged = key;
    try { C.db.rpc("log_visit").then(() => {}, () => {}); } catch (e) { /* sin medición no se rompe nada */ }
  }
  setInterval(tryLog, 20000);
  setTimeout(tryLog, 2500);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(tryLog, 800); });

  const TX = {
    es: { tab: "Visitas", intro: "Quién entró a Código ML. Cuenta el día en hora de Bogotá. Solo se guarda que entró, no lo que miró.", today: "Entraron hoy", week: "Entraron en 7 días", never: "Nunca han entrado", of: "de", none: "Nadie ha entrado todavía.", last: "Última visita", days: "días activos (14 d)", opens: "veces hoy", ago0: "hoy", agoN: n => "hace " + n + (n === 1 ? " día" : " días"), neverRow: "Aún no ha entrado", fail: "No se pudo cargar. Revisa tu conexión.", wa: "Escribir por WhatsApp" },
    en: { tab: "Visits", intro: "Who opened Código ML. Days count in Bogotá time. Only the visit is saved, not what she viewed.", today: "Visited today", week: "Visited in 7 days", never: "Never visited", of: "of", none: "Nobody has visited yet.", last: "Last visit", days: "active days (14 d)", opens: "times today", ago0: "today", agoN: n => n + (n === 1 ? " day ago" : " days ago"), neverRow: "Has not visited yet", fail: "Could not load. Check your connection.", wa: "Message on WhatsApp" }
  };

  async function render() {
    const C = window.CML, el = C.el, L = TX[C.lang()] || TX.es;
    const wrap = el("div", { class: "admin-form" }, el("p", { class: "small-note", text: L.intro }));
    const { data, error } = await C.db.rpc("visits_report", { p_days: 14 });
    if (error || !data) { wrap.appendChild(el("p", { class: "small-note", text: L.fail })); return wrap; }
    const total = data.length, today = data.filter(r => r.dias_desde_ultima === 0).length;
    const week = data.filter(r => r.dias_desde_ultima !== null && r.dias_desde_ultima <= 6).length;
    const never = data.filter(r => r.dias_desde_ultima === null).length;
    const stat = (n, label) => el("div", { class: "admin-item" }, el("b", { text: n + " " + L.of + " " + total }), el("small", { text: " " + label }));
    wrap.append(stat(today, L.today), stat(week, L.week), stat(never, L.never));
    if (!total) wrap.appendChild(el("p", { class: "small-note", text: L.none }));
    data.forEach(r => {
      const ago = r.dias_desde_ultima === null ? L.neverRow : (r.dias_desde_ultima === 0 ? L.ago0 : L.agoN(r.dias_desde_ultima));
      const meta = [r.ciudad || "", L.last + ": " + ago, r.dias_activos + " " + L.days, r.visitas_hoy ? r.visitas_hoy + " " + L.opens : ""].filter(Boolean).join(" · ");
      wrap.appendChild(el("div", { class: "admin-item member-card" }, el("div", { class: "mc-head" },
        el("span", { class: "mc-av", "aria-hidden": "true", text: (r.nombre || "?").trim().charAt(0).toUpperCase() }),
        el("span", { class: "mc-id" }, el("h3", { text: r.nombre || "—" }), el("small", { text: meta })))));
    });
    return wrap;
  }

  function init() {
    const C = window.CML, A = window.CMLAdmin;
    if (!C || !A || !A.registerTab) return;
    A.registerTab("visits", { group: "people", label: { es: TX.es.tab, en: TX.en.tab }, render });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(init, 0), { once: true }); else setTimeout(init, 0);
})();
