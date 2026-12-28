/* Capa de interactividad de las demos de Polydata (la pone nueva-demo.ps1; no se edita en cada demo).
   Hace que los botones de descargar e imprimir de las pantallas funcionen de verdad en lugar de avisar:
   - "Descargar Excel / PDF / CSV": baja un CSV con las tablas que se ven en la pantalla (abre en Excel).
   - "Imprimir": abre el diálogo de impresión del navegador (ahí también se puede guardar como PDF).
   Lo demás (filtros, filas, pestañas) se simula en el HTML de cada demo; ver SKILL.md, sección "Que todo reaccione". */
(function () {
  if (!window.PD || !PD.aviso || PD.__interactiva) return;
  PD.__interactiva = true;
  const avisoOriginal = PD.aviso;

  const celda = (v) => {
    const s = String(v == null ? "" : v).replace(/\s+/g, " ").trim();
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const tablasVisibles = () => [...document.querySelectorAll("table")].filter((t) => t.offsetParent !== null && t.rows.length > 1);

  function bajarCSV() {
    const tablas = tablasVisibles();
    if (!tablas.length) return false;
    const partes = tablas.map((t, i) => {
      const titulo = (t.closest("section,.pd-card,[data-vista]")?.querySelector("h1,h2,h3,.pd-card__titulo")?.textContent || `Tabla ${i + 1}`).trim();
      const filas = [...t.rows].map((r) => [...r.cells].map((c) => celda(c.innerText)).join(","));
      return [celda(titulo), ...filas].join("\n");
    });
    const base = (document.title.split("|").pop() || "demo").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "demo";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + partes.join("\n\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = `${base}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return a.download;
  }

  PD.aviso = function (texto, opciones) {
    if (typeof texto === "string" && /^Demo:/i.test(texto)) {
      if (/descargar[ií]a/i.test(texto)) {
        const archivo = bajarCSV();
        if (archivo) return avisoOriginal.call(PD, `Se descargó ${archivo} con las tablas de esta pantalla`, { tipo: "ok" });
      } else if (/imprimir[ií]a/i.test(texto)) {
        setTimeout(() => window.print(), 50);
        return avisoOriginal.call(PD, "Abriendo la impresión; ahí también puedes guardar como PDF", { tipo: "ok" });
      }
    }
    return avisoOriginal.call(PD, texto, opciones);
  };
})();
