/* Polydata — componentes/polydata.js
   Versión 1.1.0 · fuente d56b8535
   Generado por herramientas/empaquetar.py desde fuente/. No editar a mano. */

/* ===== Base (componentes/_base) ===== */
/* ==========================================================================
   Polydata AI System — BASE JS (va primero en polydata.js)
   Crea window.PD con utilidades compartidas y el registro de activación.

   Cada componente:
     · agrega funciones a PD (p. ej. PD.kpis = (destino, opciones) => …)
     · si necesita activar HTML ya escrito en la página, se registra con
       PD.alIniciar((root) => { … }) — PD.init(root) corre todo lo registrado.
   ========================================================================== */
(function () {
  "use strict";

  const PD = (window.PD = window.PD || {});
  const inits = [];

  /* ---------- Utilidades DOM ---------- */
  PD.$ = (t) => (typeof t === "string" ? document.querySelector(t) : t);
  /** Todos los que coinciden dentro de root, incluido root mismo si coincide
      (así PD.init(nodo) activa el nodo recién montado). */
  PD.$all = (sel, root = document) => {
    const r = root && root.querySelectorAll ? root : document;
    const lista = Array.from(r.querySelectorAll(sel));
    if (r.matches && r.matches(sel)) lista.unshift(r);
    return lista;
  };
  PD.esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  /** <i data-lucide> para un ícono de https://lucide.dev (vacío si no hay nombre). */
  PD.ico = (n, attrs = "") => (n ? `<i data-lucide="${PD.esc(n)}" ${attrs}></i>` : "");
  /** Convierte un string HTML en su primer elemento. */
  PD.html = (s) => {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(s).trim();
    return tpl.content.firstElementChild;
  };
  PD.icons = () => window.lucide && window.lucide.createIcons();
  /** Marca un elemento como activado; regresa false si ya lo estaba. */
  PD.once = (el, k = "pdReady") => (el.dataset[k] ? false : (el.dataset[k] = "1"));
  PD.uid = (() => { let n = 0; return (p = "pd") => `${p}-${++n}`; })();

  /** Agrega el nodo al destino (selector o elemento) y lo activa. */
  PD.montar = (destino, nodo, alInicio = false) => {
    const host = PD.$(destino);
    if (!host) throw new Error(`Polydata: no encontré el destino ${destino}`);
    alInicio ? host.prepend(nodo) : host.appendChild(nodo);
    PD.init(nodo);
    return nodo;
  };

  /** Deja en `caja` solo los chips que caben en una línea (mínimo uno) y pasa el resto a "+N".
      chips: los elementos de chip en orden; mas: el elemento "+N" (o null). total: cuántos hay elegidos. */
  PD.ajustarChips = (caja, chips, mas, total) => {
    // Se mide con los chips a su ancho natural (sin encogerse); al final pueden acortarse con …
    caja.classList.add("pd-midiendo");
    chips.forEach((c) => (c.hidden = false));
    const cabe = () => caja.scrollWidth <= caja.clientWidth + 1;
    let visibles = chips.length;
    const pintarMas = () => {
      const resto = total - visibles;
      if (mas) { mas.hidden = resto <= 0; mas.textContent = `+${resto}`; }
    };
    pintarMas();
    while (!cabe() && visibles > 1) {
      visibles -= 1;
      chips[visibles].hidden = true;
      pintarMas();
    }
    caja.classList.remove("pd-midiendo");
  };

  /* ---------- Fechas (como en el design system: "3 dic 2026", "1 – 10 dic 2026", "Ago 2026") ---------- */
  const MES_CORTO = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  /** "3 dic 2026" */
  PD.fechaCorta = (d) => `${d.getDate()} ${MES_CORTO[d.getMonth()]} ${d.getFullYear()}`;
  /** "1 – 10 dic 2026", "28 nov – 4 dic 2026" o "28 dic 2026 – 3 ene 2027": solo repite lo que cambia */
  PD.rangoFechas = (a, b) => {
    if (a.getFullYear() !== b.getFullYear()) return `${PD.fechaCorta(a)} – ${PD.fechaCorta(b)}`;
    if (a.getMonth() !== b.getMonth()) return `${a.getDate()} ${MES_CORTO[a.getMonth()]} – ${PD.fechaCorta(b)}`;
    return `${a.getDate()} – ${PD.fechaCorta(b)}`;
  };
  /** "Ago 2026" */
  PD.mesCorto = (anio, mes) => `${MES_CORTO[mes].charAt(0).toUpperCase()}${MES_CORTO[mes].slice(1)} ${anio}`;

  /* ---------- Colores ---------- */
  // Los nombres de Angel se conservan, pero cada uno da el valor del token del DS más cercano
  // (se lee al usarlo, así sigue al tema). Los estados van como en Estado: óptimo ok, bajo error, sobre (sobreabasto) warning, crítico error…
  const COLOR_TOKEN = {
    navy: "navy", aqua: "turquoise", magenta: "magenta", rosa: "magenta",
    azul: "sky", verde: "teal", violeta: "royal", teal: "teal", teal2: "teal",
    ambar: "status-warning", esmeralda: "status-ok", rojo: "status-error", indigo: "royal", naranja: "status-warning",
    optimo: "status-ok", bajo: "status-error", critico: "status-error", sobre: "status-warning", gris: "base-ref",
  };
  PD.colores = {};
  Object.keys(COLOR_TOKEN).forEach((k) => Object.defineProperty(PD.colores, k, { enumerable: true, get: () => PD.token(COLOR_TOKEN[k]) }));
  // Categorías: series-1 a series-8 en orden, sin series-7 (se reserva para histórico o base)
  const CATEGORIAS = ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-8"];
  /** Paleta para series de gráficas: los tokens de categoría, ya resueltos. */
  Object.defineProperty(PD, "paleta", { enumerable: true, get: () => CATEGORIAS.map((t) => PD.token(t)) });
  /** Paleta por sucursal/canal: la misma de categorías. */
  Object.defineProperty(PD, "paletaCanales", { enumerable: true, get: () => CATEGORIAS.map((t) => PD.token(t)) });
  /** Opción "color" de un componente: solo un token del DS ("series-3"); un hex de antes se ignora y queda el de por omisión. */
  PD.colorToken = (c, defecto) => (typeof c === "string" && /^[a-z][a-z0-9-]*$/.test(c) && PD.token(c) ? c : defecto);
  /** "#47ddd2" + alfa → "rgba(71,221,210,a)" */
  PD.alfa = (hex, a) => {
    const h = String(hex).replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /* ---------- Formatos ---------- */
  /** "num", "moneda" (MXN), "moneda2", "pct" (0–1), "pct100" (0–100),
      "compacto", "decimal", "texto" o una función (v, fila) => texto. */
  PD.formato = (v, tipo = "num", fila) => {
    if (typeof tipo === "function") return tipo(v, fila);
    if (v === null || v === undefined || v === "") return "—";
    if (typeof v !== "number") return String(v);
    switch (tipo) {
      case "moneda": return v.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
      case "moneda2": return v.toLocaleString("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case "pct": return `${(v * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}%`;
      case "pct100": return `${v.toLocaleString("es-MX", { maximumFractionDigits: 1 })}%`;
      case "compacto": return v.toLocaleString("es-MX", { notation: "compact", maximumFractionDigits: 1 });
      case "decimal": return v.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case "texto": return String(v);
      default: return v.toLocaleString("es-MX", { maximumFractionDigits: 0 });
    }
  };

  /** Fecha corta en español: "31 ago 2026". Acepta Date o "YYYY-MM-DD". */
  PD.fecha = (d, opciones = { day: "numeric", month: "short", year: "numeric" }) => {
    const f = d instanceof Date ? d : new Date(`${d}T00:00:00`);
    return f.toLocaleDateString("es-MX", opciones).replace(".", "");
  };

  /** Cuenta un número de 0 al valor (como react-countup del demo). */
  /** Escribe el valor ya formateado. El design system no cuenta desde 0: la cifra se ve completa desde el inicio.
      (Se conserva la firma de antes para que las páginas que lo llaman no cambien.) */
  PD.contar = (nodo, valor, formato) => {
    nodo.textContent = PD.formato(valor, formato);
  };

  /** Valor de un token del design system ya resuelto ("#0d2350"), para lo que se pinta con JS (Chart.js, canvas). */
  PD.token = (nombre) => getComputedStyle(document.documentElement).getPropertyValue(`--${nombre}`).trim();

  /** Mezcla profunda de objetos de opciones (para Chart.js, etc.). */
  PD.mezclar = function mezclar(a, b) {
    const r = Array.isArray(a) ? a.slice() : { ...a };
    for (const k in b) {
      const v = b[k];
      r[k] = v && typeof v === "object" && !Array.isArray(v) && a && typeof a[k] === "object" && a[k] ? mezclar(a[k], v) : v;
    }
    return r;
  };

  /** Cierra algo al hacer clic fuera de `el` o con Esc. Regresa la función para quitar los listeners. */
  PD.alSalir = (el, cerrar) => {
    // composedPath() se calcula al empezar el clic: sigue sirviendo aunque el
    // contenido clicado se haya vuelto a pintar (y el nodo ya no esté en el DOM).
    const dentro = (e) => (e.composedPath ? e.composedPath() : [e.target]).some((n) => n instanceof Node && n.isConnected && el.contains(n));
    const clic = (e) => !dentro(e) && cerrar();
    const tecla = (e) => e.key === "Escape" && cerrar();
    setTimeout(() => document.addEventListener("click", clic), 0);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("click", clic); document.removeEventListener("keydown", tecla); };
  };

  /* ---------- Activación ---------- */
  /** Registra una función que activa marcado ya escrito: fn(root). */
  PD.alIniciar = (fn) => inits.push(fn);
  /** Activa íconos y todo lo registrado dentro de root (por defecto, la página).
      Se puede llamar varias veces: cada componente se salta lo ya activado. */
  PD.init = (root = document) => {
    inits.forEach((fn) => {
      try { fn(root); } catch (err) { console.error("Polydata:", err); }
    });
    PD.icons();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => PD.init());
  else setTimeout(() => PD.init(), 0);
})();

/* ===== Fondo decorativo (componentes/fondo) ===== */
/* Fondo decorativo: no pasa al design system. PD.fondo se conserva sin efecto para que las páginas que lo llaman no fallen. */
(function () {
  "use strict";
  window.PD.fondo = () => null;
})();

/* ===== Footer (componentes/footer) ===== */
/* Footer: PD.footer(destino, { texto }) */
(function () {
  "use strict";
  const PD = window.PD;

  PD.footer = (destino = ".pd-page", { texto = `© Polydata ${new Date().getFullYear()}` } = {}) =>
    PD.montar(destino, PD.html(`<footer class="pd-footer">${PD.esc(texto)}</footer>`));
})();

/* ===== Portada (home) (componentes/portada) ===== */
/* Portada (design system: Portada): PD.portada(destino, { logo, subtitulo, etapas }).
   etapa: { titulo, descripcion, eje, modulos: [{ titulo, descripcion, icono, href, proximamente }] }
   eje: "planning" | "operations" | "growth"; si falta, se toma por el orden (1.º, 2.º y 3.º eje).
   El color de la etapa ya no se pasa: sale del token del eje. Al hacer clic en un módulo se
   dispara "pd:enter" con { href, title } y, si hay href, se navega. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;
  const EJES = ["planning", "operations", "growth"];

  PD.etapaHtml = (e, i = 0) => {
    const eje = EJES.includes(e.eje) ? e.eje : EJES[i] || "planning";
    return `<section class="pd-eje" style="--eje:var(--axis-${eje})">
      <div class="pd-eje__cab"><h3 class="pd-eje__titulo">${esc(e.titulo)}</h3>
        ${e.descripcion ? `<p class="pd-eje__desc">${esc(e.descripcion)}</p>` : ""}</div>
      <div class="pd-eje__lista">${(e.modulos || []).map((m) => `
        <button type="button" class="pd-modulo" data-title="${esc(m.titulo)}" data-href="${esc(m.href || "")}" ${m.proximamente ? 'aria-disabled="true"' : ""}>
          <span class="pd-modulo__icono">${ico(m.icono)}</span>
          <span class="pd-modulo__nombre">${esc(m.titulo)}</span>
          ${m.proximamente ? '<span class="pd-modulo__desc">Próximamente</span>' : m.descripcion ? `<span class="pd-modulo__desc">${esc(m.descripcion)}</span>` : ""}
          ${m.proximamente ? "" : `<span class="pd-modulo__ir">${ico("chevron-right")}</span>`}
        </button>`).join("")}</div>
    </section>`;
  };

  PD.portada = (destino, { logo = "img/polydataia.png", subtitulo = "Modelos de IA para planear, operar y crecer.", etapas = [] } = {}) => {
    const el = PD.html(`<div class="pd-portada">
      <header class="pd-hero">
        ${logo ? `<img class="pd-hero__logo" src="${esc(logo)}" alt="Polydata AI System" />` : ""}
        <p class="pd-hero__subtitle">${esc(subtitulo)}</p>
      </header>
      <div class="pd-ejes">${etapas.map(PD.etapaHtml).join("")}</div>
    </div>`);
    return PD.montar(destino, el);
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-modulo", root).filter((b) => PD.once(b)).forEach((b) => {
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-disabled") === "true") return;
        const href = b.dataset.href;
        b.dispatchEvent(new CustomEvent("pd:enter", { bubbles: true, detail: { href, title: b.dataset.title } }));
        if (href && href !== "#") location.href = href;
      });
    });
  });
})();

/* ===== Título de sección (componentes/titulo-seccion) ===== */
/* Título de sección: PD.seccion(destino, { titulo, subtitulo, icono, derecha }) */
(function () {
  "use strict";
  const PD = window.PD;

  /** subtitulo: el contexto en una línea ("Agosto 2026 · Datos al 3 dic 2026"); también acepta una lista, que se une con " · ".
      derecha: HTML/elemento con los controles de la sección (selector, exportar).
      variante: ya no aplica; las variantes "grande" y "subrayado" se ven como la normal. */
  PD.seccion = (destino, { titulo, subtitulo, icono, derecha } = {}) => {
    const sub = Array.isArray(subtitulo) ? subtitulo.filter(Boolean).join(" · ") : subtitulo;
    const el = PD.html(`<div class="pd-section-head"><div>
      <h2 class="pd-section-title">${PD.ico(icono)}${PD.esc(titulo)}</h2>
      ${sub ? `<p class="pd-section-sub">${PD.esc(sub)}</p>` : ""}</div><div data-derecha></div></div>`);
    if (derecha) {
      const d = el.querySelector("[data-derecha]");
      typeof derecha === "string" ? (d.innerHTML = derecha) : d.appendChild(derecha);
    }
    return PD.montar(destino, el);
  };
})();

/* ===== Botón volver arriba (componentes/scroll-arriba) ===== */
/* Botón "volver arriba": aparece después de 300 px de scroll. */
(function () {
  "use strict";
  const PD = window.PD;

  /** Agrega el botón a la página (si no existe ya). */
  PD.scrollArriba = (destino = document.body) => {
    const ya = document.querySelector(".pd-scrolltop");
    if (ya) return ya;
    return PD.montar(destino, PD.html(`<button class="pd-scrolltop" type="button" aria-label="Volver arriba">${PD.ico("arrow-up")}</button>`));
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-scrolltop", root).filter((b) => PD.once(b)).forEach((btn) => {
      const alScroll = () => btn.classList.toggle("is-visible", scrollY > 300);
      alScroll();
      addEventListener("scroll", alScroll, { passive: true });
      btn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
    });
  });
})();

/* ===== Header de módulo (componentes/header) ===== */
/* Encabezado (design system: Encabezado): PD.header({ … }) o HTML .pd-header ya escrito. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;

  /** tabs: [{ key, label, icon, href = "#", disabled }] (icon = nombre lucide).
      Con href "#", al cambiar de pestaña se emite "pd:tab" (detail.key) y se llama onTab(key).
      sesion: { correo, onCerrar } agrega el botón de sesión (si el componente sesion-usuario está cargado).
      modulo: nombre del módulo o producto, en texto blanco. logo: imagen en blanco del módulo (img/logos/<modulo>-blanco.png); va en lugar del nombre y `modulo` queda como texto alternativo y título de la página.
      Las pestañas no disponibles (disabled) dicen "Próximamente" en su tooltip.
      estatico: true para mostrarlo dentro de un contenedor (no fijo arriba). */
  PD.header = ({
    destino = ".pd-page", modulo = "", logo = "", tabs = [], activa,
    cliente = "img/Cliente_x.png", iconoPD = "img/IconoPD.png", volver = "index.html", onTab, sesion, estatico = false,
  } = {}) => {
    const act = activa ?? tabs[0]?.key;
    const tabsHtml = tabs.map((t) => {
      const cls = ["pd-tab", t.key === act ? "is-active" : "", t.disabled ? "is-disabled" : ""].join(" ");
      return `<a class="${cls}" href="${esc(t.href || "#")}" data-key="${esc(t.key)}" ${t.disabled ? 'title="Próximamente" aria-disabled="true"' : ""} ${t.key === act ? 'aria-current="page"' : ""}>${ico(t.icon)}<span class="pd-tab__label">${esc(t.label)}</span></a>`;
    }).join("");
    const host = PD.$(destino);
    host.insertAdjacentHTML("afterbegin", `
      ${estatico ? "" : `<div class="pd-header-spacer"></div>`}
      <header class="pd-header ${estatico ? "pd-header--estatico" : ""}">
        <div class="pd-header__inner">
          <div class="pd-header__left">
            ${volver ? `<a class="pd-back" href="${esc(volver)}" title="Volver al inicio" aria-label="Volver al inicio">${ico("arrow-left")}</a>` : ""}
            <a class="pd-header__brand" href="#"><img src="${esc(iconoPD)}" alt="Polydata" />${modulo || logo ? `<span class="pd-header__divider"></span>` : ""}${logo ? `<img class="pd-header__logo-modulo" src="${esc(logo)}" alt="${esc(modulo)}" />` : modulo ? `<span class="pd-header__nombre">${esc(modulo)}</span>` : ""}</a>
          </div>
          <div class="pd-header__center"><nav class="pd-tabs" aria-label="Secciones">${tabsHtml}</nav></div>
          <div class="pd-header__right">${cliente ? `<img class="pd-header__client" src="${esc(cliente)}" alt="Cliente" />` : ""}<span data-sesion></span></div>
        </div>
      </header>`);
    const header = host.querySelector(".pd-header");
    if (modulo && !estatico) document.title = `Polydata ${modulo}`;
    if (onTab) header.addEventListener("pd:tab", (e) => onTab(e.detail.key));
    if (sesion && PD.sesionUsuario) PD.sesionUsuario(header.querySelector("[data-sesion]"), { tema: "oscuro", ...sesion });
    PD.init(host);
    return header;
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-header", root).filter((h) => PD.once(h)).forEach((header) => {
      const fijo = !header.classList.contains("pd-header--estatico");
      const spacer = header.previousElementSibling?.classList.contains("pd-header-spacer") ? header.previousElementSibling : document.querySelector(".pd-header-spacer");

      // Modo compacto con histéresis (entra >80 px, sale <30 px) para que no "brinque".
      if (fijo) {
        let compacto = false;
        const alScroll = () => {
          const sig = compacto ? scrollY > 20 : scrollY > 60;
          if (sig === compacto) return;
          compacto = sig;
          header.classList.toggle("is-compact", compacto);
          spacer && spacer.classList.toggle("is-compact", compacto);
        };
        alScroll();
        addEventListener("scroll", alScroll, { passive: true });
      }

      // La rueda vertical sobre las pestañas desplaza la página, no el nav.
      const nav = header.querySelector(".pd-tabs");
      nav && nav.addEventListener("wheel", (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          const f = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
          scrollBy({ top: e.deltaY * f });
        }
      }, { passive: false });

      // Pestañas: href "#" = pestaña local.
      PD.$all(".pd-tab", header).forEach((tab) => {
        tab.addEventListener("click", (e) => {
          if (tab.classList.contains("is-disabled")) return e.preventDefault();
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
          const href = tab.getAttribute("href") || "";
          if (href.startsWith("#") || !href) {
            e.preventDefault();
            PD.$all(".pd-tab", header).forEach((t) => { t.classList.remove("is-active"); t.removeAttribute("aria-current"); });
            tab.classList.add("is-active");
            tab.setAttribute("aria-current", "page");
            header.dispatchEvent(new CustomEvent("pd:tab", { bubbles: true, detail: { key: tab.dataset.key } }));
          }
          if (fijo) scrollTo({ top: 0 });
        });
      });
    });
  });
})();

/* ===== Selector segmentado (componentes/selector-segmentado) ===== */
/* Selector segmentado: PD.segmentado(destino, { opciones, activa, onCambio })
   o HTML <div class="pd-seg"><button data-v="day" class="is-active">Día</button>…</div>
   (emite "pd:seg" con detail.valor). */
(function () {
  "use strict";
  const PD = window.PD;

  const activar = (seg) => {
    seg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      seg.querySelectorAll("button").forEach((x) => {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      seg.dispatchEvent(new CustomEvent("pd:seg", { bubbles: true, detail: { valor: b.dataset.v } }));
    }));
  };

  /** opciones: [{ valor, texto }]. Regresa el elemento. */
  PD.segmentado = (destino, { opciones = [], activa, onCambio } = {}) => {
    const act = activa ?? opciones[0]?.valor;
    const el = PD.html(`<div class="pd-seg" role="group">${opciones.map((o) =>
      `<button type="button" data-v="${PD.esc(o.valor)}" class="${o.valor === act ? "is-active" : ""}" aria-pressed="${o.valor === act}">${PD.esc(o.texto)}</button>`).join("")}</div>`);
    if (onCambio) el.addEventListener("pd:seg", (e) => onCambio(e.detail.valor));
    return PD.montar(destino, el);
  };

  PD.alIniciar((root) => PD.$all(".pd-seg", root.querySelectorAll ? root : document).filter((s) => PD.once(s)).forEach(activar));
})();

/* ===== Menú Exportar (componentes/menu-exportar) ===== */
/* Menú Exportar (design system: MenuExportar): PD.menuExportar(destino, { opciones, que, texto, alinear }) o HTML .pd-menu */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;

  /** opciones: [{ etiqueta, detalle, icono = "file-down", onClick }]: un renglón por formato que de verdad funcione.
      que (opcional): { titulo, alcance } para el bloque "Qué se exporta" ("Ventas + inventario", "Agosto 2026 · 18 productos").
      apilado y color ya no aplican: los íconos van en ink y los formatos siempre en renglones. */
  PD.menuExportar = (destino, { opciones = [], que, texto = "Exportar", alinear = "derecha" } = {}) => {
    const el = PD.html(`
      <div class="pd-menu">
        <button type="button" class="pd-menu__btn" data-menu-trigger aria-haspopup="menu" aria-expanded="false">${ico("download")}${esc(texto)}<span class="pd-menu__flecha">${ico("chevron-down")}</span></button>
        <div class="pd-menu__list" role="menu" ${alinear === "izquierda" ? 'style="left:0;right:auto"' : ""}>
          ${que ? `<div class="pd-menu__que"><small>Qué se exporta</small><b>${esc(que.titulo)}</b>${que.alcance ? `<span>${esc(que.alcance)}</span>` : ""}</div>` : ""}
          ${opciones.map((x, i) => `<button type="button" class="pd-menu__item" role="menuitem" data-i="${i}">${ico(x.icono || "file-down")}<span><b>${esc(x.etiqueta)}</b>${x.detalle ? `<small>${esc(x.detalle)}</small>` : ""}</span></button>`).join("")}
        </div>
      </div>`);
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => opciones[b.dataset.i].onClick?.()));
    return PD.montar(destino, el);
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-menu", root).filter((m) => PD.once(m)).forEach((menu) => {
      const btn = menu.querySelector("[data-menu-trigger]") || menu.querySelector("button");
      const abrir = (si) => { menu.classList.toggle("is-open", si); btn.setAttribute("aria-expanded", si); };
      btn.addEventListener("click", (e) => { e.stopPropagation(); abrir(!menu.classList.contains("is-open")); });
      PD.$all(".pd-menu__item", menu).forEach((it) => it.addEventListener("click", () => { abrir(false); btn.focus(); }));
      document.addEventListener("click", (e) => !menu.contains(e.target) && abrir(false));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("is-open")) { abrir(false); btn.focus(); }
      });
    });
  });
})();

/* ===== Pestañas de página (componentes/pestanas-pagina) ===== */
/* Pestañas de página (recommender/impact.tsx: Cross-selling / Upselling).
   PD.pestanas(destino, opciones) → { el, activa(), cambiar(key) } */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** opciones:
        pestanas: [{ key, label, icono, contenido }]
          contenido: HTML (string), un Elemento (se conserva su estado) o fn(key) → HTML | Elemento
        activa: key inicial (por defecto la primera)
        onCambio(key)
      Teclado: ← → Inicio Fin entre pestañas. */
  PD.pestanas = (destino, { pestanas = [], activa, onCambio } = {}) => {
    const id = PD.uid("pd-pest");
    let actual = pestanas.some((p) => p.key === activa) ? activa : pestanas[0] && pestanas[0].key;

    const el = html(`
      <div class="pd-pestanas">
        <div class="pd-pestanas__barra-wrap">
          <div class="pd-pestanas__barra" role="tablist">
            ${pestanas.map((p) => `
              <button type="button" class="pd-pestanas__tab" role="tab" id="${id}-${esc(p.key)}" data-key="${esc(p.key)}"
                aria-controls="${id}-panel">${ico(p.icono)}<span>${esc(p.label)}</span></button>`).join("")}
          </div>
        </div>
        <div class="pd-pestanas__panel" role="tabpanel" id="${id}-panel" tabindex="0"></div>
      </div>`);
    const panel = el.querySelector(".pd-pestanas__panel");
    const tabs = PD.$all(".pd-pestanas__tab", el);

    const pintar = (animar) => {
      tabs.forEach((t) => {
        const si = t.dataset.key === actual;
        t.classList.toggle("is-activo", si);
        t.setAttribute("aria-selected", si);
        t.tabIndex = si ? 0 : -1;
      });
      const p = pestanas.find((x) => x.key === actual);
      panel.setAttribute("aria-labelledby", `${id}-${actual}`);
      let c = p ? p.contenido : "";
      if (typeof c === "function") c = c(actual);
      panel.replaceChildren();
      if (c instanceof Node) panel.appendChild(c);
      else panel.innerHTML = c == null ? "" : String(c);
      if (animar) {
        panel.classList.remove("is-entrando");
        void panel.offsetWidth; // reinicia la animación
        panel.classList.add("is-entrando");
      }
      PD.init(panel);
    };

    const cambiar = (key, enfocar = false) => {
      if (key === actual || !pestanas.some((p) => p.key === key)) return;
      actual = key;
      pintar(true);
      if (enfocar) el.querySelector(`.pd-pestanas__tab[data-key="${CSS.escape(key)}"]`).focus();
      onCambio && onCambio(key);
    };

    el.querySelector(".pd-pestanas__barra").addEventListener("click", (e) => {
      const t = e.target.closest(".pd-pestanas__tab");
      if (t) cambiar(t.dataset.key);
    });
    el.querySelector(".pd-pestanas__barra").addEventListener("keydown", (e) => {
      const i = tabs.findIndex((t) => t.dataset.key === actual);
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      cambiar(tabs[j].dataset.key, true);
    });

    pintar(false);
    montar(destino, el);
    return { el, activa: () => actual, cambiar: (k) => cambiar(k) };
  };
})();

/* ===== Popover (componentes/popover) ===== */
/* Popover base: caja flotante anclada a un botón. La usan los selectores
   de fecha/mes, la sesión de usuario, etc. */
(function () {
  "use strict";
  const PD = window.PD;

  /** Abre un popover bajo `ancla` (elemento). contenido: HTML o elemento.
      Opciones: ancho (px), alinear: "inicio" | "centro" | "fin", clase extra, alCerrar().
      Se cierra con clic fuera, Esc o .cerrar(). Se reacomoda en scroll/resize
      y nunca se sale de la ventana (12 px de margen).
      Regresa { el, cerrar() }. */
  PD.popover = (ancla, contenido, { ancho, alinear = "inicio", clase = "", alCerrar } = {}) => {
    const el = document.createElement("div");
    el.className = `pd-popover ${clase}`.trim();
    el.setAttribute("role", "dialog");
    if (ancho) el.style.width = `${ancho}px`;
    if (typeof contenido === "string") el.innerHTML = contenido;
    else el.appendChild(contenido);
    document.body.appendChild(el);
    ancla.setAttribute("aria-expanded", "true");

    const colocar = () => {
      const r = ancla.getBoundingClientRect();
      const w = el.offsetWidth, h = el.offsetHeight;
      let x = alinear === "fin" ? r.right - w : alinear === "centro" ? r.left + r.width / 2 - w / 2 : r.left;
      x = Math.max(12, Math.min(x, innerWidth - w - 12));
      let y = r.bottom + 8;
      if (y + h > innerHeight - 12 && r.top - h - 8 > 12) y = r.top - h - 8; // arriba si no cabe abajo
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    };
    colocar();
    addEventListener("scroll", colocar, true);
    addEventListener("resize", colocar);

    let quitar;
    const cerrar = () => {
      if (!el.isConnected) return;
      const focoDentro = el.contains(document.activeElement);
      el.remove();
      quitar && quitar();
      removeEventListener("scroll", colocar, true);
      removeEventListener("resize", colocar);
      ancla.setAttribute("aria-expanded", "false");
      // El foco regresa al botón que lo abrió (si estaba dentro del popover o en ningún lado)
      if (focoDentro || document.activeElement === document.body) ancla.focus({ preventScroll: true });
      alCerrar && alCerrar();
    };
    // clic en el ancla no debe cerrarlo y volverlo a abrir
    quitar = PD.alSalir({ contains: (t) => el.contains(t) || ancla.contains(t) }, cerrar);
    PD.init(el);
    return { el, cerrar, colocar };
  };

  /** Atajo: el botón abre/cierra un popover cuyo contenido arma crear(cerrar). */
  PD.conPopover = (boton, crear, opciones = {}) => {
    let actual = null;
    boton.addEventListener("click", () => {
      if (actual && actual.el.isConnected) { actual.cerrar(); actual = null; return; }
      actual = PD.popover(boton, crear(() => actual && actual.cerrar()), opciones);
    });
  };
})();

/* ===== Sesión de usuario (componentes/sesion-usuario) ===== */
/* Sesión de usuario: botón redondo + popover con correo y "Cerrar sesión". */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Botón de sesión.
      correo: texto que se muestra en el popover.
      tema: "oscuro" (header navy) | "claro" (fondos blancos).
      onCerrar(): se llama al pulsar "Cerrar sesión". Si regresa una promesa,
        el botón se queda en "Cerrando sesión…" hasta que termine.
      Regresa el botón. */
  PD.sesionUsuario = (destino, { correo = "", tema = "oscuro", onCerrar } = {}) => {
    const boton = html(`<button type="button" class="pd-sesion pd-sesion--${tema === "claro" ? "claro" : "oscuro"}"
      title="${esc(correo || "Sesión")}" aria-label="Sesión de usuario" aria-haspopup="dialog" aria-expanded="false">${ico("user-round")}</button>`);

    PD.conPopover(boton, (cerrar) => {
      const caja = html(`<div>
        <p class="pd-sesion-pop__rotulo">Sesión iniciada como</p>
        <p class="pd-sesion-pop__correo" title="${esc(correo)}">${esc(correo)}</p>
        <button type="button" class="pd-sesion-pop__salir">${ico("log-out")}<span>Cerrar sesión</span></button>
      </div>`);
      const salir = caja.querySelector(".pd-sesion-pop__salir");
      salir.addEventListener("click", async () => {
        salir.disabled = true;
        salir.querySelector("span").textContent = "Cerrando sesión…";
        try { await (onCerrar && onCerrar()); }
        catch (err) {
          console.error("Polydata:", err);
          salir.disabled = false;
          salir.querySelector("span").textContent = "Cerrar sesión";
        }
      });
      return caja;
    }, { alinear: "fin", clase: "pd-sesion-pop" });

    return montar(destino, boton);
  };
})();

/* ===== Chip toggle (componentes/chip-toggle) ===== */
/* Chip toggle (recommender/buyback.tsx: "Solo con oportunidad" y "Ver/Ocultar fuera de mix").
   PD.chipToggle(destino, opciones) → { el, activo(), fijar(bool) }
   También activa HTML escrito a mano:
     <button class="pd-chip-toggle" aria-pressed="false" data-texto="…" data-texto-activo="…"
             data-icono="zap" data-icono-activo="zap"><span class="pd-chip-toggle__texto">…</span></button>
   y avisa con el evento "pd-cambio" (detail: { activo }). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Pinta texto e ícono según aria-pressed. */
  const pintar = (b) => {
    const on = b.getAttribute("aria-pressed") === "true";
    const d = b.dataset;
    const texto = on ? d.textoActivo || d.texto : d.texto;
    const icono = on ? d.iconoActivo || d.icono : d.icono;
    let t = b.querySelector(".pd-chip-toggle__texto");
    if (!t) {
      t = document.createElement("span");
      t.className = "pd-chip-toggle__texto";
      t.textContent = b.textContent.trim();
      b.textContent = "";
      b.appendChild(t);
    }
    if (texto != null) t.textContent = texto;
    if (icono && b.dataset.iconoPintado !== icono) {
      b.querySelectorAll(".pd-chip-toggle__icono").forEach((x) => x.remove());
      b.prepend(PD.html(`<span class="pd-chip-toggle__icono">${ico(icono)}</span>`));
      b.dataset.iconoPintado = icono;
      PD.icons();
    }
  };

  const activar = (b) => {
    if (!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", "false");
    if (!b.getAttribute("type")) b.setAttribute("type", "button");
    pintar(b);
    b.addEventListener("click", () => {
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      pintar(b);
      b.dispatchEvent(new CustomEvent("pd-cambio", { bubbles: true, detail: { activo: on } }));
    });
  };

  /** opciones:
        texto: "Solo con oportunidad"
        textoActivo: "Mostrando solo con oportunidad"  (por defecto el mismo texto)
        icono: "zap"   iconoActivo: (por defecto el mismo; p. ej. "eye-off" → "eye")
        activo: false
        variante: "oportunidad" | "navy"
        onCambio(activo) */
  PD.chipToggle = (destino, {
    texto = "", textoActivo, icono, iconoActivo, activo = false, variante = "oportunidad", onCambio,
  } = {}) => {
    const el = html(`
      <button type="button" class="pd-chip-toggle${variante === "navy" ? " pd-chip-toggle--navy" : ""}"
        aria-pressed="${!!activo}" data-texto="${esc(texto)}"
        ${textoActivo != null ? `data-texto-activo="${esc(textoActivo)}"` : ""}
        ${icono ? `data-icono="${esc(icono)}"` : ""} ${iconoActivo ? `data-icono-activo="${esc(iconoActivo)}"` : ""}>
        <span class="pd-chip-toggle__texto"></span>
      </button>`);
    PD.once(el);
    activar(el);
    if (onCambio) el.addEventListener("pd-cambio", (e) => onCambio(e.detail.activo));
    montar(destino, el);
    return {
      el,
      activo: () => el.getAttribute("aria-pressed") === "true",
      fijar: (v) => { el.setAttribute("aria-pressed", String(!!v)); pintar(el); },
    };
  };

  PD.alIniciar((root) => {
    const lista = root.matches && root.matches(".pd-chip-toggle") ? [root] : PD.$all(".pd-chip-toggle", root);
    lista.filter((b) => PD.once(b)).forEach(activar);
  });
})();

/* ===== Multiselect con chips (componentes/multiselect) ===== */
/* Multiselect (design system: Multiselect): chips de lo elegido, búsqueda, "Seleccionar todo (N)" y Cancelar / Aplicar.
   Lo que se marca no cambia nada hasta "Aplicar"; Cancelar, Esc o clic fuera lo descartan.
   PD.multiselect(destino, opciones) o HTML .pd-select ya escrito.
   Emite "pd:change" con detail.values al aplicar. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;

  /** HTML del multiselect. opciones: ["A", "B"] o [{ valor, texto, detalle }]. */
  PD.multiselectHtml = ({ id = "", opciones = [], placeholder = "Todos", seleccion = [], buscar = true, maxChips = 3 } = {}) => `
    <div class="pd-select" data-id="${esc(id)}" data-placeholder="${esc(placeholder)}" data-max-chips="${maxChips}">
      <button type="button" class="pd-select__trigger" aria-expanded="false" aria-haspopup="listbox"></button>
      <div class="pd-select__menu">
        ${buscar ? `<div class="pd-select__search">${ico("search")}<input type="text" placeholder="Buscar…" aria-label="Buscar opciones" /></div>` : ""}
        <button type="button" class="pd-select__all" data-action="all"><span class="pd-check">${ico("check")}</span>Seleccionar todo<span class="pd-select__n">${opciones.length}</span></button>
        <div class="pd-select__list" role="listbox" aria-multiselectable="true">
          ${opciones.map((o) => {
            const v = typeof o === "object" ? o.valor : o;
            const t = typeof o === "object" ? o.texto ?? o.valor : o;
            const d = typeof o === "object" && o.detalle ? `<small>${esc(o.detalle)}</small>` : "";
            return `<div class="pd-option ${seleccion.includes(v) ? "is-selected" : ""}" data-value="${esc(v)}" role="option"><span class="pd-check">${ico("check")}</span><span>${esc(t)}${d}</span></div>`;
          }).join("")}
        </div>
        <div class="pd-select__foot">
          <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm" data-action="cancel">Cancelar</button>
          <button type="button" class="pd-btn pd-btn--primary pd-btn--sm" data-action="apply">Aplicar</button>
        </div>
      </div>
    </div>`;

  /** Arma un campo con rótulo (ícono opcional y "Limpiar" cuando hay algo elegido) + multiselect. onCambio(valores). */
  PD.multiselect = (destino, { etiqueta, icono, onCambio, ...opciones } = {}) => {
    const el = PD.html(`<div class="pd-field">
      ${etiqueta ? `<div class="pd-field__top"><span class="pd-field__label">${icono ? ico(icono) : ""}${esc(etiqueta)}</span><button type="button" class="pd-btn pd-btn--clear" hidden>${ico("filter-x")}Limpiar</button></div>` : ""}
      ${PD.multiselectHtml(opciones)}</div>`);
    if (onCambio) el.addEventListener("pd:change", (e) => onCambio(e.detail.values));
    return PD.montar(destino, el);
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-select", root).filter((s) => PD.once(s)).forEach((sel) => {
      const trigger = sel.querySelector(".pd-select__trigger");
      const opts = PD.$all(".pd-option", sel);
      const search = sel.querySelector(".pd-select__search input");
      const placeholder = sel.dataset.placeholder || "Seleccionar…";
      const max = Number(sel.dataset.maxChips || 3);
      const field = sel.closest(".pd-field");
      const clearBtn = field && field.querySelector(".pd-btn--clear");
      let applied = opts.filter((o) => o.classList.contains("is-selected")).map((o) => o.dataset.value);
      const texto = (v) => { const o = opts.find((x) => x.dataset.value === v); return o ? o.querySelector("span:last-child")?.firstChild?.textContent || v : v; };

      const paint = () => {
        trigger.innerHTML = "";
        if (!applied.length) {
          trigger.insertAdjacentHTML("beforeend", `<span class="pd-select__placeholder">${esc(placeholder)}</span>`);
        } else {
          applied.slice(0, max).forEach((v) => {
            const chip = document.createElement("span");
            chip.className = "pd-chip";
            chip.innerHTML = `<span class="pd-chip__t" title="${esc(texto(v))}">${esc(texto(v))}</span><button type="button" aria-label="Quitar ${esc(texto(v))}">${ico("x")}</button>`;
            chip.querySelector("button").addEventListener("click", (e) => {
              e.stopPropagation();
              applied = applied.filter((x) => x !== v);
              sync(); paint(); emit();
            });
            trigger.appendChild(chip);
          });
          trigger.insertAdjacentHTML("beforeend", `<span class="pd-chip pd-chip--more" hidden></span>`);
        }
        trigger.insertAdjacentHTML("beforeend", ico("chevron-down", 'class="pd-select__chevron"'));
        if (clearBtn) clearBtn.hidden = !applied.length;
        PD.icons();
        ajustar();
      };
      // Máximo `max` chips y solo los que caben en la caja; el resto va en "+N"
      const ajustar = () => {
        if (!applied.length) return;
        PD.ajustarChips(trigger, PD.$all(".pd-chip:not(.pd-chip--more)", trigger), trigger.querySelector(".pd-chip--more"), applied.length);
      };
      if (window.ResizeObserver) new ResizeObserver(ajustar).observe(trigger);
      const todoBtn = sel.querySelector('[data-action="all"]');
      // "Seleccionar todo" se ve marcado cuando todas las opciones lo están
      const marcarTodo = () => todoBtn && todoBtn.classList.toggle("is-todo", opts.length > 0 && opts.every((o) => o.classList.contains("is-selected")));
      const sync = () => { opts.forEach((o) => o.classList.toggle("is-selected", applied.includes(o.dataset.value))); marcarTodo(); };
      const emit = () => sel.dispatchEvent(new CustomEvent("pd:change", { bubbles: true, detail: { values: applied.slice() } }));
      const close = () => { sel.classList.remove("is-open"); trigger.setAttribute("aria-expanded", "false"); };

      trigger.addEventListener("click", () => {
        const open = !sel.classList.contains("is-open");
        PD.$all(".pd-select.is-open").forEach((o) => o.classList.remove("is-open"));
        if (open) { sync(); sel.classList.add("is-open"); trigger.setAttribute("aria-expanded", "true"); search && search.focus(); }
      });
      opts.forEach((o) => o.addEventListener("click", () => o.classList.toggle("is-selected")));
      search && search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        opts.forEach((o) => (o.hidden = q && !o.textContent.toLowerCase().includes(q)));
      });
      const act = (name, fn) => { const b = sel.querySelector(`[data-action="${name}"]`); b && b.addEventListener("click", fn); };
      opts.forEach((o) => o.addEventListener("click", marcarTodo));
      act("all", () => {
        const visible = opts.filter((o) => !o.hidden);
        const allOn = visible.every((o) => o.classList.contains("is-selected"));
        visible.forEach((o) => o.classList.toggle("is-selected", !allOn));
        marcarTodo();
      });
      // Cancelar: descarta lo marcado y cierra
      act("cancel", () => { sync(); close(); trigger.focus(); });
      act("apply", () => {
        applied = opts.filter((o) => o.classList.contains("is-selected")).map((o) => o.dataset.value);
        paint(); close(); emit();
      });
      clearBtn && clearBtn.addEventListener("click", () => { applied = []; sync(); paint(); emit(); });
      // Clic fuera o Esc: se descarta lo marcado sin aplicar
      document.addEventListener("click", (e) => { if (!sel.contains(e.target) && sel.classList.contains("is-open")) { sync(); close(); } });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sel.classList.contains("is-open")) { sync(); close(); trigger.focus(); } });
      // API por elemento: sel.pdValores() / sel.pdFijar([..])
      sel.pdValores = () => applied.slice();
      sel.pdFijar = (vals) => { applied = vals.slice(); sync(); paint(); emit(); };
      paint();
    });
  });
})();

/* ===== Multiselect con colores (componentes/multiselect-colores) ===== */
/* Multiselect con colores (forecaster/components/MultiSelectDropdownWithColor.tsx).
   PD.multiselectColores(destino, opciones) → { el, valor(), fijar(lista), abrir(), cerrar() } */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** opciones:
        etiqueta: "Sucursales"
        opciones: ["CDMX-01", …]
        valor: ["CDMX-01"]                  seleccionadas (aplicadas)
        colores: { "CDMX-01": "series-3" }  opcional, un token por opción; los hex se ignoran
                                            y sin token cada opción toma su categoría por orden
        placeholder: "Seleccionar…"
        limite: 3                           chips visibles antes de "+N"
        onCambio(lista)                     al Aplicar, al quitar un chip o con "Limpiar"
      La selección dentro del panel queda pendiente hasta "Aplicar (N)". */
  PD.multiselectColores = (destino, {
    etiqueta = "", opciones = [], valor = [], colores = {}, placeholder = "Seleccionar…", limite = 3, onCambio,
  } = {}) => {
    // Categoría por orden de la opción (series-1…), o el token que mande la página
    const color = (o) => `var(--${PD.colorToken(colores[o], PD.serieToken(Math.max(0, opciones.indexOf(o))))})`;
    let actual = valor.filter((v) => opciones.includes(v));
    let pendiente = actual.slice();
    let abierto = false;
    let busqueda = "";
    const id = PD.uid("pd-msc");

    const el = html(`
      <div class="pd-msc">
        <div class="pd-msc__cabeza">
          <label class="pd-msc__etiqueta" id="${id}-l">${esc(etiqueta)}</label>
          <button type="button" class="pd-msc__limpiar-todo" hidden>${ico("filter-x")}Limpiar</button>
        </div>
        <div class="pd-msc__disparador" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-l">
          <div class="pd-msc__chips"></div>
          <span class="pd-msc__chevron">${ico("chevron-down")}</span>
        </div>
      </div>`);
    const disparador = el.querySelector(".pd-msc__disparador");
    const chips = el.querySelector(".pd-msc__chips");
    const limpiarTodo = el.querySelector(".pd-msc__limpiar-todo");
    let panel = null;

    const avisar = () => onCambio && onCambio(actual.slice());

    const pintarChips = () => {
      limpiarTodo.hidden = actual.length === 0;
      if (!actual.length) {
        chips.innerHTML = `<span class="pd-msc__placeholder">${esc(placeholder)}</span>`;
        return;
      }
      chips.innerHTML = actual.slice(0, limite).map((v) => `
        <span class="pd-msc__chip">
          <span class="pd-msc__punto" style="background:${esc(color(v))}"></span><span title="${esc(v)}">${esc(v)}</span>
          <button type="button" class="pd-msc__quitar" data-v="${esc(v)}" aria-label="Quitar ${esc(v)}">${ico("x")}</button>
        </span>`).join("") + `<span class="pd-msc__mas" hidden></span>`;
      PD.icons();
      ajustar();
    };
    // Máximo `limite` chips y solo los que caben; el resto va en "+N"
    const ajustar = () => {
      if (!actual.length) return;
      PD.ajustarChips(chips, PD.$all(".pd-msc__chip", chips), chips.querySelector(".pd-msc__mas"), actual.length);
    };
    if (window.ResizeObserver) new ResizeObserver(ajustar).observe(chips);

    const pintarLista = () => {
      if (!panel) return;
      const q = busqueda.toLowerCase();
      const filtradas = opciones.filter((o) => o.toLowerCase().includes(q));
      panel.querySelector(".pd-msc__lista").innerHTML = filtradas.length
        ? filtradas.map((o) => {
            const si = pendiente.includes(o);
            const c = esc(color(o));
            return `<div class="pd-msc__opcion${si ? " is-sel" : ""}" role="option" aria-selected="${si}" tabindex="-1" data-v="${esc(o)}">
              <span class="pd-msc__check">${si ? ico("check") : ""}</span>
              <span class="pd-msc__nombre"><span class="pd-msc__punto" style="background:${c}"></span><span>${esc(o)}</span></span>
            </div>`;
          }).join("")
        : `<div class="pd-msc__vacio">Sin resultados</div>`;
      panel.querySelector(".pd-msc__aplicar").textContent = `Aplicar (${pendiente.length})`;
      PD.icons();
    };

    const fuera = (e) => { if (!el.contains(e.target)) cerrar(); };
    const tecla = (e) => { if (e.key === "Escape") { cerrar(); disparador.focus(); } };

    function abrir() {
      if (abierto) return;
      abierto = true;
      pendiente = actual.slice();
      busqueda = "";
      el.classList.add("is-open");
      disparador.setAttribute("aria-expanded", "true");
      panel = html(`
        <div class="pd-msc__panel">
          <div class="pd-msc__buscar"><input type="text" placeholder="Buscar..." aria-label="Buscar" /></div>
          <div class="pd-msc__lista pd-scroll" role="listbox" aria-multiselectable="true"></div>
          <div class="pd-msc__pie">
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-msc__cancelar">Cancelar</button>
            <button type="button" class="pd-btn pd-btn--primary pd-btn--sm pd-msc__aplicar">Aplicar (0)</button>
          </div>
        </div>`);
      el.appendChild(panel);
      const input = panel.querySelector("input");
      input.addEventListener("input", () => { busqueda = input.value; pintarLista(); });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); const o = panel.querySelector(".pd-msc__opcion"); o && o.focus(); }
      });
      panel.addEventListener("click", (e) => {
        e.stopPropagation();
        const op = e.target.closest(".pd-msc__opcion");
        if (op) {
          const v = op.dataset.v;
          pendiente = pendiente.includes(v) ? pendiente.filter((x) => x !== v) : [...pendiente, v];
          pintarLista();
          const de = panel.querySelector(`.pd-msc__opcion[data-v="${CSS.escape(v)}"]`);
          de && de.focus();
          return;
        }
        // Cancelar: descarta lo marcado (la selección pendiente) y cierra
        if (e.target.closest(".pd-msc__cancelar")) { cerrar(); disparador.focus(); return; }
        if (e.target.closest(".pd-msc__aplicar")) {
          actual = pendiente.slice();
          pintarChips();
          avisar();
          cerrar();
          disparador.focus();
        }
      });
      panel.addEventListener("keydown", (e) => {
        const op = e.target.closest(".pd-msc__opcion");
        if (!op) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); op.click(); }
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const sig = e.key === "ArrowDown" ? op.nextElementSibling : op.previousElementSibling;
          if (sig) sig.focus(); else if (e.key === "ArrowUp") input.focus();
        }
      });
      pintarLista();
      document.addEventListener("mousedown", fuera);
      document.addEventListener("keydown", tecla);
      setTimeout(() => input.focus(), 0);
    }

    function cerrar() {
      if (!abierto) return;
      abierto = false;
      el.classList.remove("is-open");
      disparador.setAttribute("aria-expanded", "false");
      panel && panel.remove();
      panel = null;
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    }

    disparador.addEventListener("click", (e) => {
      const quitar = e.target.closest(".pd-msc__quitar");
      if (quitar) {
        e.stopPropagation();
        actual = actual.filter((v) => v !== quitar.dataset.v);
        pendiente = pendiente.filter((v) => v !== quitar.dataset.v);
        pintarChips();
        pintarLista();
        return avisar();
      }
      abierto ? cerrar() : abrir();
    });
    disparador.addEventListener("keydown", (e) => {
      if (e.target !== disparador) return;
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); abrir(); }
    });
    limpiarTodo.addEventListener("click", (e) => {
      e.stopPropagation();
      actual = [];
      pendiente = [];
      pintarChips();
      pintarLista();
      avisar();
    });

    pintarChips();
    montar(destino, el);
    return {
      el,
      valor: () => actual.slice(),
      fijar: (lista = []) => { actual = lista.filter((v) => opciones.includes(v)); pintarChips(); },
      abrir,
      cerrar,
    };
  };
})();

/* ===== Medidor de nivel de servicio (componentes/nivel-servicio) ===== */
/* Nivel de servicio (design system: NivelServicio): PD.nivelServicio(destino, opciones) y PD.z(p).
   Tarjeta con título, arco de media vuelta arrastrable (valor y z al centro), el valor recomendado marcado,
   atajos como Chip, un botón ↺ para volver al recomendado (solo si cambió) y un pie opcional. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Inversa de la normal estándar (Acklam): z para un nivel de servicio. */
  PD.z = (p) => {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p <= 0 || p >= 1) return NaN;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };

  const pct = (v) => `${(v * 100).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const pctCorto = (v) => `${(v * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}%`;

  /** valor, recomendado, min y max van de 0 a 1 (por omisión 95 %, 95 %, 50 % y 99.9 %).
      presets: atajos. pie: [{ etiqueta, valor }] de uno a tres datos (Lead time, Review period…); sin pie, no hay pie.
      onChange(valor, z) con 100 ms de espera mientras se arrastra.
      Flechas: 0.1 % por paso; con Shift, 1 %. Regresa { el, valor(), fijar(v) }. */
  PD.nivelServicio = (destino, {
    titulo = "Nivel de servicio", valor = 0.95, recomendado, min = 0.5, max = 0.999,
    presets = [0.9, 0.95, 0.975, 0.99], pie = [], onChange,
  } = {}) => {
    const reco = recomendado ?? valor;
    const R = 100, CX = 120, CY = 120, ST = 12;
    const lim = (v) => Math.min(max, Math.max(min, v));
    const punto = (v) => { const a = Math.PI + ((v - min) / (max - min)) * Math.PI; return [CX + R * Math.cos(a), CY + R * Math.sin(a)]; };
    let sl = lim(valor), espera;

    const el = html(`
      <section class="pd-nivel">
        <div class="pd-nivel__cab">
          <h3 class="pd-nivel__titulo">${esc(titulo)}</h3>
          <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon" data-volver hidden
            aria-label="Volver al valor recomendado (${pctCorto(reco)})" data-tooltip="Volver al valor recomendado (${pctCorto(reco)})">${ico("rotate-ccw")}</button>
        </div>
        <div class="pd-nivel__medidor">
          <svg viewBox="0 0 240 136" aria-hidden="false">
            <path d="M20 120 A100 100 0 0 1 220 120" fill="none" stroke="var(--border-soft)" stroke-width="${ST}" stroke-linecap="round" />
            <path data-tramo fill="none" stroke="var(--navy)" stroke-width="${ST}" stroke-linecap="round" />
            <circle data-reco r="4" fill="var(--white)" stroke="var(--ink-muted)" stroke-width="2"><title>Recomendado: ${pctCorto(reco)}</title></circle>
            <g class="pd-nivel__perilla" tabindex="0" role="slider" aria-label="${esc(titulo)}" aria-valuemin="${min * 100}" aria-valuemax="${max * 100}">
              <circle data-perilla r="10" fill="var(--white)" stroke="var(--navy)" stroke-width="2" />
            </g>
          </svg>
          <div class="pd-nivel__centro"><b data-pct></b><span data-z></span></div>
        </div>
        <div class="pd-nivel__limites"><span>${pctCorto(min)}</span><span>${pctCorto(max)}</span></div>
        <div class="pd-nivel__atajos">${presets.map((p) => `<button type="button" class="pd-chip-toggle" data-p="${p}">${pctCorto(p)}</button>`).join("")}</div>
        ${pie.length ? `<div class="pd-nivel__pie">${pie.map((d) => `<div><span>${esc(d.etiqueta)}</span><b>${esc(d.valor)}</b></div>`).join("")}</div>` : ""}
      </section>`);
    // Los atajos son chips de "elegir uno": no usan la lógica de prender y apagar
    el.querySelectorAll("[data-p]").forEach((b) => PD.once(b));
    const svg = el.querySelector("svg"), perilla = el.querySelector(".pd-nivel__perilla");
    const volver = el.querySelector("[data-volver]");

    const pintar = () => {
      const [x, y] = punto(sl), [rx, ry] = punto(lim(reco));
      el.querySelector("[data-tramo]").setAttribute("d", `M20 120 A100 100 0 0 1 ${x} ${y}`);
      const k = el.querySelector("[data-perilla]"); k.setAttribute("cx", x); k.setAttribute("cy", y);
      const r = el.querySelector("[data-reco]"); r.setAttribute("cx", rx); r.setAttribute("cy", ry);
      el.querySelector("[data-pct]").textContent = pct(sl);
      el.querySelector("[data-z]").textContent = `z = ${PD.z(sl).toFixed(3)}`;
      perilla.setAttribute("aria-valuenow", (sl * 100).toFixed(1));
      perilla.setAttribute("aria-valuetext", pct(sl));
      el.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.p) - sl) < 0.0005)));
      volver.hidden = Math.abs(sl - reco) < 0.0005;
    };
    const avisar = () => { clearTimeout(espera); espera = setTimeout(() => onChange && onChange(sl, PD.z(sl)), 100); };
    const fijar = (v) => { sl = lim(Math.round(v * 1000) / 1000); pintar(); avisar(); };
    const desdePunto = (e) => {
      const r = svg.getBoundingClientRect(), f = 240 / r.width;
      const x = (e.clientX - r.left) * f - CX, y = Math.min(0, (e.clientY - r.top) * f - CY);
      let a = Math.atan2(y, x); if (a > 0) a = x < 0 ? Math.PI : 0; // debajo del arco: al extremo más cercano
      const t = (a < 0 ? a + 2 * Math.PI : a === 0 ? 2 * Math.PI : a) - Math.PI;
      fijar(min + (t / Math.PI) * (max - min));
    };
    svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); el.classList.add("is-arrastrando"); desdePunto(e); });
    svg.addEventListener("pointermove", (e) => svg.hasPointerCapture(e.pointerId) && desdePunto(e));
    svg.addEventListener("pointerup", () => el.classList.remove("is-arrastrando"));
    perilla.addEventListener("keydown", (e) => {
      const paso = e.shiftKey ? 0.01 : 0.001;
      const d = { ArrowRight: paso, ArrowUp: paso, ArrowLeft: -paso, ArrowDown: -paso }[e.key];
      if (d) { e.preventDefault(); fijar(sl + d); }
    });
    el.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => fijar(Number(b.dataset.p))));
    volver.addEventListener("click", () => { fijar(reco); perilla.focus(); });
    pintar();
    montar(destino, el);
    return { el, valor: () => sl, fijar };
  };
})();

/* ===== Tarjeta de nivel de servicio (componentes/nivel-servicio-tarjeta) ===== */
/* Nivel de servicio en tarjeta (Buyer, Producer y Supplier): la misma tarjeta de PD.nivelServicio con el pie
   de cada módulo. PD.nivelServicioTarjeta(destino, opciones) → { el, valor(), fijar(v) } */
(function () {
  "use strict";
  const PD = window.PD;

  /** leadTime + etiquetaLead ("Lead time" o "Production time") y reviewPeriod + etiquetaReview arman el pie;
      también minimo y maximo (límites). Sin esos datos no hay pie. El resto de opciones pasa a PD.nivelServicio. */
  PD.nivelServicioTarjeta = (destino, {
    leadTime, etiquetaLead = "Lead time", reviewPeriod, etiquetaReview = "Review period", minimo, maximo, ...resto
  } = {}) => {
    const pie = [];
    if (leadTime != null) pie.push({ etiqueta: etiquetaLead, valor: leadTime });
    if (reviewPeriod != null) pie.push({ etiqueta: etiquetaReview, valor: reviewPeriod });
    if (minimo != null) pie.push({ etiqueta: "Mínimo", valor: minimo });
    if (maximo != null) pie.push({ etiqueta: "Máximo", valor: maximo });
    return PD.nivelServicio(destino, { ...resto, pie });
  };
})();

/* ===== Deslizador de nivel de servicio (componentes/deslizador-nivel-servicio) ===== */
/* Deslizador de nivel de servicio (design system: NivelServicio, forma Deslizador):
   PD.deslizadorNivelServicio(destino, opciones). Para cuando el nivel cambia una tabla o una gráfica de la
   misma página (Replenisher, Supplier). Barra de 1 % a 99.9 % sobre un eje continuo: cada "nueve"
   (90 → 99 → 99.9 %) avanza lo mismo, así que la zona de decisión ocupa unos 2/3 del ancho. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const nf = (n) => Math.round(n).toLocaleString("es-MX");
  const pct = (v) => `${(v * 100).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  const pctCorto = (v) => `${(v * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })} %`;
  // Marcas rotuladas bajo la barra: sin los límites (van a los lados) ni 80 % y 97.5 % (se encimarían)
  const MARCAS = [0.5, 0.9, 0.95, 0.99];

  /** opciones:
        titulo: "Nivel de servicio" (o "Intervalo de confianza")
        valor, recomendado (de 0 a 1; por omisión 95 %), min = 0.01, max = 0.999
        presets: atajos (por omisión 90, 95, 97.5 y 99 %)
        unidad: "piezas" · enColumna: true en una columna lateral junto a una tabla (desde 1280 px)
        calcular(nivel) → { safetyStock, optimo }: con él, bajo la barra va la frase de qué cambia contra el
          recomendado (no va en columna); con totales: true, además las dos cajas de totales
        ayuda(nivel) → texto de la ⓘ del título (cada módulo explica algo distinto)
        tecleable: el % se escribe en un campo (no está en el DS)
        onChange(valor, z) con 100 ms de espera mientras se arrastra
      Flechas: 0.1 % por paso; con Shift, 1 %. Regresa { el, valor(), fijar(v) }. */
  PD.deslizadorNivelServicio = (destino, {
    titulo = "Nivel de servicio", valor = 0.95, recomendado, min = 0.01, max = 0.999,
    presets = [0.9, 0.95, 0.975, 0.99], unidad = "piezas", enColumna = false, calcular, totales = false,
    ayuda, tecleable = false, onChange,
  } = {}) => {
    const reco = recomendado ?? valor;
    const lim = (v) => Math.min(max, Math.max(min, Math.round(v * 1000) / 1000));
    const rareza = (p) => -Math.log10(1 - p);
    const u0 = rareza(min), u1 = rareza(max);
    const aPos = (p) => (rareza(lim(p)) - u0) / (u1 - u0);
    const aNivel = (t) => 1 - 10 ** -(u0 + Math.min(1, Math.max(0, t)) * (u1 - u0));
    let sl = lim(valor), arrastrando = false, espera;

    const textoAyuda = (n) => ayuda ? ayuda(n)
      : enColumna
        ? `Con ${pctCorto(n)}, el inventario alcanza para la demanda en ${pctCorto(n)} de las semanas; el resto se espera desabasto. Subir el nivel de servicio aumenta el safety stock y, con él, el inventario óptimo de cada producto y sucursal en la tabla.`
        : "Subir el nivel de servicio aumenta el safety stock y, con él, el inventario óptimo de cada producto y sucursal en la tabla.";

    const el = html(`
      <section class="pd-deslizador-nivel${enColumna ? " pd-deslizador-nivel--columna" : ""}">
        <div class="pd-deslizador-nivel__cab">
          <div class="pd-deslizador-nivel__valor">
            <span class="pd-deslizador-nivel__titulo">${esc(titulo)}
              <button type="button" class="pd-pron__ayuda" aria-haspopup="dialog" aria-expanded="false" aria-label="Qué cambia con ${esc(titulo.toLowerCase())}" title="Qué cambia con ${esc(titulo.toLowerCase())}">${ico("info")}</button>
            </span>
            ${tecleable
              ? `<label class="pd-deslizador-nivel__campo" title="Escribe el nivel de servicio"><input type="text" inputmode="decimal" aria-label="Nivel de servicio en %" data-campo /><span aria-hidden="true">%</span></label>`
              : `<b data-pct></b>`}
            <span data-z></span>
          </div>
          <div class="pd-nivel__atajos pd-nivel-atajos">
            ${presets.map((p) => `<button type="button" class="pd-chip-toggle" data-p="${p}">${pctCorto(p)}</button>`).join("")}
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon" data-volver
              aria-label="Volver al valor recomendado (${pctCorto(reco)})" data-tooltip="Volver al valor recomendado (${pctCorto(reco)})">${ico("rotate-ccw")}</button>
          </div>
        </div>
        <div class="pd-deslizador-nivel__barra">
          <span class="pd-deslizador-nivel__limite">${pctCorto(min)}</span>
          <div class="pd-deslizador-nivel__pista">
            <span class="pd-deslizador-nivel__recomendado" style="left:${aPos(reco) * 100}%" title="Recomendado: ${pctCorto(reco)}"></span>
            <input type="range" min="0" max="1000" step="1" aria-label="${esc(titulo)}" />
            <div class="pd-deslizador-nivel__marcas" aria-hidden="true">
              ${MARCAS.filter((m) => m > min && m < max).map((m) => `<span style="left:${aPos(m) * 100}%">${pctCorto(m)}</span>`).join("")}
            </div>
          </div>
          <span class="pd-deslizador-nivel__limite">${pctCorto(max)}</span>
        </div>
        ${calcular && !enColumna ? `<div class="pd-nivel-efecto${totales ? "" : " pd-nivel-efecto--lectura"}" data-efecto></div>` : ""}
      </section>`);

    const rango = el.querySelector("input[type=range]");
    const campo = el.querySelector("[data-campo]");
    const volver = el.querySelector("[data-volver]");
    const efecto = el.querySelector("[data-efecto]");
    el.querySelectorAll("[data-p]").forEach((b) => PD.once(b)); // chips de "elegir uno": sin lógica de prender y apagar
    PD.conPopover(el.querySelector(".pd-pron__ayuda"), () => html(`<p class="pd-pron__ayuda-texto">${esc(textoAyuda(sl))}</p>`), { ancho: 280 });

    const aTexto = (v) => String(Math.round(v * 1000) / 10);
    const pintarEfecto = () => {
      if (!efecto) return;
      const a = calcular(sl), b = calcular(reco);
      const sube = sl > reco + 0.0005, baja = sl < reco - 0.0005;
      const semanas = (p) => ((1 - p) * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 });
      const d = Math.round(a.optimo - b.optimo);
      const cajas = totales ? `
        <dl class="pd-nivel-efecto__datos">
          <div><dt>Safety stock total</dt><dd><b>${nf(a.safetyStock)}</b> ${esc(unidad)}</dd></div>
          <div><dt>Inventario óptimo total</dt><dd><b>${nf(a.optimo)}</b> ${esc(unidad)}
            <span>${d === 0 ? "Nivel recomendado" : `${d > 0 ? "+" : "−"}${nf(Math.abs(d))} ${esc(unidad)} vs. nivel recomendado`}</span></dd></div>
        </dl>` : "";
      const frase = sube || baja
        ? `De ${pctCorto(reco)} a ${pctCorto(sl)} el desabasto esperado ${sube ? "baja" : "sube"} de ${semanas(reco)} a ${semanas(sl)} de cada 100 semanas, con ${nf(Math.abs(d))} ${esc(unidad)} ${sube ? "más" : "menos"} de inventario.`
        : `Con ${pctCorto(sl)}, el inventario alcanza para la demanda en ${pctCorto(sl)} de las semanas: se espera desabasto en ${semanas(sl)} de cada 100 semanas.`;
      efecto.innerHTML = `${cajas}<p class="pd-nivel-efecto__nota">${frase}</p>`;
      rango.setAttribute("aria-valuetext", `${pct(sl)}: ${nf(a.optimo)} ${unidad} de inventario óptimo`);
    };
    const pintar = () => {
      el.querySelector(".pd-deslizador-nivel__pista").style.setProperty("--pos", `${aPos(sl) * 100}%`);
      rango.value = Math.round(aPos(sl) * 1000);
      if (!calcular) rango.setAttribute("aria-valuetext", pct(sl));
      const t = el.querySelector("[data-pct]"); if (t) t.textContent = pct(sl);
      if (campo && document.activeElement !== campo) campo.value = aTexto(sl);
      el.querySelector("[data-z]").textContent = `z = ${PD.z(sl).toFixed(3)}`;
      el.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.p) - sl) < 0.0005)));
      volver.disabled = Math.abs(sl - reco) < 0.0005;
      pintarEfecto();
    };
    const avisar = (inmediato) => {
      clearTimeout(espera);
      const f = () => onChange && onChange(sl, PD.z(sl));
      if (inmediato) f(); else espera = setTimeout(f, 100);
    };
    const fijar = (v, inmediato = true) => { sl = lim(v); pintar(); avisar(inmediato); };

    rango.addEventListener("pointerdown", () => { arrastrando = true; });
    rango.addEventListener("pointerup", () => { arrastrando = false; fijar(sl); });
    rango.addEventListener("input", () => fijar(aNivel(Number(rango.value) / 1000), !arrastrando));
    rango.addEventListener("keydown", (e) => {
      const paso = e.shiftKey ? 0.01 : 0.001;
      const d = { ArrowRight: paso, ArrowUp: paso, ArrowLeft: -paso, ArrowDown: -paso }[e.key];
      if (d) { e.preventDefault(); fijar(sl + d); }
    });
    el.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => fijar(Number(b.dataset.p))));
    volver.addEventListener("click", () => fijar(reco));
    if (campo) {
      campo.addEventListener("focus", () => campo.select());
      campo.addEventListener("blur", () => {
        const n = Number(campo.value.replace(",", ".").replace("%", "").trim());
        if (Number.isFinite(n) && n > 0) fijar(n / 100); else pintar();
        campo.value = aTexto(sl);
      });
      campo.addEventListener("keydown", (e) => {
        if (e.key === "Enter") campo.blur();
        if (e.key === "Escape") { campo.value = aTexto(sl); campo.blur(); }
      });
    }
    pintar();
    montar(destino, el);
    PD.icons();
    return { el, valor: () => sl, fijar: (v) => fijar(v) };
  };
})();

/* ===== Selector de semanas (componentes/selector-semanas) ===== */
/* Selector de semanas (DateConsultationPicker.tsx del Replenisher).
   PD.selectorSemanas(destino, opciones) → { el, valor(), fijar(v) } */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /* ---------- Fechas (hora local, semanas ISO lunes→domingo) ---------- */
  const aFecha = (v) => {
    if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      const [y, m, d] = v.slice(0, 10).split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    return null;
  };
  const lunes = (d) => {
    const f = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dia = f.getDay();
    f.setDate(f.getDate() + (dia === 0 ? -6 : 1 - dia));
    return f;
  };
  const sumarDias = (d, n) => { const f = new Date(d); f.setDate(f.getDate() + n); return f; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const semanaISO = (d) => {
    const f = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    f.setDate(f.getDate() + 3 - ((f.getDay() + 6) % 7));
    const s1 = new Date(f.getFullYear(), 0, 4);
    return 1 + Math.round(((f - s1) / 86400000 - 3 + ((s1.getDay() + 6) % 7)) / 7);
  };
  const ddmmaa = (d) => d.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "2-digit" });
  // "23 – 29 nov 2026 · Sem 48", como en el design system
  const rotuloSemana = (l) => `${PD.rangoFechas(l, sumarDias(l, 6))} · Sem ${semanaISO(l)}`;
  const nombreMes = (d) => {
    const s = d.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

  /** Mini calendario de semanas. Pinta en `caja` y llama alElegir(lunes). */
  function calendarioSemanas(caja, { rotulo, seleccion, disponibles, alElegir }) {
    const set = disponibles && disponibles.length ? new Set(disponibles.map((s) => iso(lunes(aFecha(s))))) : null;
    const ordenadas = set ? [...set].sort() : null;
    const limites = ordenadas && {
      min: new Date(+ordenadas[0].slice(0, 4), +ordenadas[0].slice(5, 7) - 1, 1),
      max: new Date(+ordenadas.at(-1).slice(0, 4), +ordenadas.at(-1).slice(5, 7) - 1, 1),
    };
    let sel = seleccion ? lunes(seleccion) : null;
    const base = sel || (limites ? limites.max : new Date());
    let mes = new Date(base.getFullYear(), base.getMonth(), 1);
    const disponible = (d) => !set || set.has(iso(d));

    const pintar = () => {
      const puedeAntes = !limites || mes > limites.min;
      const puedeDespues = !limites || mes < limites.max;
      let cursor = lunes(mes);
      let filas = "";
      for (let r = 0; r < 6; r++) {
        const ini = cursor;
        const ok = disponible(ini);
        const esSel = !!sel && iso(ini) === iso(sel);
        let dias = "";
        for (let c = 0; c < 7; c++) {
          const d = sumarDias(ini, c);
          dias += `<span class="pd-semanas__dia${d.getMonth() !== mes.getMonth() ? " is-fuera" : ""}">${d.getDate()}</span>`;
        }
        filas += `<div class="pd-semanas__fila${ok ? "" : " is-no-disponible"}${esSel ? " is-sel" : ""}" role="option"
            aria-selected="${esSel}" aria-disabled="${!ok}" tabindex="${ok ? 0 : -1}" data-lunes="${iso(ini)}"
            aria-label="Semana ${semanaISO(ini)}: ${esc(rotuloSemana(ini))}">
            <span class="pd-semanas__num">${semanaISO(ini)}</span>${dias}</div>`;
        cursor = sumarDias(cursor, 7);
      }
      caja.innerHTML = `
        <p class="pd-semanas__rotulo-cal">${esc(rotulo)}</p>
        <div class="pd-semanas__nav">
          <button type="button" class="pd-semanas__flecha" data-paso="-1" ${puedeAntes ? "" : "disabled"} aria-label="Mes anterior">${ico("chevron-left")}</button>
          <span class="pd-semanas__mes">${esc(nombreMes(mes))}</span>
          <button type="button" class="pd-semanas__flecha" data-paso="1" ${puedeDespues ? "" : "disabled"} aria-label="Mes siguiente">${ico("chevron-right")}</button>
        </div>
        <div class="pd-semanas__cabeza"><span>Sem</span>${DIAS.map((d) => `<span>${d}</span>`).join("")}</div>
        <div class="pd-semanas__filas" role="listbox">${filas}</div>`;
      PD.icons();
    };

    caja.addEventListener("click", (e) => {
      const flecha = e.target.closest(".pd-semanas__flecha");
      if (flecha && !flecha.disabled) {
        mes = new Date(mes.getFullYear(), mes.getMonth() + Number(flecha.dataset.paso), 1);
        // se repinta después del clic: si no, el "clic fuera" del popover ve un nodo ya quitado
        return setTimeout(pintar, 0);
      }
      const fila = e.target.closest(".pd-semanas__fila");
      if (fila && !fila.classList.contains("is-no-disponible")) {
        sel = aFecha(fila.dataset.lunes);
        PD.$all(".pd-semanas__fila", caja).forEach((f) => {
          const si = f === fila;
          f.classList.toggle("is-sel", si);
          f.setAttribute("aria-selected", si);
        });
        alElegir(sel);
      }
    });
    caja.addEventListener("keydown", (e) => {
      const fila = e.target.closest(".pd-semanas__fila");
      if (fila && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fila.click(); }
    });
    pintar();
  }

  /** Selector de semana de consulta (o rango de semanas).
      opciones:
        valor: "2026-08-03" | Date      semana elegida (cualquier día; se toma su lunes)
                                        null → vacío (muestra el placeholder hasta elegir)
        rango: false                    true → dos calendarios "Semana inicio" / "Semana fin"
        inicio, fin                     valores del modo rango (null en ambos → vacío)
        placeholder: "Elige una semana"
        semanasDisponibles: ["2026-07-27", …]  lunes con datos; limita la navegación
        onCambio(valor)                 al Aplicar. Modo semana: "YYYY-MM-DD" (lunes).
                                        Modo rango: { inicio, fin } (lunes, inicio ≤ fin)
      Regresa { el, valor(), fijar(v) }. */
  PD.selectorSemanas = (destino, { valor, rango = false, inicio, fin, semanasDisponibles, placeholder = "Elige una semana", onCambio } = {}) => {
    const disp = semanasDisponibles && semanasDisponibles.length ? [...semanasDisponibles].sort() : null;
    const porDefecto = disp ? aFecha(disp.at(-1)) : new Date();
    // undefined → semana por defecto; null → vacío
    let unica = valor === null ? null : lunes(aFecha(valor) || porDefecto);
    const rangoVacio = inicio === null && fin === null;
    let ini = rangoVacio ? null : lunes(aFecha(inicio) || (disp ? aFecha(disp[0]) : porDefecto));
    let fn = rangoVacio ? null : lunes(aFecha(fin) || porDefecto);
    if (ini && fn && ini > fn) [ini, fn] = [fn, ini];

    const el = html(`
      <div class="pd-semanas">
        <span class="pd-semanas__rotulo">${rango ? "Rango de semanas" : "Semana de consulta"}</span>
        <button type="button" class="pd-semanas__boton" aria-haspopup="dialog" aria-expanded="false">
          <span class="pd-semanas__icono">${ico("calendar-days")}</span>
          <span class="pd-semanas__valor"></span>
          <span class="pd-semanas__flecha-abajo">${ico("chevron-down")}</span>
        </button>
      </div>`);
    const boton = el.querySelector("button");
    const pintarBoton = () => {
      const vacio = rango ? !ini || !fn : !unica;
      const v = el.querySelector(".pd-semanas__valor");
      v.textContent = vacio ? placeholder : rango ? `${PD.rangoFechas(ini, sumarDias(fn, 6))} · Sem ${semanaISO(ini)}–${semanaISO(fn)}` : rotuloSemana(unica);
      v.classList.toggle("is-vacio", vacio);
    };
    pintarBoton();

    let pop = null;
    const abrir = () => {
      let locIni = ini, locFin = fn, locUnica = unica;
      const caja = html(`
        <div class="pd-semanas__panel">
          <div class="pd-semanas__cals"></div>
          <div class="pd-semanas__pie">
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-semanas__cancelar">Cancelar</button>
            <button type="button" class="pd-btn pd-btn--primary pd-btn--sm pd-semanas__aplicar">Aplicar</button>
          </div>
        </div>`);
      const cals = caja.querySelector(".pd-semanas__cals");
      const aplicar = caja.querySelector(".pd-semanas__aplicar");
      // Aplicar se habilita cuando ya hay una selección completa
      const revisar = () => (aplicar.disabled = rango ? !locIni || !locFin : !locUnica);
      const nuevo = () => { const c = document.createElement("div"); c.className = "pd-semanas__cal"; cals.appendChild(c); return c; };
      if (rango) {
        calendarioSemanas(nuevo(), { rotulo: "Inicio", seleccion: locIni, disponibles: disp, alElegir: (d) => { locIni = d; revisar(); } });
        cals.appendChild(html(`<div class="pd-semanas__divisor"></div>`));
        calendarioSemanas(nuevo(), { rotulo: "Fin", seleccion: locFin, disponibles: disp, alElegir: (d) => { locFin = d; revisar(); } });
      } else {
        calendarioSemanas(nuevo(), { rotulo: "", seleccion: locUnica, disponibles: disp, alElegir: (d) => { locUnica = d; revisar(); } });
      }
      revisar();
      caja.querySelector(".pd-semanas__cancelar").onclick = () => pop && pop.cerrar();
      aplicar.onclick = () => {
        if (rango) {
          [ini, fn] = locIni <= locFin ? [locIni, locFin] : [locFin, locIni];
          onCambio && onCambio({ inicio: iso(ini), fin: iso(fn) });
        } else {
          unica = locUnica;
          onCambio && onCambio(iso(unica));
        }
        pintarBoton();
        pop && pop.cerrar();
      };
      el.classList.add("is-open");
      pop = PD.popover(boton, caja, {
        ancho: rango ? 580 : 300,
        alinear: "centro",
        clase: "pd-popover--grande pd-semanas__pop",
        alCerrar: () => { el.classList.remove("is-open"); pop = null; },
      });
      // En pantallas bajas (rango en móvil) el panel se desplaza en vez de salirse de la ventana
      const r = pop.el.getBoundingClientRect();
      if (r.bottom > innerHeight - 12) {
        pop.el.style.maxHeight = `${Math.max(260, innerHeight - Math.max(12, r.top) - 12)}px`;
        pop.el.style.overflowY = "auto";
        pop.colocar();
      }
    };
    boton.addEventListener("click", () => (pop ? pop.cerrar() : abrir()));

    montar(destino, el);
    return {
      el,
      valor: () => (rango ? (ini && fn ? { inicio: iso(ini), fin: iso(fn) } : null) : unica ? iso(unica) : null),
      /** fijar(null) deja el selector vacío. */
      fijar: (v) => {
        if (rango) {
          if (!v) { ini = fn = null; }
          else { ini = lunes(aFecha(v.inicio)); fn = lunes(aFecha(v.fin)); if (ini > fn) [ini, fn] = [fn, ini]; }
        } else unica = aFecha(v) ? lunes(aFecha(v)) : null;
        pintarBoton();
      },
    };
  };
})();

/* ===== Fecha bajo el título (componentes/fecha-titulo) ===== */
/* Fecha fija bajo el título (design system: SelectorFecha, forma "Fecha fija"):
   PD.fechaTitulo(destino, { rotulo, valor, detalle }) → el elemento.
   Dice de cuándo son los datos en módulos donde no se elige fecha. Mismo tamaño que la semana de la variante
   título del selector de semanas (ícono de calendario y cifra de 18 px), pero sin botón, flecha ni ‹ ›.
   Va bajo el título de la sección (PD.seccion): móntala en un contenedor justo debajo. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** rotulo: qué fecha es, en caption ("Recomendación para", "Inventario al").
      valor: la fecha o el rango ("31 ago – 2 sep 2026").
      detalle (opcional): dato que acompaña, en caption ("inventario al 30 ago 2026"). */
  PD.fechaTitulo = (destino, { rotulo = "", valor = "", detalle } = {}) => {
    const el = html(`
      <p class="pd-fecha-titulo">
        <span class="pd-fecha-titulo__icono">${ico("calendar-days", 'aria-hidden="true"')}</span>
        ${rotulo ? `<span class="pd-fecha-titulo__rotulo">${esc(rotulo)}</span>` : ""}
        <span class="pd-fecha-titulo__valor">${esc(valor)}</span>
        ${detalle ? `<span class="pd-fecha-titulo__detalle">· ${esc(detalle)}</span>` : ""}
      </p>`);
    montar(destino, el);
    PD.icons();
    return el;
  };
})();

/* ===== Selector de mes (componentes/selector-mes) ===== */
/* Selector de mes (discounter.tsx: filtro de fecha; metricas.tsx: cohortes).
   Mismo diseño que el selector de semanas: botón con ícono, rótulo y valor,
   panel con navegación por año, Cancelar / Aplicar. Comparte sus estilos
   (.pd-semanas__*), así que necesita el CSS de selector-semanas.
   PD.selectorMes(destino, opciones) → { el, valor(), fijar(v) } */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  /** "2026-01", "202601", "2026-01-15" o Date → "2026-01" ("" si no se entiende) */
  const norm = (v) => {
    if (v instanceof Date) return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}`;
    const s = String(v ?? "").replace(/[^0-9]/g, "");
    return s.length >= 6 ? `${s.slice(0, 4)}-${s.slice(4, 6)}` : "";
  };
  const rotulo = (k) => `${MESES[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`;
  const hoy = () => norm(new Date());

  /** Rejilla de 12 meses con navegación por año. Pinta en `caja`.
      seleccion: ["YYYY-MM", …]; multiple alterna meses; alElegir(lista). */
  function calendarioMeses(caja, { rotulo: titulo, seleccion = [], disponibles, multiple = false, alElegir }) {
    const set = disponibles && disponibles.length ? new Set(disponibles) : null;
    const anios = set ? [...new Set([...set].map((k) => +k.slice(0, 4)))].sort((a, b) => a - b) : null;
    let sel = seleccion.slice();
    const base = sel[0] || (set ? [...set].sort().at(-1) : hoy());
    let anio = +base.slice(0, 4);
    const disponible = (k) => !set || set.has(k);

    const pintar = () => {
      const puedeAntes = !anios || anio > anios[0];
      const puedeDespues = !anios || anio < anios.at(-1);
      caja.innerHTML = `
        <p class="pd-semanas__rotulo-cal">${esc(titulo)}</p>
        <div class="pd-semanas__nav">
          <button type="button" class="pd-semanas__flecha" data-paso="-1" ${puedeAntes ? "" : "disabled"} aria-label="Año anterior">${ico("chevron-left")}</button>
          <span class="pd-semanas__mes">${anio}</span>
          <button type="button" class="pd-semanas__flecha" data-paso="1" ${puedeDespues ? "" : "disabled"} aria-label="Año siguiente">${ico("chevron-right")}</button>
        </div>
        <div class="pd-meses" role="listbox" ${multiple ? 'aria-multiselectable="true"' : ""}>
          ${MESES.map((m, i) => {
            const k = `${anio}-${String(i + 1).padStart(2, "0")}`;
            const ok = disponible(k);
            const esSel = sel.includes(k);
            return `<button type="button" class="pd-meses__mes${esSel ? " is-sel" : ""}${ok ? "" : " is-no-disponible"}${k === hoy() ? " is-hoy" : ""}"
              role="option" aria-selected="${esSel}" ${ok ? "" : "disabled"} data-mes="${k}" aria-label="${esc(rotulo(k))}">${m}</button>`;
          }).join("")}
        </div>`;
      PD.icons();
    };

    caja.addEventListener("click", (e) => {
      const flecha = e.target.closest(".pd-semanas__flecha");
      if (flecha && !flecha.disabled) {
        anio += Number(flecha.dataset.paso);
        return setTimeout(pintar, 0); // repintar después del clic (ver PD.alSalir)
      }
      const b = e.target.closest(".pd-meses__mes");
      if (b && !b.disabled) {
        const k = b.dataset.mes;
        sel = multiple ? (sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k].sort()) : [k];
        PD.$all(".pd-meses__mes", caja).forEach((x) => {
          const si = sel.includes(x.dataset.mes);
          x.classList.toggle("is-sel", si);
          x.setAttribute("aria-selected", si);
        });
        alElegir(sel.slice());
      }
    });
    pintar();
    return { limpiar: () => { sel = []; pintar(); alElegir([]); } };
  }

  /** Selector de mes de consulta, rango de meses o varios meses (cohortes).
      opciones:
        valor: "2026-03" | Date          mes elegido; sin valor → vacío (muestra el placeholder)
        rango: false                     true → dos calendarios "Mes inicio" / "Mes fin"
        inicio, fin                      valores del modo rango
        multiple: false                  true → varios meses ("Todos" / "N meses")
        disponibles: ["2026-01", …]      meses con datos; limita la navegación (también "202601")
        placeholder: "Elige un mes"
        onCambio(valor)                  al Aplicar: "YYYY-MM", { inicio, fin } o [ "YYYY-MM", … ]
      Regresa { el, valor(), fijar(v) }. */
  PD.selectorMes = (destino, { valor, rango = false, inicio, fin, multiple = false, disponibles = [], placeholder = "Elige un mes", onCambio } = {}) => {
    const disp = [...new Set(disponibles.map(norm).filter(Boolean))].sort();
    let unico = norm(valor) || null;
    let varios = [].concat(multiple ? valor || [] : []).map(norm).filter(Boolean).sort();
    let ini = norm(inicio) || null;
    let fn = norm(fin) || null;
    if (ini && fn && ini > fn) [ini, fn] = [fn, ini];

    const titulo = rango ? "Rango de meses" : multiple ? "Meses de consulta" : "Mes de consulta";
    const el = html(`
      <div class="pd-semanas pd-mes">
        <span class="pd-semanas__rotulo">${titulo}</span>
        <button type="button" class="pd-semanas__boton" aria-haspopup="dialog" aria-expanded="false">
          <span class="pd-semanas__icono">${ico("calendar-range")}</span>
          <span class="pd-semanas__valor"></span>
          <span class="pd-semanas__flecha-abajo">${ico("chevron-down")}</span>
        </button>
      </div>`);
    const boton = el.querySelector("button");
    const pintarBoton = () => {
      let texto, vacio = false;
      if (rango) { vacio = !ini || !fn; // "Mar – Ago 2026" si es el mismo año
        texto = vacio ? placeholder : ini.slice(0, 4) === fn.slice(0, 4) ? `${rotulo(ini).split(" ")[0]} – ${rotulo(fn)}` : `${rotulo(ini)} – ${rotulo(fn)}`; }
      else if (multiple) texto = varios.length === 0 ? "Todos" : varios.length === 1 ? rotulo(varios[0]) : `${varios.length} meses`;
      else { vacio = !unico; texto = vacio ? placeholder : rotulo(unico); }
      const v = el.querySelector(".pd-semanas__valor");
      v.textContent = texto;
      v.classList.toggle("is-vacio", vacio);
    };
    pintarBoton();

    let pop = null;
    const abrir = () => {
      let locIni = ini, locFin = fn, locUnico = unico, locVarios = varios.slice();
      const caja = html(`
        <div class="pd-semanas__panel">
          <div class="pd-semanas__cals"></div>
          <div class="pd-semanas__pie">
            ${multiple ? `<button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-semanas__limpiar">Quitar todos</button>` : ""}
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-semanas__cancelar">Cancelar</button>
            <button type="button" class="pd-btn pd-btn--primary pd-btn--sm pd-semanas__aplicar">Aplicar</button>
          </div>
        </div>`);
      const cals = caja.querySelector(".pd-semanas__cals");
      const aplicar = caja.querySelector(".pd-semanas__aplicar");
      const revisar = () => (aplicar.disabled = rango ? !locIni || !locFin : multiple ? false : !locUnico);
      const nuevo = () => { const c = document.createElement("div"); c.className = "pd-semanas__cal"; cals.appendChild(c); return c; };
      if (rango) {
        calendarioMeses(nuevo(), { rotulo: "Inicio", seleccion: locIni ? [locIni] : [], disponibles: disp, alElegir: (l) => { locIni = l[0] || null; revisar(); } });
        cals.appendChild(html(`<div class="pd-semanas__divisor"></div>`));
        calendarioMeses(nuevo(), { rotulo: "Fin", seleccion: locFin ? [locFin] : [], disponibles: disp, alElegir: (l) => { locFin = l[0] || null; revisar(); } });
      } else if (multiple) {
        const cal = calendarioMeses(nuevo(), { rotulo: "", seleccion: locVarios, disponibles: disp, multiple: true, alElegir: (l) => (locVarios = l) });
        caja.querySelector(".pd-semanas__limpiar").onclick = () => cal.limpiar();
      } else {
        calendarioMeses(nuevo(), { rotulo: "", seleccion: locUnico ? [locUnico] : [], disponibles: disp, alElegir: (l) => { locUnico = l[0] || null; revisar(); } });
      }
      revisar();
      caja.querySelector(".pd-semanas__cancelar").onclick = () => pop && pop.cerrar();
      aplicar.onclick = () => {
        if (rango) {
          [ini, fn] = locIni <= locFin ? [locIni, locFin] : [locFin, locIni];
          onCambio && onCambio({ inicio: ini, fin: fn });
        } else if (multiple) {
          varios = locVarios.slice();
          onCambio && onCambio(varios.slice());
        } else {
          unico = locUnico;
          onCambio && onCambio(unico);
        }
        pintarBoton();
        pop && pop.cerrar();
      };
      el.classList.add("is-open");
      pop = PD.popover(boton, caja, {
        ancho: rango ? 580 : 300,
        alinear: "centro",
        clase: "pd-popover--grande pd-semanas__pop",
        alCerrar: () => { el.classList.remove("is-open"); pop = null; },
      });
    };
    boton.addEventListener("click", () => (pop ? pop.cerrar() : abrir()));

    montar(destino, el);
    return {
      el,
      valor: () => (rango ? (ini && fn ? { inicio: ini, fin: fn } : null) : multiple ? varios.slice() : unico),
      /** fijar(null) deja el selector vacío. */
      fijar: (v) => {
        if (rango) { ini = v ? norm(v.inicio) : null; fn = v ? norm(v.fin) : null; if (ini && fn && ini > fn) [ini, fn] = [fn, ini]; }
        else if (multiple) varios = [].concat(v || []).map(norm).filter(Boolean).sort();
        else unico = norm(v) || null;
        pintarBoton();
      },
    };
  };
})();

/* ===== Selector de día (componentes/calendario-fechas) ===== */
/* Selector de día (fecha de ruteo del Router).
   Mismo diseño que el selector de semanas: botón con ícono, rótulo y valor,
   panel con navegación por mes, Cancelar / Aplicar. Comparte sus estilos
   (.pd-semanas__*), así que necesita el CSS de selector-semanas.
   PD.calendarioFechas(destino, opciones) → { el, valor(), fijar(v) }
   PD.calendario(contenedor, opciones)    → calendario suelto, sin botón */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const aFecha = (v) => {
    if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      const [y, m, d] = v.slice(0, 10).split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    return null;
  };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const sumarDias = (d, n) => { const f = new Date(d); f.setDate(f.getDate() + n); return f; };
  const lunes = (d) => { const f = new Date(d); const w = f.getDay(); f.setDate(f.getDate() + (w === 0 ? -6 : 1 - w)); return f; };
  const ddmmaa = (d) => d.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "2-digit" });
  const nombreMes = (d) => { const s = d.toLocaleDateString("es-MX", { month: "long", year: "numeric" }); return s.charAt(0).toUpperCase() + s.slice(1); };
  const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

  /** Mini calendario de días (lunes a domingo). Pinta en `caja` y llama alElegir(Date). */
  function calendarioDias(caja, { rotulo, seleccion, disponibles, alElegir }) {
    const set = disponibles && disponibles.length ? new Set(disponibles.map((s) => iso(aFecha(s)))) : null;
    const orden = set ? [...set].sort() : null;
    const limites = orden && { min: aFecha(orden[0].slice(0, 8) + "01"), max: aFecha(orden.at(-1).slice(0, 8) + "01") };
    let sel = seleccion ? aFecha(seleccion) : null;
    const base = sel || (limites ? limites.max : new Date());
    let mes = new Date(base.getFullYear(), base.getMonth(), 1);
    const disponible = (d) => !set || set.has(iso(d));
    const hoy = iso(new Date());

    const pintar = () => {
      const puedeAntes = !limites || mes > limites.min;
      const puedeDespues = !limites || mes < limites.max;
      let cursor = lunes(mes);
      let dias = "";
      for (let i = 0; i < 42; i++) {
        const d = sumarDias(cursor, i);
        const fuera = d.getMonth() !== mes.getMonth();
        const ok = !fuera && disponible(d);
        const esSel = !!sel && iso(d) === iso(sel);
        dias += `<button type="button" class="pd-dias__dia${fuera ? " is-fuera" : ""}${ok ? "" : " is-no-disponible"}${esSel ? " is-sel" : ""}${iso(d) === hoy ? " is-hoy" : ""}"
          data-dia="${iso(d)}" ${ok ? "" : "disabled"} aria-selected="${esSel}" aria-label="${esc(d.toLocaleDateString("es-MX", { dateStyle: "full" }))}">${d.getDate()}</button>`;
      }
      caja.innerHTML = `
        <p class="pd-semanas__rotulo-cal">${esc(rotulo)}</p>
        <div class="pd-semanas__nav">
          <button type="button" class="pd-semanas__flecha" data-paso="-1" ${puedeAntes ? "" : "disabled"} aria-label="Mes anterior">${ico("chevron-left")}</button>
          <span class="pd-semanas__mes">${esc(nombreMes(mes))}</span>
          <button type="button" class="pd-semanas__flecha" data-paso="1" ${puedeDespues ? "" : "disabled"} aria-label="Mes siguiente">${ico("chevron-right")}</button>
        </div>
        <div class="pd-dias__cabeza">${DIAS.map((d) => `<span>${d}</span>`).join("")}</div>
        <div class="pd-dias" role="listbox">${dias}</div>`;
      PD.icons();
    };

    caja.addEventListener("click", (e) => {
      const flecha = e.target.closest(".pd-semanas__flecha");
      if (flecha && !flecha.disabled) {
        mes = new Date(mes.getFullYear(), mes.getMonth() + Number(flecha.dataset.paso), 1);
        return setTimeout(pintar, 0); // repintar después del clic (ver PD.alSalir)
      }
      const b = e.target.closest(".pd-dias__dia");
      if (b && !b.disabled) {
        sel = aFecha(b.dataset.dia);
        PD.$all(".pd-dias__dia", caja).forEach((x) => {
          const si = x === b;
          x.classList.toggle("is-sel", si);
          x.setAttribute("aria-selected", si);
        });
        alElegir(sel);
      }
    });
    pintar();
  }

  /** Selector de fecha de consulta (o rango de fechas).
      opciones:
        valor: "2026-12-03" | Date       fecha elegida; sin valor → vacío (muestra el placeholder)
        rango: false                     true → dos calendarios "Fecha inicio" / "Fecha fin"
        inicio, fin                      valores del modo rango
        disponibles: ["2026-12-01", …]   días con datos; el resto se ve tenue y no se puede elegir
        placeholder: "Elige una fecha"
        formato(Date) → texto            cómo se escribe la fecha en el botón (por defecto dd/mm/aa)
        onCambio(valor, Date)            al Aplicar. Modo día: "YYYY-MM-DD". Modo rango: { inicio, fin }
      Regresa { el, valor(), fijar(v) }. */
  PD.calendarioFechas = (destino, { valor, rango = false, inicio, fin, disponibles, placeholder = "Elige una fecha", formato = PD.fechaCorta, onCambio } = {}) => {
    let unica = aFecha(valor);
    let ini = aFecha(inicio), fn = aFecha(fin);
    if (ini && fn && ini > fn) [ini, fn] = [fn, ini];

    const el = html(`
      <div class="pd-semanas pd-fecha">
        <span class="pd-semanas__rotulo">${rango ? "Rango de fechas" : "Fecha de consulta"}</span>
        <button type="button" class="pd-semanas__boton" aria-haspopup="dialog" aria-expanded="false">
          <span class="pd-semanas__icono">${ico("calendar")}</span>
          <span class="pd-semanas__valor"></span>
          <span class="pd-semanas__flecha-abajo">${ico("chevron-down")}</span>
        </button>
      </div>`);
    const boton = el.querySelector("button");
    const pintarBoton = () => {
      const vacio = rango ? !ini || !fn : !unica;
      const v = el.querySelector(".pd-semanas__valor");
      v.textContent = vacio ? placeholder : rango ? (formato === PD.fechaCorta ? PD.rangoFechas(ini, fn) : `${formato(ini)} – ${formato(fn)}`) : formato(unica);
      v.classList.toggle("is-vacio", vacio);
    };
    pintarBoton();

    let pop = null;
    const abrir = () => {
      let locIni = ini, locFin = fn, locUnica = unica;
      const caja = html(`
        <div class="pd-semanas__panel">
          <div class="pd-semanas__cals"></div>
          <div class="pd-semanas__pie">
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-semanas__cancelar">Cancelar</button>
            <button type="button" class="pd-btn pd-btn--primary pd-btn--sm pd-semanas__aplicar">Aplicar</button>
          </div>
        </div>`);
      const cals = caja.querySelector(".pd-semanas__cals");
      const aplicar = caja.querySelector(".pd-semanas__aplicar");
      const revisar = () => (aplicar.disabled = rango ? !locIni || !locFin : !locUnica);
      const nuevo = () => { const c = document.createElement("div"); c.className = "pd-semanas__cal"; cals.appendChild(c); return c; };
      if (rango) {
        calendarioDias(nuevo(), { rotulo: "Inicio", seleccion: locIni, disponibles, alElegir: (d) => { locIni = d; revisar(); } });
        cals.appendChild(html(`<div class="pd-semanas__divisor"></div>`));
        calendarioDias(nuevo(), { rotulo: "Fin", seleccion: locFin, disponibles, alElegir: (d) => { locFin = d; revisar(); } });
      } else {
        calendarioDias(nuevo(), { rotulo: "", seleccion: locUnica, disponibles, alElegir: (d) => { locUnica = d; revisar(); } });
      }
      revisar();
      caja.querySelector(".pd-semanas__cancelar").onclick = () => pop && pop.cerrar();
      aplicar.onclick = () => {
        if (rango) {
          [ini, fn] = locIni <= locFin ? [locIni, locFin] : [locFin, locIni];
          onCambio && onCambio({ inicio: iso(ini), fin: iso(fn) });
        } else {
          unica = locUnica;
          onCambio && onCambio(iso(unica), new Date(unica));
        }
        pintarBoton();
        pop && pop.cerrar();
      };
      el.classList.add("is-open");
      pop = PD.popover(boton, caja, {
        ancho: rango ? 580 : 300,
        alinear: "centro",
        clase: "pd-popover--grande pd-semanas__pop",
        alCerrar: () => { el.classList.remove("is-open"); pop = null; },
      });
      const r = pop.el.getBoundingClientRect();
      if (r.bottom > innerHeight - 12) {
        pop.el.style.maxHeight = `${Math.max(260, innerHeight - Math.max(12, r.top) - 12)}px`;
        pop.el.style.overflowY = "auto";
        pop.colocar();
      }
    };
    boton.addEventListener("click", () => (pop ? pop.cerrar() : abrir()));

    montar(destino, el);
    return {
      el,
      valor: () => (rango ? (ini && fn ? { inicio: iso(ini), fin: iso(fn) } : null) : unica ? iso(unica) : null),
      /** fijar(null) deja el selector vacío. */
      fijar: (v) => {
        if (rango) { ini = v ? aFecha(v.inicio) : null; fn = v ? aFecha(v.fin) : null; if (ini && fn && ini > fn) [ini, fn] = [fn, ini]; }
        else unica = aFecha(v);
        pintarBoton();
      },
    };
  };

  /** Calendario suelto (sin botón ni popover): cada clic avisa con onCambio(iso, Date). */
  PD.calendario = (contenedor, { disponibles, valor, rotulo = "Fecha", onCambio } = {}) => {
    const caja = html(`<div class="pd-dias-suelto"><div class="pd-semanas__cal"></div></div>`);
    let actual = aFecha(valor);
    calendarioDias(caja.firstElementChild, { rotulo, seleccion: actual, disponibles, alElegir: (d) => { actual = d; onCambio && onCambio(iso(d), d); } });
    montar(contenedor, caja);
    return { el: caja, valor: () => (actual ? iso(actual) : null) };
  };
})();

/* ===== Tarjeta KPI (componentes/kpi) ===== */
/* Kpi básico (design system: Kpi): PD.kpis(destino, items) arma una fila de KPIs. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** HTML de una tarjeta KPI.
      k: { icono, etiqueta, valor, formato, sub, tendencia: "+4.2%", baja: true, vs: "vs. mes anterior",
           invertido: true (subir es malo), progreso: { num, den, etiqueta } }
      color ya no aplica: el ícono va en ink y el valor también. */
  PD.kpiHtml = (k) => {
    const dir = k.baja ? "down" : "up";
    return `
      <div class="pd-kpi">
        <div class="pd-kpi__head"><div class="pd-kpi__icon">${ico(k.icono || "activity")}</div><p class="pd-kpi__label">${esc(k.etiqueta)}</p></div>
        <span class="pd-kpi__value">${typeof k.valor === "number" ? esc(PD.formato(k.valor, k.formato)) : esc(k.valor)}</span>
        ${k.sub ? `<span class="pd-kpi__sub">${esc(k.sub)}</span>` : ""}
        ${k.tendencia ? `<div class="pd-kpi__tend"><span class="pd-trend pd-trend--${dir}${k.invertido ? " pd-trend--invertido" : ""}">${ico(k.baja ? "trending-down" : "trending-up")}${esc(k.tendencia)}</span>${k.vs ? `<span class="pd-trend__vs">${esc(k.vs)}</span>` : ""}</div>` : ""}
        ${k.progreso && PD.progreso ? `<div class="pd-kpi__extra">${PD.progreso(k.progreso.num, k.progreso.den, { etiqueta: k.progreso.etiqueta, chico: true })}</div>` : ""}
      </div>`;
  };

  /** Fila de KPIs. columnas: 2 | 3 | 4 | 5 (por defecto según cuántos sean). */
  PD.kpis = (destino, items = [], { columnas } = {}) => {
    const cols = columnas || Math.min(5, Math.max(2, items.length));
    const grid = html(`<section class="pd-grid pd-grid--${cols}"></section>`);
    items.forEach((k) => grid.appendChild(html(PD.kpiHtml(k))));
    return montar(destino, grid);
  };
})();

/* ===== Barra de progreso (componentes/barra-progreso) ===== */
/* BarraProgreso (design system: BarraProgreso): PD.progreso(num, den, opciones) regresa HTML. */
(function () {
  "use strict";
  const PD = window.PD;

  /** "Seleccionados 340/500 (68 %)".
      Opciones: etiqueta, papel ("forecast" | "compare" | "actual": usa el token data-*-line; sin papel, navy),
      color (un token como "var(--series-3)", si hace falta otro), chico (4 px), valores (true), porcentaje (true). */
  PD.progreso = (num, den, { etiqueta = "Seleccionados", papel, color, chico = false, valores = true, porcentaje = true } = {}) => {
    const pct = den > 0 ? Math.min(100, Math.round((num / den) * 100)) : 0;
    // color: un token ("series-3" o "var(--series-3)"); un hex se ignora y queda navy
    const c = papel ? `var(--data-${papel}-line)` : `var(--${PD.colorToken(String(color ?? "").replace(/^var\(--(.+)\)$/, "$1"), "navy")})`;
    const meta = valores ? `<em>${PD.formato(num)}</em>/${PD.formato(den)}${porcentaje ? ` (${pct} %)` : ""}` : "";
    return `<div class="pd-progress ${chico ? "pd-progress--sm" : ""}" style="--pct:${pct}%;--c:${PD.esc(c)}">
      ${etiqueta || meta ? `<div class="pd-progress__meta"><span>${PD.esc(etiqueta)}</span><b>${meta}</b></div>` : ""}
      <div class="pd-progress__track"><div class="pd-progress__fill"></div></div></div>`;
  };
})();

/* ===== KPI con sparkline (componentes/kpi-sparkline) ===== */
/* KPI con sparkline + PD.sparkline (mini línea de Chart.js). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Dibuja una mini línea sin ejes, puntos, leyenda ni tooltip.
      destino: un <canvas> o un contenedor (dentro se crea un div.pd-sparkline con su canvas).
      datos: arreglo de números.
      Opciones: color (un token como "series-3"; un hex se ignora), ancho (80), alto (40),
      relleno (false; true pinta el área con el color al 15 %), grosor (2), prediccion (lo que sigue, punteado).
      Regresa la instancia de Chart (o null si Chart.js no está cargado). */
  PD.sparkline = (destino, datos = [], { color, ancho = 120, alto = 40, relleno = false, grosor = 2, prediccion } = {}) => {
    // Histórico en data-actual-line; la predicción (si la hay) sigue en data-forecast-line punteada
    color = PD.token(PD.colorToken(color, "data-actual-line"));
    let canvas = PD.$(destino);
    if (!canvas) throw new Error(`Polydata: no encontré el destino ${destino}`);
    if (canvas.tagName !== "CANVAS") {
      const caja = html(`<div class="pd-sparkline" style="width:${+ancho}px;height:${+alto}px"><canvas></canvas></div>`);
      canvas.appendChild(caja);
      canvas = caja.querySelector("canvas");
    }
    const enCaja = canvas.parentElement && canvas.parentElement.classList.contains("pd-sparkline");
    if (!enCaja) { canvas.width = ancho; canvas.height = alto; }
    if (!window.Chart) { console.warn("Polydata: PD.sparkline necesita Chart.js"); return null; }
    const previo = window.Chart.getChart(canvas);
    if (previo) previo.destroy();
    return new window.Chart(canvas, {
      type: "line",
      data: {
        labels: datos.concat(prediccion || []).map((_, i) => i),
        datasets: [{
          data: datos, borderColor: color, borderWidth: grosor, pointRadius: 0, pointHoverRadius: 0,
          tension: 0.3, fill: !!relleno, backgroundColor: relleno ? PD.alfa(color, 0.15) : "transparent",
        }].concat(prediccion && prediccion.length ? [{
          // Arranca en el último punto del histórico para que la línea no se corte
          data: datos.map((_, i) => (i === datos.length - 1 ? datos[i] : null)).concat(prediccion),
          borderColor: PD.token("data-forecast-line"), borderWidth: grosor, borderDash: [4, 3],
          pointRadius: 0, pointHoverRadius: 0, tension: 0.3, fill: false, spanGaps: false,
        }] : []),
      },
      options: {
        responsive: enCaja,
        maintainAspectRatio: false,
        events: [],
        animations: { x: false },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
        layout: { padding: grosor },
      },
    });
  };

  /** Tendencia "+3.2 %" con flecha; el color dice si es bueno (invertido: subir es malo). delta en porcentaje. */
  const deltaHtml = (delta, invertido) =>
    delta === null || delta === undefined || delta === "" || Number.isNaN(+delta) ? "" :
      `<span class="pd-trend pd-trend--${+delta === 0 ? "igual" : delta > 0 ? "up" : "down"}${invertido ? " pd-trend--invertido" : ""}">${ico(+delta === 0 ? "minus" : delta > 0 ? "trending-up" : "trending-down")}${delta > 0 ? "+" : delta < 0 ? "−" : ""}${Math.abs(delta).toFixed(1)} %</span>`;

  /** Tarjeta KPI con sparkline.
      icono (lucide), etiqueta, valor (número o texto), formato (de PD.formato),
      sub (texto bajo el valor), delta (número en %, opcional) e invertido (subir es malo),
      serie (histórico) y prediccion (lo que sigue, punteado). color, colorLinea y destacada ya no aplican. Regresa la tarjeta. */
  PD.kpiSparkline = (destino, k = {}) => {
    const el = html(`<div class="pd-kpi-spark">
      <div class="pd-kpi-spark__cuerpo">
        <div class="pd-kpi-spark__head">
          <div class="pd-kpi-spark__icono">${ico(k.icono || "calendar-days")}</div>
          <span class="pd-kpi-spark__etiqueta">${esc(k.etiqueta || "")}</span>
          ${deltaHtml(k.delta, k.invertido)}
        </div>
        <div class="pd-kpi-spark__fila">
          <div>
            <div class="pd-kpi-spark__valor">${typeof k.valor === "number" ? esc(PD.formato(k.valor, k.formato)) : esc(k.valor ?? "")}</div>
            ${k.sub ? `<p class="pd-kpi-spark__sub">${esc(k.sub)}</p>` : ""}
          </div>
          <div class="pd-kpi-spark__grafica"></div>
        </div>
      </div>
    </div>`);
    montar(destino, el);
    if (k.serie && k.serie.length) PD.sparkline(el.querySelector(".pd-kpi-spark__grafica"), k.serie, { prediccion: k.prediccion });
    return el;
  };

  /** Fila de tarjetas que se acomodan solas (280 px como mínimo). Regresa la fila. */
  PD.kpisSparkline = (destino, items = []) => {
    const fila = montar(destino, html(`<section class="pd-kpis-spark"></section>`));
    items.forEach((k) => PD.kpiSparkline(fila, k));
    return fila;
  };
})();

/* ===== KPI en línea (componentes/kpi-inline) ===== */
/* Kpi en línea (design system: Kpi): fila de tarjetas ícono + número + texto. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** items: [{ icono, valor, formato, texto }] (color ya no aplica). De 2 a 4 por fila; se acomodan solas. Regresa la fila. */
  PD.kpiInline = (destino, items = []) => {
    const fila = html(`<section class="pd-kpis-inline"></section>`);
    items.forEach((k, i) => {
      const card = html(`<div class="pd-kpi-inline">
        <div class="pd-kpi-inline__icono">${ico(k.icono || "activity")}</div>
        <div class="pd-kpi-inline__linea">
          <span class="pd-kpi-inline__valor">${typeof k.valor === "number" ? "" : esc(k.valor ?? "")}</span>
          <span class="pd-kpi-inline__texto">${esc(k.texto || "")}</span>
        </div>
      </div>`);
      if (typeof k.valor === "number") PD.contar(card.querySelector(".pd-kpi-inline__valor"), k.valor, k.formato);
      fila.appendChild(card);
    });
    return montar(destino, fila);
  };
})();

/* ===== Integración de una cifra (componentes/integracion-cifra) ===== */
/* Integración de una cifra (design system: IntegracionCifra): PD.integracionCifra(destino, opciones).
   De dónde sale una cifra, en bloques. Cada bloque es UNA operación cerrada (el resultado arriba, sus
   componentes abajo) y el resultado de un bloque es el primer componente del siguiente. Un bloque sin
   `partes` es un dato de partida y lleva `pie` en vez de fórmula. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** opciones:
        bloques: [{ titulo, valor, partes: [{ op: "+" | "−", etiqueta, valor }], pie, tono, nota }]
          · partes: el primero no lleva op; los demás sí (por omisión "+"). Sin partes = dato de partida.
          · pie: texto al pie de un bloque sin fórmula (o para decir por qué no hay cuenta).
          · tono: "partida" (dato de entrada: borde sólido y fondo surface) · "fuerte" (lo que calcula el
            modelo: cifra en data-forecast) · "acento" (la cifra que se viene a ver: borde navy).
          · nota: aviso en ámbar cuando la operación dibujada no da el valor (redondeos, cortes); lo decide
            quien lo usa, el componente no calcula nada.
        formato(n): cómo se escribe cada número (miles, pesos, unidades); por omisión, miles en es-MX.
        pie: texto bajo la rejilla, cómo se leen los bloques (texto plano).
      Regresa el elemento. */
  PD.integracionCifra = (destino, { bloques = [], formato = (n) => Number(n).toLocaleString("es-MX"), pie } = {}) => {
    const bloque = ({ titulo, valor, partes, pie: pieB, tono, nota }) => {
      // La fórmula se lee de corrido para quien usa lector de pantalla: la rejilla de números y
      // etiquetas no dice sola qué es componente de qué.
      const dicho = (partes || [])
        .map((p, i) => `${i === 0 ? "" : p.op === "−" ? "menos " : "más "}${formato(p.valor)} ${String(p.etiqueta).toLowerCase()}`)
        .join(" ");
      return `
        <div class="pd-integracion__bloque${tono ? ` pd-integracion__bloque--${esc(tono)}` : ""}">
          <span class="pd-integracion__titulo">${esc(titulo)}</span>
          <span class="pd-integracion__valor">${esc(formato(valor))}</span>
          ${partes ? `
          <div class="pd-integracion__formula" role="img" aria-label="${esc(`${titulo}: ${formato(valor)}, de ${dicho}`)}">
            ${partes.map((p, i) => `
              <span class="pd-integracion__grupo">
                ${i > 0 ? `<span class="pd-integracion__op" aria-hidden="true">${esc(p.op ?? "+")}</span>` : ""}
                <span class="pd-integracion__celda">
                  <span class="pd-integracion__num">${esc(formato(p.valor))}</span>
                  <span class="pd-integracion__lab">${esc(p.etiqueta)}</span>
                </span>
              </span>`).join("")}
          </div>` : ""}
          ${pieB ? `<span class="pd-integracion__nota-pie">${esc(pieB)}</span>` : ""}
          ${nota ? `<span class="pd-integracion__aviso">${esc(nota)}</span>` : ""}
        </div>`;
    };
    const el = html(`
      <div class="pd-integracion-wrap">
        <div class="pd-integracion">${bloques.map(bloque).join("")}</div>
        ${pie ? `<p class="pd-integracion__pie">${esc(pie)}</p>` : ""}
      </div>`);
    montar(destino, el);
    return el;
  };
})();

/* ===== Stat de impacto (componentes/stat-impacto) ===== */
/* Kpi de impacto (design system: Kpi, forma "impacto"): PD.statsImpacto(destino, items, { layout }). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  // Cómo se ve cada alerta: una píldora Estado con su palabra (nada parpadea)
  const ALERTAS = { true: ["warning", "Revisar"], alerta: ["warning", "Revisar"], advertencia: ["warning", "Revisar"], critica: ["error", "Atender"] };

  /** items: [{ icono, titulo, valor, formato, unidad, flecha: "abajo"|"arriba", bueno: true|false (si la flecha es buena),
                alerta: true|"alerta"|"advertencia"|"critica", textoAlerta }].
      La flecha va en status-ok si es buena y en status-error si es mala (por omisión, bajar es bueno: menos km, menos costo).
      color y colorIcono ya no aplican. layout: "3" (fila de 3) | "5" (3 arriba, 2 centradas abajo). Regresa la grilla. */
  PD.statsImpacto = (destino, items = [], { layout = "3" } = {}) => {
    const grid = html(`<section class="pd-stats pd-stats--${layout === "5" ? "5" : "3"}"></section>`);
    items.forEach((s) => {
      const alerta = ALERTAS[String(s.alerta)];
      const bueno = s.bueno ?? s.flecha === "abajo";
      grid.appendChild(html(`<div class="pd-stat">
        <div class="pd-stat__cuerpo">
          <div class="pd-stat__cab"><div class="pd-stat__icono">${ico(s.icono || "activity")}</div><p class="pd-stat__titulo">${esc(s.titulo || "")}</p></div>
          <div class="pd-stat__valor-caja">
            ${s.flecha ? `<span class="pd-stat__flecha ${bueno ? "is-bien" : "is-mal"}" aria-label="${s.flecha === "abajo" ? "Bajó" : "Subió"}">${ico(s.flecha === "abajo" ? "trending-down" : "trending-up")}</span>` : ""}
            <span class="pd-stat__valor">${typeof s.valor === "number" ? esc(PD.formato(s.valor, s.formato)) : esc(s.valor ?? "")}</span>
            ${s.unidad ? `<span class="pd-stat__unidad">${esc(s.unidad)}</span>` : ""}
          </div>
          ${alerta ? `<span class="pd-status pd-status--${alerta[0]}">${esc(s.textoAlerta || alerta[1])}</span>` : ""}
        </div>
      </div>`));
    });
    return montar(destino, grid);
  };
})();

/* ===== Tarjeta con acento (componentes/tarjeta-acento) ===== */
/* Conteos "Productos 340 · CEDIS 15" (design system: Panel, conteos). La tarjeta con acento es solo CSS. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** items: [{ etiqueta, valor, formato }]. Los valores numéricos se formatean con PD.formato.
      Una línea en caption con el número en ink, separados por " · ". Regresa la tira. */
  PD.tiraConteos = (destino, items = []) => {
    const partes = items.map((it) => `<div class="pd-tira-conteos__item">
        <span class="pd-tira-conteos__etiqueta">${esc(it.etiqueta)}</span>
        <span class="pd-tira-conteos__valor">${esc(PD.formato(it.valor, it.formato))}</span>
      </div>`);
    const el = html(`<div class="pd-tira-conteos">${partes.join(`<span class="pd-tira-conteos__sep" aria-hidden="true"></span>`)}</div>`);
    return montar(destino, el);
  };
})();

/* ===== Glosario (componentes/glosario) ===== */
/* Glosario (design system: Glosario): PD.glosario(destino, { titulo, terminos }). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** terminos: [{ icono, termino, definicion }] (color ya no aplica). Las definiciones, en palabras del usuario de negocio. */
  PD.glosario = (destino, { titulo = "Glosario de términos", terminos = [] } = {}) =>
    montar(destino, html(`
      <section class="pd-card">
        <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3></div>
        <div class="pd-card__body">
          <div class="pd-glossary__grid">
            ${terminos.map((t) => `<div class="pd-term"><div class="pd-term__head">${t.icono ? ico(t.icono) : ""}${esc(t.termino)}</div><p>${esc(t.definicion)}</p></div>`).join("")}
          </div>
        </div>
      </section>`));
})();

/* ===== Tabla de datos (componentes/tabla) ===== */
/* Tabla (design system: Tabla): PD.tabla(destino, opciones) arma la tabla del PAIS en un Panel con buscador y CSV,
   orden por columna, totales y paginador. Las columnas "aqua" y "destacada" pasan a predicción (la destacada, el óptimo, con la cifra más grande);
   el estado es una píldora Estado. También ordena tablas .pd-table escritas a mano (<th data-sort>). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  // Palabra del estado → tipo de Estado (inventario y Discounter usan los mismos)
  const ESTADOS = {
    optimo: "ok", "óptimo": "ok", adecuado: "ok", ok: "ok", listo: "ok",
    "casi optimo": "info", "casi óptimo": "info",
    sobreinventario: "warning", sobreabasto: "warning", exceso: "warning",
    bajo: "error", "sobre-descuento": "warning", "sobredescuento": "warning",
    subabasto: "error", subinventario: "error", desabasto: "error",
    critico: "error", "crítico": "error", "sub-descuento": "error", "subdescuento": "error",
  };
  PD.tipoEstado = PD.tipoEstado || ((texto) => ESTADOS[String(texto ?? "").trim().toLowerCase()] || null);

  // Tipo de columna de Angel → papel del design system
  const PAPEL = { aqua: "prediccion", prediccion: "prediccion", destacada: "prediccion", comparacion: "comparacion" };

  /** Tabla completa en un Panel.
      columnas: [{ key, label, formato, alinear: "left"|"right", tipo, principal, render(v, fila) }]
        tipo: "indice" (# automático) | "fuerte" (identificador en mono) | "aqua" o "prediccion" |
              "destacada" (predicción principal) | "comparacion" | "estado" (píldora Estado según la palabra) | "negativo".
        principal: la cifra principal (p. ej. "Inventario óptimo") va más grande.
        color ya no aplica: el color sale del papel de la columna.
      filas: [{...}]
      opciones: titulo, porPagina (10), buscar (true), exportar (true → CSV), alto (500),
                totales: [{ etiqueta, key, formato }] (suma de la columna; color ya no aplica),
                vacio: { titulo, texto }, onFila(fila),
                desglose: renglones hijos que se abren debajo de cada renglón con una flecha (tabla agrupada:
                  categoría → productos, región → sucursales…). Los hijos van ya ordenados, con las mismas columnas.
                  { hijos(fila) → [filas],            // requerido
                    etiqueta(fila) → "Ver productos de X",   // nombre de la flecha para lector de pantalla
                    abrible(fila) → bool,             // sin flecha (con su hueco) si da false; por omisión todos
                    maximo: 10,                       // cuántos hijos se pintan; el pie dice cuántos hay
                    titulo(fila, ordenPor) → texto,   // renglón de título sobre los hijos ("Productos de X · ordenados por …")
                    pie(fila, mostrados, total) → HTML|Node,   // renglón final bajo los hijos
                    onVerTodos(fila),                 // sin `pie`: pie "10 de 179 productos · Ver todos →" que llama a esto
                    plural: "productos",              // palabra del pie por omisión
                    clave(fila) → id,                 // identifica el renglón abierto (por omisión, su columna de identificador)
                    columna: "key",                   // columna que lleva la flecha (por omisión, la primera tipo "fuerte")
                    separar: false }                  // franja surface al terminar cada desglose abierto
      Regresa { el, actualizar(filas), cerrarDesgloses() }. */
  PD.tabla = (destino, {
    titulo = "", columnas = [], filas = [], porPagina = 10, buscar = true, exportar = true,
    alto = 500, totales = [], vacio = {}, onFila, nombreArchivo = "tabla", desglose,
  } = {}) => {
    let datos = filas.slice();
    let orden = { key: null, asc: true };
    let pagina = 1;
    let q = "";
    // Desglose: la flecha va en la primera columna de identificador; las abiertas se recuerdan por clave
    const colFlecha = desglose ? (desglose.columna || (columnas.find((c) => c.tipo === "fuerte") || columnas[0] || {}).key) : undefined;
    const claveDe = (f) => String(desglose && desglose.clave ? desglose.clave(f) : f[colFlecha]);
    const abiertas = new Set();
    let anchos = null; // al abrir el primero, cada columna se queda con su ancho (en %) para que nada se mueva
    const alinear = (c) => (c.alinear === "left" ? "is-left" : c.alinear === "right" ? "is-right" : "");

    const card = html(`
      <div class="pd-card pd-tabla-card">
        <div class="pd-card__head pd-card__head--split">
          <h3 class="pd-card__title">${esc(titulo)}</h3>
          <div class="pd-table-tools">
            ${buscar ? `<div class="pd-table-tools__search">${ico("search")}<input class="pd-input" type="search" placeholder="Buscar…" aria-label="Buscar en la tabla" /></div>` : ""}
            ${exportar ? `<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-csv>${ico("download")}CSV</button>` : ""}
          </div>
        </div>
        <div class="pd-table-wrap" style="max-height:${+alto || 500}px">
          <table class="pd-table" data-pd-managed>
            <thead><tr>${columnas.map((c) => `<th data-sort="${esc(c.key)}" tabindex="0" class="${alinear(c)}">${esc(c.label)}</th>`).join("")}</tr></thead>
            <tbody></tbody>
          </table>
          <div class="pd-table-vacio" hidden><span class="pd-table-vacio__icono">${ico("package")}</span><b>${esc(vacio.titulo || "No se encontraron datos")}</b><small>${esc(vacio.texto || "Ajusta los filtros de búsqueda")}</small></div>
        </div>
        ${totales.length ? `<div class="pd-card__foot" data-totales></div>` : ""}
        <div class="pd-pager"><span data-info></span><div class="pd-pager__btns" data-btns></div></div>
      </div>`);

    const tbody = card.querySelector("tbody");
    // hija: true en los renglones que abre el desglose (su # es "padre.lugar", p. ej. "3.1")
    const celda = (c, f, i, hija = false) => {
      const v = c.tipo === "indice" ? i : f[c.key];
      const cls = [alinear(c)];
      if (desglose && c.key === colFlecha) cls.push("pd-table__desglose");
      const papel = PAPEL[c.tipo];
      let contenido;
      if (c.render) contenido = c.render(v, f);
      else if (c.tipo === "estado") {
        const k = PD.tipoEstado(v);
        contenido = k ? `<span class="pd-status pd-status--${k}">${esc(v)}</span>` : `<span class="pd-badge pd-badge--muted">${esc(v)}</span>`;
      } else contenido = esc(PD.formato(v, c.formato || (typeof v === "number" ? "num" : "texto"), f));
      if (c.tipo === "indice") cls.push("is-index");
      if (c.tipo === "fuerte") cls.push("is-strong");
      if (papel) cls.push(`is-${papel}`);
      // La cifra principal (p. ej. "Inventario óptimo") va más grande
      if ((c.principal || c.tipo === "destacada") && !c.render) contenido = `<span class="is-big">${contenido}</span>`;
      if ((c.tipo === "negativo" || c.negativoRojo) && typeof v === "number" && v < 0) cls.push("is-neg");
      // Flecha del desglose, a la izquierda del identificador del renglón padre (sin flecha, deja su hueco)
      let flecha = "";
      if (desglose && c.key === colFlecha && !hija) {
        flecha = desglose.abrible && !desglose.abrible(f)
          ? `<span class="pd-table__flecha-hueco" aria-hidden="true"></span>`
          : `<button type="button" class="pd-table__flecha" data-flecha aria-expanded="${abiertas.has(claveDe(f))}" aria-label="${esc(desglose.etiqueta ? desglose.etiqueta(f) : `Ver detalle de ${f[colFlecha]}`)}">${ico("chevron-right")}</button>`;
      }
      return `<td class="${cls.filter(Boolean).join(" ")}">${flecha}${contenido}</td>`;
    };

    /* Renglones que abre un padre: título, hijos (hasta `maximo`) y pie. Cada uno es un <tr class="pd-table__hija…"> */
    const filasDesglose = (f, num) => {
      const hijos = desglose.hijos(f) || [];
      if (!hijos.length) return "";
      const maximo = desglose.maximo ?? 10;
      const colOrden = orden.key ? columnas.find((c) => c.key === orden.key) : null;
      const tit = desglose.titulo ? desglose.titulo(f, colOrden && String(colOrden.label).toLowerCase()) : "";
      let r = tit ? `<tr class="pd-table__hija pd-table__hija-titulo"><td colspan="${columnas.length}">${esc(tit)}</td></tr>` : "";
      r += hijos.slice(0, maximo).map((h, k) => `<tr class="pd-table__hija">${columnas.map((c) => celda(c, h, `${num}.${k + 1}`, true)).join("")}</tr>`).join("");
      const mostrados = Math.min(maximo, hijos.length);
      let pie = desglose.pie ? desglose.pie(f, mostrados, hijos.length) : "";
      if (!desglose.pie && desglose.onVerTodos && hijos.length > mostrados) {
        pie = `${mostrados} de ${PD.formato(hijos.length)} ${esc(desglose.plural || "renglones")} · <button type="button" class="pd-table__vertodos" data-vertodos>Ver todos →</button>`;
      }
      if (pie instanceof Node) pie = pie.outerHTML;
      if (pie) r += `<tr class="pd-table__hija pd-table__hija-pie"><td colspan="${columnas.length}">${pie}</td></tr>`;
      return r;
    };

    /* Al abrir el primero, cada columna se queda con el ancho que tenía (en %): si no, la tabla las recalcula con los hijos
       y todo se mueve. Al cerrar todos, vuelven a su ancho automático. */
    const fijarAnchos = () => {
      const tabla = card.querySelector("table"), ths = [...tabla.tHead.rows[0].cells];
      if (abiertas.size && !anchos) {
        const total = tabla.getBoundingClientRect().width;
        anchos = ths.map((th) => (th.getBoundingClientRect().width / total) * 100);
        ths.forEach((th, k) => (th.style.width = `${anchos[k]}%`));
        tabla.style.tableLayout = "fixed";
      } else if (!abiertas.size && anchos) {
        anchos = null;
        ths.forEach((th) => (th.style.width = ""));
        tabla.style.tableLayout = "";
      }
    };
    const cerrarDesgloses = () => { abiertas.clear(); fijarAnchos(); };

    const filtradas = () => {
      let r = datos;
      if (q) {
        const s = q.toLowerCase();
        r = r.filter((f) => columnas.some((c) => String(f[c.key] ?? "").toLowerCase().includes(s)));
      }
      if (orden.key) {
        const col = columnas.find((c) => c.key === orden.key);
        if (col && col.tipo !== "indice") {
          r = r.slice().sort((a, b) => {
            const x = a[orden.key], y = b[orden.key];
            const d = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "es");
            return orden.asc ? d : -d;
          });
        }
      }
      return r;
    };

    const pintar = () => {
      const r = filtradas();
      const paginas = Math.max(1, Math.ceil(r.length / porPagina));
      pagina = Math.min(pagina, paginas);
      const ini = (pagina - 1) * porPagina;
      const vis = r.slice(ini, ini + porPagina);
      tbody.innerHTML = vis.map((f, j) => {
        const abierta = desglose && abiertas.has(claveDe(f));
        const cls = [onFila ? "is-clickable" : "", abierta ? "is-abierta" : ""].filter(Boolean).join(" ");
        return `<tr class="${cls}" data-i="${j}">${columnas.map((c) => celda(c, f, ini + j + 1)).join("")}</tr>${abierta ? filasDesglose(f, ini + j + 1) : ""}`;
      }).join("");
      tbody.classList.toggle("pd-table--separa", !!(desglose && desglose.separar));
      if (onFila) tbody.querySelectorAll("tr[data-i]").forEach((tr) => tr.addEventListener("click", () => onFila(vis[tr.dataset.i])));
      if (desglose) {
        tbody.querySelectorAll("[data-flecha]").forEach((b) => b.addEventListener("click", (e) => {
          e.stopPropagation(); // la flecha abre el desglose; no el onFila del renglón
          const f = vis[b.closest("tr").dataset.i], k = claveDe(f);
          if (abiertas.has(k)) abiertas.delete(k); else abiertas.add(k);
          fijarAnchos();
          pintar();
          const nueva = [...tbody.querySelectorAll("[data-flecha]")].find((x) => claveDe(vis[x.closest("tr").dataset.i]) === k);
          nueva && nueva.focus();
        }));
        tbody.querySelectorAll("[data-vertodos]").forEach((b) => b.addEventListener("click", (e) => {
          e.stopPropagation();
          let tr = b.closest("tr");
          while (tr && !tr.dataset.i) tr = tr.previousElementSibling; // el padre es el renglón con data-i que va antes
          desglose.onVerTodos && desglose.onVerTodos(vis[tr.dataset.i]);
        }));
      }
      card.querySelector(".pd-table-vacio").hidden = r.length > 0;
      card.querySelector("[data-info]").textContent = r.length ? `Mostrando ${ini + 1}–${ini + vis.length} de ${PD.formato(r.length)}` : "Sin registros";

      // Botones de página: primera, vecinas y última, con "…"
      const nums = [...new Set([1, pagina - 1, pagina, pagina + 1, paginas])].filter((n) => n >= 1 && n <= paginas).sort((a, b) => a - b);
      let btns = `<button type="button" data-p="${pagina - 1}" ${pagina === 1 ? "disabled" : ""} aria-label="Anterior">${ico("chevron-left")}</button>`;
      nums.forEach((n, k) => {
        if (k && n - nums[k - 1] > 1) btns += `<span>…</span>`;
        btns += `<button type="button" data-p="${n}" class="${n === pagina ? "is-active" : ""}" ${n === pagina ? 'aria-current="page"' : ""}>${n}</button>`;
      });
      btns += `<button type="button" data-p="${pagina + 1}" ${pagina === paginas ? "disabled" : ""} aria-label="Siguiente">${ico("chevron-right")}</button>`;
      card.querySelector("[data-btns]").innerHTML = btns;

      const tot = card.querySelector("[data-totales]");
      if (tot) {
        tot.innerHTML = `<span><strong>${PD.formato(r.length)}</strong> registros</span>` + totales.map((t) => {
          const s = r.reduce((a, f) => a + (Number(f[t.key]) || 0), 0);
          const col = columnas.find((c) => c.key === t.key);
          const papel = col && PAPEL[col.tipo];
          return `<span>${esc(t.etiqueta)}: <strong class="${papel ? `pd-tabla-total--${papel}` : ""}">${esc(PD.formato(s, t.formato))}</strong></span>`;
        }).join("");
      }
      card.querySelectorAll("th[data-sort]").forEach((th) => {
        th.removeAttribute("aria-sort");
        if (th.dataset.sort === orden.key) th.setAttribute("aria-sort", orden.asc ? "ascending" : "descending");
      });
      PD.icons();
    };

    const ordenar = (th) => {
      orden = { key: th.dataset.sort, asc: orden.key === th.dataset.sort ? !orden.asc : true };
      pagina = 1;
      pintar();
    };
    card.querySelectorAll("th[data-sort]").forEach((th) => {
      th.addEventListener("click", () => ordenar(th));
      th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ordenar(th); } });
    });
    card.querySelector("[data-btns]").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-p]");
      if (b && !b.disabled) { pagina = Number(b.dataset.p); pintar(); }
    });
    const input = card.querySelector('input[type="search"]');
    input && input.addEventListener("input", () => { q = input.value.trim(); pagina = 1; pintar(); });
    const csv = card.querySelector("[data-csv]");
    csv && csv.addEventListener("click", () => {
      const cols = columnas.filter((c) => c.tipo !== "indice");
      const cel = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const txt = [cols.map((c) => cel(c.label)).join(","), ...filtradas().map((f) => cols.map((c) => cel(f[c.key])).join(","))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/csv;charset=utf-8" }));
      a.download = `${nombreArchivo}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });

    montar(destino, card);
    pintar();
    return { el: card, cerrarDesgloses() { cerrarDesgloses(); pintar(); }, actualizar(nuevas) { datos = nuevas.slice(); pagina = 1; cerrarDesgloses(); pintar(); } };
  };

  /* Tablas .pd-table escritas a mano: ordenar con <th data-sort> (usa data-value de la celda si existe). */
  PD.alIniciar((root) => {
    PD.$all(".pd-table:not([data-pd-managed])", root).filter((t) => PD.once(t)).forEach((table) => {
      const ths = PD.$all("th[data-sort]", table);
      ths.forEach((th) => th.addEventListener("click", () => {
        const idx = Array.from(th.parentNode.children).indexOf(th);
        const asc = th.getAttribute("aria-sort") !== "ascending";
        ths.forEach((t) => t.removeAttribute("aria-sort"));
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        const body = table.tBodies[0];
        const val = (tr) => {
          const c = tr.children[idx];
          const raw = (c.dataset.value ?? c.textContent).trim();
          const n = Number(raw.replace(/[,$%\s]/g, ""));
          return Number.isNaN(n) ? raw : n;
        };
        Array.from(body.rows)
          .sort((a, b) => {
            const x = val(a), y = val(b);
            const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "es");
            return asc ? r : -r;
          })
          .forEach((tr) => body.appendChild(tr));
      }));
    });
  });
})();

/* ===== Celdas especiales (componentes/celdas) ===== */
/* Celdas especiales (design system: Tabla, "Celdas especiales"): PD.celda.* regresa HTML para el render(v, fila)
   de PD.tabla o para tablas propias. La variación pasa a Tendencia, el estatus y la insignia a Estado,
   el anillo de liquidación a mini barra y la cantidad a una cifra de predicción (sin píldoras de color). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;

  const esNum = (v) => typeof v === "number" && isFinite(v);
  const num = (v, dec = 0) => Number(v).toLocaleString("es-MX", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const fmt = (v, formato) => esc(PD.formato(v, formato || "num"));
  const RAYA = `<span class="pd-celda-raya">—</span>`;
  const TIPOS = ["ok", "info", "warning", "error"];
  // Por si celdas se usa sin tabla: misma tabla de palabras que PD.tabla
  const tipoDe = (t) => (PD.tipoEstado ? PD.tipoEstado(t) : null);

  /** Color de Estado según % restante por liquidar (para usarlo en otra parte): var(--status-*). */
  const colorRestante = (r) => `var(--status-${r < 5 ? "ok" : r < 10 ? "info" : r < 20 ? "warning" : "error"})`;

  PD.celda = {
    /** Variación con Tendencia: flecha y número con signo, sin píldora. pct en 0–100 (12.5 = 12.5 %). null/NaN → "—".
        invertir: true → subir es malo (error, costos). umbral: 15 → modo "error relativo": "+4.32 %" sin flecha,
        status-ok si |pct| < umbral y status-error si no. forma y suave ya no aplican. */
    delta(pct, { umbral, invertir = false } = {}) {
      if (!esNum(pct)) return RAYA;
      const signo = pct > 0 ? "+" : pct < 0 ? "−" : "";
      if (esNum(umbral)) {
        const ok = Math.abs(pct) < umbral;
        return `<span class="pd-trend pd-celda-umbral pd-celda-umbral--${ok ? "ok" : "mal"}">${signo}${num(Math.abs(pct), 2)} %</span>`;
      }
      const dir = pct === 0 ? "igual" : pct > 0 ? "up" : "down";
      return `<span class="pd-trend pd-trend--${dir}${invertir ? " pd-trend--invertido" : ""}">${ico(pct === 0 ? "minus" : pct > 0 ? "trending-up" : "trending-down")}${signo}${num(Math.abs(pct), 1)} %</span>`;
    },

    /** Valor con variación: la cifra en body-strong y debajo la Tendencia. formato: el de PD.formato ("moneda"). */
    valorDelta(valor, pct, formato = "moneda", opciones = {}) {
      return `<span class="pd-celda-pila"><span class="pd-celda-pila__valor">${fmt(valor, formato)}</span>${PD.celda.delta(pct, opciones)}</span>`;
    },

    /** Valor con fórmula: la cifra y debajo, en caption, de qué sale ("120 + 48"). Sin a/b dice "μ + ss". */
    formula(valor, a, b, formato = "num") {
      const sub = esNum(a) && esNum(b)
        ? `${fmt(a, formato)} ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b), formato)}`
        : "μ + ss";
      return `<span class="pd-celda-pila"><span class="pd-celda-pila__valor">${fmt(valor, formato)}</span><span class="pd-celda-pila__sub">${sub}</span></span>`;
    },

    /** Liquidación (antes anillo): ahora mini barra con el % liquidado y debajo "de 820 · 12.5 % restante".
        pctLiquidado: 0–100; con inicial y final se calcula de ellos. */
    anillo(pctLiquidado, { inicial, final, restantePct } = {}) {
      let liq = pctLiquidado;
      if (!esNum(liq) && esNum(inicial) && esNum(final)) liq = inicial > 0 ? ((inicial - final) / inicial) * 100 : 100;
      liq = Math.max(0, Math.min(100, Number(liq) || 0));
      const resta = esNum(restantePct) ? restantePct : 100 - liq;
      const sub = [esNum(inicial) ? `de ${num(inicial)}` : "", resta <= 0 ? "liquidado" : `${num(resta, 1)} % restante`].filter(Boolean).join(" · ");
      return `<span class="pd-minibarra"><span class="pd-minibarra__valor">${num(liq)} %</span><span class="pd-minibarra__pista"><span style="width:${liq.toFixed(1)}%"></span></span><span class="pd-minibarra__total">${sub}</span></span>`;
    },

    /** Clasificación con Estado (Óptimo ok, Casi óptimo info, Sobre-descuento warning, Sub-descuento error).
        El segundo parámetro puede ser el tipo ("ok", "info", "warning", "error"); un color ya no aplica. */
    insignia(texto, tipo) {
      const k = TIPOS.includes(tipo) ? tipo : tipoDe(texto);
      return k ? `<span class="pd-status pd-status--${k}">${esc(texto)}</span>` : `<span class="pd-badge pd-badge--muted">${esc(texto)}</span>`;
    },

    /** Mini barra: la cifra, una barra de 4 px en data-actual-line y debajo "de 820". */
    minibarra(actual, total, formato = "num") {
      if (!esNum(actual)) return RAYA;
      const pct = Math.max(0, Math.min(100, (actual / Math.max(Number(total) || 0, 1)) * 100));
      return `<span class="pd-minibarra"><span class="pd-minibarra__valor">${fmt(actual, formato)}</span><span class="pd-minibarra__pista"><span style="width:${pct.toFixed(1)}%"></span></span><span class="pd-minibarra__total">de ${fmt(total, formato)}</span></span>`;
    },

    /** Cantidad recomendada (a comprar o producir): cifra de predicción en negritas; "—" si es 0 o no hay. */
    cantidad(n) {
      return esNum(n) && n > 0 ? `<span class="pd-cantidad">${num(n)}</span>` : `<span class="pd-cantidad pd-cantidad--vacia">—</span>`;
    },

    /** Estatus de inventario con Estado: Adecuado ok, Subabasto error, Sobreabasto warning (sin parpadeo). */
    estatus(texto) {
      const t = String(texto ?? "");
      const etiqueta = t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : "Adecuado";
      const k = tipoDe(etiqueta) || "ok";
      return `<span class="pd-status pd-status--${k}">${esc(etiqueta)}</span>`;
    },

    colorRestante,
  };
})();

/* ===== ID con nombre (componentes/id-nombre) ===== */
/* ID con nombre (design system: IdNombre): un identificador (SKU, sucursal, CEDIS, categoría) junto con su nombre,
   para leer qué es sin perder la clave. PD.idNombre regresa HTML (como PD.celda.*) para el render(v, fila) de PD.tabla,
   opciones de listas, rankings y ejes; PD.idNombre.texto da "Nombre (ID)" en texto plano para títulos, tooltips y CSV. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc } = PD;

  const limpio = (v) => String(v ?? "").trim();
  /** "Nombre (ID)" en texto plano; sin nombre, el ID. */
  const texto = (id, nombre) => (limpio(nombre) ? `${limpio(nombre)} (${limpio(id)})` : limpio(id));

  /** HTML del ID con su nombre.
      forma: "pila" (tablas, rankings, ejes: nombre arriba, ID debajo) | "fila" (opciones de Multiselect y Filtros:
             nombre a la izquierda, ID a la derecha) | "linea" (texto "Nombre (ID)" sin cambiar de fuente) |
             "id" (columnas angostas y ejes sin espacio: solo el ID, el nombre en el tooltip).
      derecha: true alinea la pila a la derecha (eje de barras acostadas).
      Sin nombre regresa solo el ID (mono 600, ink), sin "Sin nombre" ni raya. */
  PD.idNombre = (id, nombre, { forma = "pila", derecha = false } = {}) => {
    const i = limpio(id);
    const n = limpio(nombre);
    const tip = esc(texto(i, n));
    if (forma === "linea") return tip;
    if (!n) return `<span class="pd-idn-solo">${esc(i)}</span>`;
    if (forma === "id") return `<span class="pd-idn-solo" title="${tip}">${esc(i)}</span>`;
    const f = forma === "fila" ? "fila" : "pila";
    return `<span class="pd-idn pd-idn--${f}${derecha && f === "pila" ? " pd-idn--der" : ""}" title="${tip}"><span class="pd-idn__n">${esc(n)}</span><span class="pd-idn__id">${esc(i)}</span></span>`;
  };
  PD.idNombre.texto = texto;
})();

/* ===== Tabla de recomendaciones de inventario (componentes/tabla-inventario) ===== */
/* Tabla de recomendaciones de inventario (design system: Tabla, forma "Recomendaciones de inventario"):
   título, encabezado navy fijo, cuerpo con scroll, totales fijos y paginador. Óptimo y cantidad a comprar
   van como predicción (royal); estatus con Estado (Subabasto = error, Sobreabasto = warning, sin parpadeo). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const ARRIBA = SVG("m18 15-6-6-6 6"), ABAJO = SVG("m6 9 6 6 6-6");
  const nf = (v) => (typeof v === "number" ? v.toLocaleString("es-MX") : esc(v ?? "—"));

  const VARIANTES = {
    compra: { titulo: "Recomendaciones de compra", verbo: "comprar" },
    produccion: { titulo: "Recomendaciones de producción", verbo: "producir" },
    suministro: { titulo: "Recomendaciones de suministro", verbo: "suministrar" },
  };
  const ORDEN_ESTATUS = { subabasto: 0, adecuado: 1, sobreabasto: 2 };

  /** Paginador compacto como components/Paginador.tsx (se oculta si hay una sola página). */
  const paginador = (pag, paginas, total, porPagina) => {
    if (paginas <= 1) return "";
    const desde = (pag - 1) * porPagina + 1, hasta = Math.min(total, pag * porPagina);
    const b = (p, icono, label, off) => `<button type="button" data-p="${p}" aria-label="${label}" ${off ? "disabled" : ""}>${PD.ico(icono)}</button>`;
    return `<span data-info>${nf(desde)}–${nf(hasta)} de ${nf(total)}</span>
      <div class="pd-pager__btns">${b(1, "chevrons-left", "Primera página", pag === 1)}${b(pag - 1, "chevron-left", "Página anterior", pag === 1)}
      <span>Página <strong>${pag}</strong> de ${nf(paginas)}</span>
      ${b(pag + 1, "chevron-right", "Página siguiente", pag === paginas)}${b(paginas, "chevrons-right", "Última página", pag === paginas)}</div>`;
  };

  /** Tabla de recomendaciones.
      filas: [{ producto, categoria, cedis, inventario, reorden, optimo, cantidad, estatus, indice? }]
        estatus: "Adecuado" | "Subabasto" | "Sobreabasto". `cedis` solo en variante "suministro".
      variante: "compra" (por defecto) | "produccion" | "suministro" (CEDIS en vez de Categoría).
      titulo: por defecto "Recomendaciones de compra/producción/suministro".
      porPagina: 50. Los totales siempre suman TODAS las filas.
      Regresa { el, actualizar(filas) }. */
  PD.tablaInventario = (destino, { titulo, filas = [], variante = "compra", porPagina = 50 } = {}) => {
    const v = VARIANTES[variante] || VARIANTES.compra;
    const sum = variante === "suministro";
    const cols = [
      { key: "indice", label: "#", ancho: 4, cls: "is-indice" },
      { key: "producto", label: "Producto", ancho: sum ? 11 : 12, cls: "is-producto" },
      sum ? { key: "cedis", label: "CEDIS", ancho: 10, cls: "is-tenue" } : { key: "categoria", label: "Categoría", ancho: 10 },
      { key: "inventario", label: "Inventario real (unidades)", ancho: 14 },
      { key: "reorden", label: "Punto de reorden (unidades)", ancho: sum ? 15 : 14 },
      { key: "optimo", label: "Inventario óptimo (unidades)", ancho: sum ? 15 : 14, cls: "is-optimo" },
      { key: "cantidad", label: `Cantidad a ${v.verbo} (unidades)`, ancho: sum ? 18 : 17, cls: "is-cantidad" },
      { key: "estatus", label: "Estatus", ancho: sum ? 13 : 15 },
    ];

    let datos = [];
    let orden = { key: null, asc: true };
    let pagina = 1;

    const el = html(`
      <div class="pd-tinv">
        <div class="pd-tinv__titulo"><h3>${esc(titulo || v.titulo)}</h3></div>
        <div class="pd-tinv__cuerpo pd-scroll">
          <table class="pd-tinv__tabla">
            <colgroup>${cols.map((c) => `<col style="width:${c.ancho}%">`).join("")}</colgroup>
            <thead><tr>${cols.map((c) => `<th class="${c.cls || ""}" data-k="${c.key}" tabindex="0"><span>${esc(c.label)}<i data-ico></i></span></th>`).join("")}</tr></thead>
            <tbody></tbody>
            <tfoot><tr></tr></tfoot>
          </table>
        </div>
        <div class="pd-pager pd-tinv__pager"></div>
      </div>`);
    const tbody = el.querySelector("tbody");
    const tfoot = el.querySelector("tfoot tr");
    const pager = el.querySelector(".pd-tinv__pager");
    const cuerpo = el.querySelector(".pd-tinv__cuerpo");

    const valorOrden = (f, k) => (k === "estatus" ? ORDEN_ESTATUS[String(f.estatus).toLowerCase()] ?? 1 : f[k]);
    const ordenadas = () => {
      if (!orden.key) return datos;
      return datos.slice().sort((a, b) => {
        const x = valorOrden(a, orden.key), y = valorOrden(b, orden.key);
        const d = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "es", { numeric: true });
        return orden.asc ? d : -d;
      });
    };

    const pintar = () => {
      const r = ordenadas();
      const paginas = Math.max(1, Math.ceil(r.length / porPagina));
      pagina = Math.min(Math.max(1, pagina), paginas);
      const vis = r.slice((pagina - 1) * porPagina, pagina * porPagina);
      const grupo = sum ? "cedis" : "categoria";

      tbody.innerHTML = vis.length ? vis.map((f) => `
        <tr>
          <td class="is-indice">${esc(f.indice)}</td>
          <td class="is-producto">${esc(f.producto)}</td>
          <td class="${sum ? "is-tenue" : ""}">${esc(f[grupo] ?? "—")}</td>
          <td>${nf(f.inventario)}</td>
          <td>${nf(f.reorden)}</td>
          <td class="is-optimo">${nf(f.optimo)}</td>
          <td class="is-cantidad">${PD.celda.cantidad(f.cantidad)}</td>
          <td>${PD.celda.estatus(f.estatus)}</td>
        </tr>`).join("")
        : `<tr><td colspan="${cols.length}" class="pd-tinv__vacio">No hay productos para mostrar</td></tr>`;

      const s = (fn) => datos.reduce((a, f) => a + (Number(fn(f)) || 0), 0);
      tfoot.innerHTML = `
        <td></td><td class="is-total">Total</td><td></td>
        <td>${nf(s((f) => f.inventario))}</td>
        <td>${nf(s((f) => f.reorden))}</td>
        <td class="is-optimo">${nf(s((f) => f.optimo))}</td>
        <td class="is-cantidad">${nf(s((f) => (f.cantidad > 0 ? f.cantidad : 0)))}</td><td></td>`;

      el.querySelectorAll("th[data-k]").forEach((th) => {
        const activo = th.dataset.k === orden.key;
        th.classList.toggle("is-activo", activo);
        th.setAttribute("aria-sort", activo ? (orden.asc ? "ascending" : "descending") : "none");
        th.querySelector("[data-ico]").innerHTML = activo && !orden.asc ? ABAJO : ARRIBA;
      });

      pager.innerHTML = paginador(pagina, paginas, r.length, porPagina);
      pager.hidden = paginas <= 1;
      if (window.lucide) window.lucide.createIcons({ root: pager });
    };

    const ordenar = (k) => {
      orden = { key: k, asc: orden.key === k ? !orden.asc : true };
      pagina = 1;
      pintar();
    };
    el.querySelectorAll("th[data-k]").forEach((th) => {
      th.addEventListener("click", () => ordenar(th.dataset.k));
      th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ordenar(th.dataset.k); } });
    });
    pager.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-p]");
      if (b && !b.disabled) { pagina = Number(b.dataset.p); pintar(); cuerpo.scrollTop = 0; }
    });

    const actualizar = (nuevas = []) => {
      datos = nuevas.map((f, i) => ({ ...f, indice: f.indice ?? i + 1 }));
      pagina = 1;
      pintar();
    };
    actualizar(filas);
    montar(destino, el);
    return { el, actualizar };
  };
})();

/* ===== Tabla de descuentos mes a mes (componentes/tabla-descuentos) ===== */
/* Tabla de descuentos mes a mes (design system: Tabla, forma "Descuentos mes a mes"): el % de cada mes con
   intensidad de navy (aplicados) o en gris de recomendado (por venir), mes actual con borde navy, precio anterior
   tachado, inventarios con mini barra (PD.celda.minibarra) y venta y liquidación como predicción. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const ARRIBA = SVG("m18 15-6-6-6 6"), ABAJO = SVG("m6 9 6 6 6-6");
  const nf = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v).toLocaleString("es-MX") : "—");
  const dinero = (v) => `$${nf(v)}`;

  /** Clase del % de un mes: por venir = recomendado; aplicado = navy más intenso a mayor % (el descuento no es bueno ni malo). */
  const claseMes = (pct, futuro) =>
    futuro ? "is-futuro" : pct >= 40 ? "is-a40" : pct >= 30 ? "is-a30" : pct >= 20 ? "is-a20" : pct >= 10 ? "is-a10" : "";

  /** Paginador compacto (igual al de PD.tablaInventario). */
  const paginador = (pag, paginas, total, porPagina) => {
    if (paginas <= 1) return "";
    const desde = (pag - 1) * porPagina + 1, hasta = Math.min(total, pag * porPagina);
    const b = (p, icono, label, off) => `<button type="button" data-p="${p}" aria-label="${label}" ${off ? "disabled" : ""}>${PD.ico(icono)}</button>`;
    return `<span data-info>${nf(desde)}–${nf(hasta)} de ${nf(total)}</span>
      <div class="pd-pager__btns">${b(1, "chevrons-left", "Primera página", pag === 1)}${b(pag - 1, "chevron-left", "Página anterior", pag === 1)}
      <span>Página <strong>${pag}</strong> de ${nf(paginas)}</span>
      ${b(pag + 1, "chevron-right", "Página siguiente", pag === paginas)}${b(paginas, "chevrons-right", "Última página", pag === paginas)}</div>`;
  };

  /** Tabla de descuentos.
      filas: [{ producto, precio, precioNuevo, categoria,
                meses: [{ pct, unidades }],   // un objeto por mes (normalmente 6)
                mesActual,                    // 1-based; los meses posteriores se ven como "futuro"
                venta,                        // venta proyectada (si falta: suma de unidades)
                invActual, invInicial, invFinal, liquidacion }]   // liquidacion: 0–100
      titulo: "Gestión de descuentos". porPagina: 50. alto: 600 (alto máximo del área con scroll).
      Regresa { el, actualizar(filas) }. */
  PD.tablaDescuentos = (destino, { titulo = "Gestión de descuentos", filas = [], porPagina = 50, alto = 600 } = {}) => {
    let datos = [];
    let nMeses = 6;
    let orden = { key: null, asc: true };
    let pagina = 1;

    const el = html(`
      <div class="pd-tdesc">
        <div class="pd-tdesc__titulo"><h3>${esc(titulo)}</h3></div>
        <div class="pd-tdesc__cuerpo pd-scroll" style="max-height:${Number(alto) || 600}px">
          <table class="pd-tdesc__tabla"><thead><tr></tr></thead><tbody></tbody></table>
          <div class="pd-tdesc__vacio" hidden><span class="pd-tdesc__vacio-icono">${PD.ico("package")}</span><b>No se encontraron datos</b><small>Ajusta los filtros de búsqueda</small></div>
        </div>
        <div class="pd-tdesc__totales"></div>
        <div class="pd-pager pd-tdesc__pager"></div>
      </div>`);
    const thead = el.querySelector("thead tr");
    const tbody = el.querySelector("tbody");
    const cuerpo = el.querySelector(".pd-tdesc__cuerpo");
    const pager = el.querySelector(".pd-tdesc__pager");

    const th = (k, label, cls = "") =>
      `<th class="${cls}" data-k="${k}" tabindex="0"><span>${esc(label)}<i data-ico></i></span></th>`;
    const encabezado = () => {
      // "actual" va en el encabezado solo si todos los productos van en el mismo mes
      const actuales = [...new Set(datos.map((f) => f.mesActual))];
      const mesComun = actuales.length === 1 ? actuales[0] : null;
      thead.innerHTML =
        th("indice", "#", "is-centro") + th("producto", "Producto") + th("categoria", "Categoría") +
        Array.from({ length: nMeses }, (_, i) => `<th class="is-mes">Mes ${i + 1}${i + 1 === mesComun ? " · actual" : ""}</th>`).join("") +
        th("venta", "Venta proyectada (piezas)", "is-centro") +
        th("invActual", "Inventario actual", "is-centro") +
        th("invFinal", "Inventario final esperado", "is-centro") +
        th("liquidacion", "Liquidación esperada", "is-centro");
      thead.querySelectorAll("th[data-k]").forEach((t) => {
        const ir = () => {
          orden = { key: t.dataset.k, asc: orden.key === t.dataset.k ? !orden.asc : true };
          pagina = 1;
          pintar();
        };
        t.addEventListener("click", ir);
        t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } });
      });
    };

    const ordenadas = () => {
      if (!orden.key) return datos;
      return datos.slice().sort((a, b) => {
        const x = a[orden.key], y = b[orden.key];
        const d = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "es", { numeric: true });
        return orden.asc ? d : -d;
      });
    };

    const fila = (p) => {
      const rebaja = typeof p.precioNuevo === "number" && typeof p.precio === "number" && p.precioNuevo < p.precio;
      const meses = Array.from({ length: nMeses }, (_, i) => {
        const m = p.meses[i] || {};
        const n = i + 1, actual = n === p.mesActual, futuro = p.mesActual != null && n > p.mesActual;
        const pct = Number(m.pct) || 0;
        return `<td class="is-mes${actual ? " is-mes-actual" : ""}"><div class="pd-tdesc__mes">
          <span class="pd-tdesc__chip ${claseMes(pct, futuro)}">${nf(pct)} %</span>
          <span class="pd-tdesc__u">${nf(m.unidades)} pzas</span></div></td>`;
      }).join("");
      return `<tr>
        <td class="is-indice">${esc(p.indice)}</td>
        <td><div class="pd-tdesc__prod">${esc(p.producto)}</div>
          <div class="pd-tdesc__precio">${rebaja ? `<s>${dinero(p.precio)}</s> → <b>${dinero(p.precioNuevo)}</b>` : dinero(p.precio)}</div></td>
        <td>${esc(p.categoria ?? "—")}</td>
        ${meses}
        <td class="is-venta">${nf(p.venta)}</td>
        <td class="is-centro">${PD.celda.minibarra(p.invActual, p.invInicial)}</td>
        <td class="is-centro">${PD.celda.minibarra(p.invFinal, p.invInicial)}</td>
        <td class="is-liq">${nf(p.liquidacion)} %</td>
      </tr>`;
    };

    const pintar = () => {
      const r = ordenadas();
      const paginas = Math.max(1, Math.ceil(r.length / porPagina));
      pagina = Math.min(Math.max(1, pagina), paginas);
      tbody.innerHTML = r.slice((pagina - 1) * porPagina, pagina * porPagina).map(fila).join("");
      el.querySelector(".pd-tdesc__vacio").hidden = r.length > 0;

      const tot = el.querySelector(".pd-tdesc__totales");
      tot.hidden = !r.length;
      if (r.length) {
        const prom = r.reduce((a, f) => a + (Number(f.liquidacion) || 0), 0) / r.length;
        const inv = r.reduce((a, f) => a + (Number(f.invActual) || 0), 0);
        tot.innerHTML = `<span><strong>${nf(r.length)}</strong> registros</span>
          <span>Liquidación promedio: <strong class="is-prediccion">${prom.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %</strong></span>
          <span>Inventario actual: <strong>${nf(inv)}</strong></span>`;
      }

      thead.querySelectorAll("th[data-k]").forEach((t) => {
        const activo = t.dataset.k === orden.key;
        t.classList.toggle("is-activo", activo);
        t.setAttribute("aria-sort", activo ? (orden.asc ? "ascending" : "descending") : "none");
        t.querySelector("[data-ico]").innerHTML = activo && orden.asc ? ARRIBA : ABAJO;
      });

      pager.innerHTML = paginador(pagina, paginas, r.length, porPagina);
      pager.hidden = paginas <= 1;
      PD.icons();
    };

    pager.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-p]");
      if (b && !b.disabled) { pagina = Number(b.dataset.p); pintar(); cuerpo.scrollTop = 0; }
    });

    const actualizar = (nuevas = []) => {
      datos = nuevas.map((f, i) => ({
        ...f,
        meses: f.meses || [],
        indice: f.indice ?? i + 1,
        venta: typeof f.venta === "number" ? f.venta : (f.meses || []).reduce((a, m) => a + (Number(m.unidades) || 0), 0),
      }));
      nMeses = Math.max(6, ...datos.map((f) => f.meses.length));
      pagina = 1;
      encabezado();
      pintar();
    };
    actualizar(filas);
    montar(destino, el);
    return { el, actualizar };
  };
})();

/* ===== Lista de productos en alerta (componentes/lista-alertas) ===== */
/* Lista de productos en alerta (design system: ListaAlertas): Panel con conteos de Subabasto / Sobreabasto
   (cifra + Estado) y la lista de SKU (con CEDIS en Supplier) con su Estado; sin alertas, palomita status-ok. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  // Estatus en alerta → tipo de Estado
  const TIPO = { subabasto: "error", sobreabasto: "warning" };
  const NOMBRE = { subabasto: "Subabasto", sobreabasto: "Sobreabasto" };
  const clave = (s) => String(s ?? "").toLowerCase();
  const estado = (k) => `<span class="pd-status pd-status--${TIPO[k]}">${NOMBRE[k]}</span>`;

  /** Panel de productos que requieren atención.
      items: [{ producto, cedis?, estatus: "Subabasto" | "Sobreabasto" }]
        (los que tengan otro estatus, p. ej. "Adecuado", se ignoran).
      titulo: "Productos que requieren compra" | "…producción" | "Productos - CEDIS que requieren atención".
      sobreabasto: true/false muestra el conteo de Sobreabasto (por defecto, solo si hay alguno).
      Regresa { el, actualizar(items) }. */
  PD.listaAlertas = (destino, { titulo = "Productos que requieren compra", items = [], sobreabasto } = {}) => {
    const el = html(`<div class="pd-card pd-alertas">
      <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3></div>
      <div class="pd-alertas__cuerpo" data-cuerpo></div>
    </div>`);
    const cuerpo = el.querySelector("[data-cuerpo]");

    const actualizar = (lista = []) => {
      const alertas = lista.filter((i) => TIPO[clave(i.estatus)]);
      const sub = alertas.filter((i) => clave(i.estatus) === "subabasto").length;
      const sob = alertas.length - sub;
      const verSob = sobreabasto ?? sob > 0;
      const conteo = (k, n) => `<div class="pd-alertas__conteo"><span class="pd-alertas__num">${n.toLocaleString("es-MX")}</span>${estado(k)}</div>`;
      cuerpo.innerHTML = alertas.length || verSob ? `
        <div class="pd-alertas__resumen">${conteo("subabasto", sub)}${verSob ? conteo("sobreabasto", sob) : ""}</div>
        <div class="pd-alertas__cont">${alertas.length ? `
          <ul class="pd-alertas__lista">${alertas.map((i) => `
            <li class="pd-alertas__item">
              <div class="pd-alertas__info"><span class="pd-alertas__sku">${esc(i.producto)}</span>${i.cedis ? `<span class="pd-alertas__cedis">${esc(i.cedis)}</span>` : ""}</div>
              ${estado(clave(i.estatus))}
            </li>`).join("")}</ul>` : vacio()}
        </div>` : vacio();
      PD.icons();
    };
    const vacio = () => `<div class="pd-alertas__vacio"><span class="pd-alertas__check" aria-hidden="true">${ico("check")}</span><b>Sin productos en alerta</b><span>Todo el inventario está en nivel adecuado</span></div>`;
    actualizar(items);
    montar(destino, el);
    return { el, actualizar };
  };
})();

/* ===== Tabla con filtro por columna (componentes/tabla-filtro-columnas) ===== */
/* Tabla con filtro por columna (design system: Tabla, forma "Compacta"): Etiqueta "tabla", conteo de filas y CSV
   chico arriba; encabezado navy con ↑/↓/↕ y una fila de buscadores que filtran sobre el valor ya formateado. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const RE_DINERO = /(venta|monto|precio|costo|importe|ingreso|utilidad|ganancia|valor|mxn|\$)/i;
  const RE_PCT = /(%|pct|porcentaje|margen|tasa|fill|descuento|error|participaci)/i;

  /** Formato del demo: "monetario" ($ con 2 decimales), "porcentaje" (2 decimales + %),
      "unidades"/"otro" (miles es-MX, hasta 2 decimales), "texto", o una función (v, fila). */
  const formatear = (v, formato, fila) => {
    if (typeof formato === "function") return String(formato(v, fila));
    if (v === null || v === undefined || v === "") return "—";
    const n = Number(v);
    if (formato === "monetario") return "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (formato === "porcentaje") return n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
    if (formato !== "texto" && typeof v !== "boolean" && !isNaN(n)) return n.toLocaleString("es-MX", { maximumFractionDigits: 2 });
    return String(v);
  };
  // Las cifras van a la derecha
  const esNum = (c) => ["monetario", "porcentaje", "unidades", "otro"].includes(c.formato);
  const detectar = (col, filas) => {
    const muestra = filas.find((f) => f[col.key] !== null && f[col.key] !== undefined);
    if (!muestra || typeof muestra[col.key] !== "number") return "texto";
    const nombre = `${col.key} ${col.label || ""}`;
    return RE_PCT.test(nombre) ? "porcentaje" : RE_DINERO.test(nombre) ? "monetario" : "unidades";
  };

  /** Tabla con filtro por columna.
      columnas: [{ key, label, formato }]   (opcional: si falta se usan las llaves de la primera fila)
        formato: "monetario" | "porcentaje" | "unidades" | "texto" | (v, fila) => texto.
                 Si no se da, se detecta por el nombre de la columna (venta/precio → $, %/margen → %).
      filas: [{...}]
      modo: "inline" (máx. 672 px de ancho y 288 px de alto) | "panel" (alto del contenedor, tope 70vh).
      nombreArchivo: "tabla" (para el CSV).
      Regresa { el, actualizar(filas) }. */
  PD.tablaFiltros = (destino, { columnas, filas = [], modo = "inline", nombreArchivo = "tabla" } = {}) => {
    let datos = [];
    let cols = [];
    let orden = { key: null, asc: true };
    const filtros = {};

    const el = html(`
      <div class="pd-tfil pd-tfil--${modo === "panel" ? "panel" : "inline"}">
        <div class="pd-tfil__barra">
          <span class="pd-badge pd-badge--muted">tabla</span>
          <span class="pd-tfil__filas" data-filas></span>
          <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm pd-tfil__csv" title="Descargar CSV">${PD.ico("download")}CSV</button>
        </div>
        <div class="pd-tfil__cuerpo pd-scroll">
          <table class="pd-tfil__tabla"><thead><tr data-orden></tr><tr data-filtros class="pd-tfil__filtros"></tr></thead><tbody></tbody></table>
        </div>
      </div>`);
    const trOrden = el.querySelector("[data-orden]");
    const trFiltros = el.querySelector("[data-filtros]");
    const tbody = el.querySelector("tbody");

    const filtradas = () => {
      const activos = Object.entries(filtros).filter(([, t]) => t);
      let r = activos.length
        ? datos.filter((f) => activos.every(([k, t]) => {
            const c = cols.find((x) => x.key === k);
            return formatear(f[k], c && c.formato, f).toLowerCase().includes(t.toLowerCase());
          }))
        : datos;
      if (orden.key) {
        r = r.slice().sort((a, b) => {
          const x = a[orden.key], y = b[orden.key];
          const d = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "es", { numeric: true });
          return orden.asc ? d : -d;
        });
      }
      return r;
    };

    const pintarCuerpo = () => {
      const r = filtradas();
      const hay = Object.values(filtros).some(Boolean);
      const n = (x) => x.toLocaleString("es-MX");
      el.querySelector("[data-filas]").textContent = hay ? `${n(r.length)} de ${n(datos.length)} filas` : `${n(datos.length)} filas`;
      tbody.innerHTML = r.length
        ? r.map((f) => `<tr>${cols.map((c) => `<td class="${esNum(c) ? "is-num" : ""}">${esc(formatear(f[c.key], c.formato, f))}</td>`).join("")}</tr>`).join("")
        : `<tr><td colspan="${cols.length || 1}" class="pd-tfil__vacio">Ningún resultado coincide con el filtro.</td></tr>`;
      trOrden.querySelectorAll("th").forEach((th) => {
        const activo = th.dataset.k === orden.key;
        th.setAttribute("aria-sort", activo ? (orden.asc ? "ascending" : "descending") : "none");
        const s = th.querySelector("[data-flecha]");
        s.className = activo ? "pd-tfil__flecha is-activa" : "pd-tfil__flecha";
        s.textContent = activo ? (orden.asc ? "↑" : "↓") : "↕";
      });
    };

    const pintarEncabezado = () => {
      trOrden.innerHTML = cols.map((c) => `<th data-k="${esc(c.key)}" tabindex="0" class="${esNum(c) ? "is-num" : ""}"><span>${esc(c.label ?? c.key)}<span data-flecha></span></span></th>`).join("");
      trFiltros.innerHTML = cols.map((c) => `<th><input type="text" data-k="${esc(c.key)}" value="${esc(filtros[c.key] || "")}" placeholder="Buscar…" aria-label="Buscar en ${esc(c.label ?? c.key)}" /></th>`).join("");
    };

    trOrden.addEventListener("click", (e) => {
      const th = e.target.closest("th[data-k]");
      if (!th) return;
      orden = { key: th.dataset.k, asc: orden.key === th.dataset.k ? !orden.asc : true };
      pintarCuerpo();
    });
    trOrden.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("th[data-k]")) { e.preventDefault(); e.target.click(); }
    });
    trFiltros.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (e.target.value) filtros[k] = e.target.value; else delete filtros[k];
      pintarCuerpo();
    });

    // CSV con los valores crudos de lo que se ve (filtro + orden).
    // En artefactos de Claude el sandbox puede bloquear la descarga.
    el.querySelector(".pd-tfil__csv").addEventListener("click", () => {
      const cel = (v) => {
        const s = v === null || v === undefined ? "" : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const txt = [cols.map((c) => cel(c.label ?? c.key)).join(","), ...filtradas().map((f) => cols.map((c) => cel(f[c.key])).join(","))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/csv;charset=utf-8;" }));
      a.download = `${nombreArchivo}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });

    const actualizar = (nuevas = []) => {
      datos = nuevas.slice();
      const base = columnas && columnas.length ? columnas : Object.keys(datos[0] || {}).map((key) => ({ key, label: key }));
      cols = base.map((c) => ({ ...c, formato: c.formato || detectar(c, datos) }));
      pintarEncabezado();
      pintarCuerpo();
    };
    actualizar(filas);
    montar(destino, el);
    return { el, actualizar };
  };
})();

/* ===== Gráficas (línea, barras, área, dona) (componentes/graficas) ===== */
/* Gráfica (design system: Grafica): PD.grafica(destino, opciones) con Chart.js y los colores por papel del design
   system (real data-actual-line, predicción data-forecast-line punteada 4 · 3, comparación data-compare-line,
   categorías series-1…8 sin series-7). Ejes y leyenda en caption, rejilla solo horizontal, tooltip navy de 12 px,
   área con relleno al 8 % sin degradado y nada animado al entrar. La dona sigue aquí por compatibilidad
   (en el design system es Distribucion). También deja los ayudantes de color que usan las demás gráficas. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar, mezclar } = PD;

  /* ---------- Colores del design system para lo que pinta JS ---------- */

  // Categorías: series-1 a series-8 en orden, sin series-7 (gris de referencia)
  const SERIES = ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-8"];
  /** Nombre del token de la categoría i ("series-1"…). */
  PD.serieToken = (i) => SERIES[((i % SERIES.length) + SERIES.length) % SERIES.length];
  /** Color resuelto de la categoría i. */
  PD.colorSerie = (i) => PD.token(PD.serieToken(i));

  // Papel de una serie → token de línea/barra
  const PAPELES = {
    real: "data-actual-line", historico: "data-actual-line", "histórico": "data-actual-line", dato: "data-actual-line",
    prediccion: "data-forecast-line", "predicción": "data-forecast-line", pronostico: "data-forecast-line",
    // Lo que calcula el modelo (óptimo, recomendado) es predicción
    optimo: "data-forecast-line", "óptimo": "data-forecast-line", recomendado: "data-forecast-line",
    comparacion: "data-compare-line", "comparación": "data-compare-line",
    // Segundo tono de predicción (data-forecast), para apilar dos partes de lo que calcula el modelo
    // (demanda esperada en prediccion + safety stock en prediccionFuerte)
    prediccionfuerte: "data-forecast",
  };
  /** Token del papel ("real", "prediccion", "comparacion") o null si no es un papel. */
  PD.papelToken = (papel) => PAPELES[String(papel ?? "").toLowerCase()] || null;

  /** Color con transparencia, para rellenos y atenuar: acepta #rgb, #rrggbb(aa), rgb() y funciones modernas (oklch…). */
  PD.conAlfa = (color, a) => {
    const c = String(color || "").trim();
    if (c.startsWith("#")) {
      let h = c.slice(1);
      if (h.length <= 4) h = h.split("").map((x) => x + x).join("");
      const n = parseInt(h.slice(0, 6), 16);
      const a0 = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${+(a * a0).toFixed(3)})`;
    }
    const m = c.match(/^([a-z]+)\((.*)\)$/i);
    if (!m) return c;
    const fn = m[1].toLowerCase().replace(/a$/, "");
    if (m[2].includes(",")) return `${fn}a(${m[2].split(",").slice(0, 3).join(",")},${a})`;
    return `${fn}(${m[2].split("/")[0].trim()} / ${a})`;
  };

  /** Tipo de Estado de una palabra ("Adecuado" → "ok"), si PD.tipoEstado está cargado (componentes/tabla). */
  const tipoEstado = (t) => (PD.tipoEstado ? PD.tipoEstado(t) : null);
  /** Color de relleno de una parte: el de su Estado (status-*-fill) si es un estado, si no la categoría i. */
  PD.colorParte = (parte, i) => {
    const k = PD.tipoParte(parte);
    return k ? `var(--status-${k}-fill)` : `var(--${PD.serieToken(i)})`;
  };

  /** Ícono de Lucide de cada tipo de Estado (como en las vistas previas de Distribucion y Tabla). */
  PD.iconoEstado = { ok: "check", info: "plus", warning: "triangle-alert", error: "circle-x" };
  /** Tipo de Estado de una parte ({ estado | tipo | etiqueta }) o null si es una categoría. */
  PD.tipoParte = (parte) => {
    const k = parte.estado || parte.tipo || tipoEstado(parte.etiqueta ?? parte.nombre);
    return ["ok", "info", "warning", "error"].includes(k) ? k : null;
  };

  /** Opciones del tooltip navy del design system (para mezclar en plugins.tooltip). */
  PD.tooltipNavy = (extra = {}) => PD.mezclar({
    backgroundColor: PD.token("navy"), titleColor: PD.token("white"), bodyColor: PD.token("white"),
    titleFont: { size: 12, weight: "700" }, bodyFont: { size: 12, weight: "400" },
    padding: { x: 10, y: 6 }, cornerRadius: 4, boxPadding: 6, boxWidth: 8, boxHeight: 8, caretSize: 0,
    callbacks: {
      // Muestra de color: la línea o la barra de la serie, con borde blanco
      labelColor: (c) => {
        const d = c.dataset;
        let col = c.chart.config.type === "line" || d.type === "line" || d.showLine ? d.borderColor : d.backgroundColor;
        if (Array.isArray(col)) col = col[c.dataIndex];
        if (typeof col !== "string") col = d.borderColor;
        return { borderColor: PD.token("white"), backgroundColor: col, borderWidth: 1, borderRadius: 2 };
      },
    },
  }, extra);

  /** Línea vertical de "corte" (fin del histórico): 1 px punteada ink-muted con "Corte" en caption arriba.
      Opción de la gráfica: plugins.pdCorte = { indice, texto }. */
  const pluginCorte = {
    id: "pdCorte",
    afterDatasetsDraw(chart, _a, o) {
      if (!o || o.indice == null || o.indice < 0) return;
      const x = chart.scales.x.getPixelForValue(o.indice);
      const { left, right, top, bottom } = chart.chartArea;
      if (x < left - 0.5 || x > right + 0.5) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.strokeStyle = PD.token("ink-muted");
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
      if (o.texto !== false) {
        ctx.setLineDash([]);
        ctx.fillStyle = PD.token("ink-muted");
        ctx.font = `400 12px ${PD.token("font-text")}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(o.texto || "Corte", x, top - 4);
      }
      ctx.restore();
    },
  };

  /** Cifra al final de cada barra horizontal, en ink. Opción: plugins.pdValores = { formato }. */
  const pluginValores = {
    id: "pdValores",
    afterDatasetsDraw(chart, _a, o) {
      if (!o || !o.formato) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.fillStyle = PD.token("ink");
      ctx.font = `600 12px ${PD.token("font-text")}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      chart.data.datasets.forEach((d, di) => {
        chart.getDatasetMeta(di).data.forEach((bar, i) => {
          if (d.data[i] == null) return;
          ctx.fillText(PD.formato(d.data[i], o.formato), bar.x + 6, bar.y);
        });
      });
      ctx.restore();
    },
  };

  // Tono de una marca → token. Los tres primeros son los colores de papel de las series (para señalar un
  // punto sobre su línea); el resto, de estatus o de texto.
  const TONO_MARCA = {
    real: "data-actual-line", prediccion: "data-forecast-line", comparacion: "data-compare-line",
    error: "status-error", warning: "status-warning", ok: "status-ok", ink: "ink", inkMuted: "ink-muted",
  };
  const ALFA_ARRIBA = 0.2;   // franja: la primera serie queda arriba ("sobra"), gris de comparación al 20 %
  const ALFA_ABAJO = 0.28;   // franja: la primera serie queda abajo ("falta"), azul de predicción al 28 %
  const ALFA_ZONA = 0.1;     // zona sombreada de las marcas: más tenue que las franjas, no es un dato

  /** Marcas encima de las series: puntos, líneas verticales y una zona hasta el final del eje.
      Opción de la gráfica: plugins.pdMarcas = { puntos, lineas, zona }. Sin texto dentro del área: los rótulos van en la leyenda. */
  const pluginMarcas = {
    id: "pdMarcas",
    afterDatasetsDraw(chart, _a, m) {
      if (!m) return;
      const { ctx, chartArea: area } = chart;
      const ex = chart.scales.x, ey = chart.scales.y;
      const n = chart.data.labels?.length ?? 0;
      if (!ex || !ey || !area || !n) return;
      const color = (t) => PD.token(TONO_MARCA[t] || "ink");
      // El eje X es de etiquetas: los enteros caen en los ticks y una posición fraccionaria se interpola entre vecinos
      const px = (x) => {
        const i = Math.max(0, Math.min(n - 1, x));
        const a = Math.floor(i), b = Math.min(n - 1, a + 1);
        const pa = ex.getPixelForValue(a);
        return pa + (ex.getPixelForValue(b) - pa) * (i - a);
      };
      ctx.save();
      if (m.zona) {
        const x0 = px(m.zona.desde);
        ctx.fillStyle = PD.conAlfa(color(m.zona.tono || "error"), ALFA_ZONA);
        ctx.fillRect(x0, area.top, area.right - x0, area.bottom - area.top);
      }
      for (const l of m.lineas || []) {
        const x = px(l.x);
        ctx.strokeStyle = color(l.tono || "inkMuted");
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(x, area.top); ctx.lineTo(x, area.bottom); ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const p of m.puntos || []) {
        // La Y se sujeta al área: un punto calculado puede caer un pelo arriba del máximo del eje y parecería que desapareció
        const y = Math.min(area.bottom, Math.max(area.top, ey.getPixelForValue(p.y)));
        ctx.beginPath();
        ctx.arc(px(p.x), y, 5, 0, Math.PI * 2);
        ctx.fillStyle = color(p.tono || "prediccion");
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = PD.token("white");
        ctx.stroke();
      }
      ctx.restore();
    },
  };

  let temaListo = false;
  /** Tema de Chart.js con los tokens del design system (una vez por página). */
  function temaChart() {
    if (temaListo || !window.Chart) return;
    temaListo = true;
    const C = window.Chart;
    C.defaults.font.family = PD.token("font-text") || "system-ui, sans-serif";
    C.defaults.font.size = 12;
    C.defaults.color = PD.token("ink-muted");
    C.defaults.borderColor = PD.token("border-soft");
    C.defaults.maintainAspectRatio = false;
    C.defaults.responsive = true;
    C.defaults.animation = false; // nada se anima al entrar
    C.defaults.elements.line.borderWidth = 2;
    C.defaults.elements.point.radius = 0;
    C.defaults.elements.point.hoverRadius = 4;
    C.defaults.elements.bar.borderRadius = 2;
    // Los callbacks se suman a los de Chart.js (beforeLabel, afterLabel…): si se reemplazan, el tooltip truena
    const { callbacks, ...tip } = PD.tooltipNavy();
    Object.assign(C.defaults.plugins.tooltip, tip);
    Object.assign(C.defaults.plugins.tooltip.callbacks, callbacks);
    C.defaults.plugins.legend.display = false;
    C.register(pluginCorte, pluginValores, pluginMarcas);
  }

  /** Ejes del design system: rejilla horizontal border-soft, línea base border, sin rejilla vertical. */
  PD.ejesGrafica = ({ formato = "num", horizontal = false, apilada = false, ejeX, ejeY, desdeCero = true, maxEje } = {}) => {
    const fmt = (v) => PD.formato(v, formato);
    const titulo = (t) => (t ? { display: true, text: t, color: PD.token("ink-muted"), font: { size: 12, weight: "400" } } : { display: false });
    const categoria = { stacked: apilada, grid: { display: false }, border: { color: PD.token("border") }, ticks: { maxRotation: 0, autoSkipPadding: 12 } };
    const valor = { stacked: apilada, beginAtZero: desdeCero, ...(maxEje ? { suggestedMax: maxEje } : {}), grid: { color: PD.token("border-soft") }, border: { display: false }, ticks: { callback: (v) => fmt(v) } };
    return horizontal
      ? { x: { ...valor, display: false }, y: { ...categoria, title: titulo(ejeY) } }
      : { x: { ...categoria, title: titulo(ejeX) }, y: { ...valor, title: titulo(ejeY) } };
  };

  /** HTML de "sin datos" de una gráfica. */
  PD.graficaVaciaHtml = ({ icono = "chart-column", titulo = "Sin datos para graficar", texto = "Ajusta los filtros de búsqueda" } = {}) =>
    `<div class="pd-chart__none"><span class="pd-chart__none-icono">${ico(icono)}</span><b>${esc(titulo)}</b><small>${esc(texto)}</small></div>`;

  /** Muestra de la leyenda: "linea" (continua), "punteada", "cuadro" o "punto", con un color CSS (var(--token)). */
  PD.muestraLeyenda = (forma, color) => {
    if (forma === "cuadro") return `<span class="pd-legend__box" style="--c:${esc(color)}"></span>`;
    if (forma === "punto") return `<span class="pd-legend__dot" style="--c:${esc(color)}"></span>`;
    return `<svg class="pd-legend__line" viewBox="0 0 18 10" aria-hidden="true"><line x1="1" y1="5" x2="17" y2="5" style="stroke:${esc(color)}" stroke-width="2"${forma === "punteada" ? ' stroke-dasharray="4 3"' : ""}></line></svg>`;
  };

  /** Gráfica en un Panel.
      tipo: "linea" | "barras" | "barras-h" | "area" | "dona" | "pronostico"
      etiquetas: ["Ene", "Feb", …]
      series: [{ nombre, datos: [..], papel: "real"|"prediccion"|"prediccionFuerte"|"comparacion", estilo: "solida"|"punteada", relleno, tipo: "linea"|"barras" }]
        Sin papel, cada serie es una categoría (series-1, series-2…). color ya no aplica.
        prediccionFuerte = segundo tono de predicción (data-forecast, royal; prediccion es data-forecast-line, sky),
        para barras apiladas de demanda esperada + safety stock.
      Opciones: titulo, subtitulo (periodo, en caption debajo del título), alto (360), formato ("num"|"moneda"|…), apilada,
        maxEje (tope fijo del eje de las cifras = suggestedMax de Chart.js: el eje no se reescala cuando solo cambia una parte
          de los datos; las barras que no cambian no parecen cambiar. Pásalo ya redondeado a una cifra cerrada),
        ejeX, ejeY (títulos), corte: { indice, texto } (línea vertical),
        archivo: "nombre-base"  (sin extensión) → el menú Exportar con PNG (fondo blanco) y CSV de lo graficado; sin él no hay PNG ni CSV,
        nombreEtiquetas: primera columna del CSV ("Periodo"), exportarExtra: [{ etiqueta, detalle, icono, onClick }] más renglones del menú,
        acciones: HTML o nodo con controles antes de Exportar, expandible: true → botón ⛶ de pantalla completa (Esc cierra; PD.pantallaCompleta),
        ayudaTitulo: una frase en el ⓘ junto al título, sinDatos: { icono, titulo, texto } cuando no hay series con datos (alto de la gráfica),
        franja: { serie, contra, arriba, abajo, ayudaArriba, ayudaAbajo } (solo líneas): rellena el hueco entre las series
          `serie` y `contra` (índices en `series`): gris de comparación al 20 % cuando `serie` queda arriba (se llama `arriba`,
          "Sobra") y azul de predicción al 28 % cuando queda abajo (`abajo`, "Falta"). El tooltip dice cuánto; la leyenda solo
          muestra el tramo que aparece; ayudaArriba / ayudaAbajo ponen una ⓘ en su renglón de leyenda.
        marcas: { puntos: [{ x, y, texto, tono }], lineas: [{ x, texto, tono }], zona: { desde, texto, tono } } (solo líneas):
          anotaciones ENCIMA de las series. x va en ÍNDICE de `etiquetas` y admite fracción (el eje es de etiquetas); y en las
          unidades del eje. `texto` va en la LEYENDA, no sobre la marca (dos marcas cercanas se taparían). tono: "real" |
          "prediccion" | "comparacion" | "error" | "warning" | "ok" | "ink" | "inkMuted" (por omisión punto "prediccion",
          línea "inkMuted", zona "error"). zona sombrea desde `desde` hasta el final del eje.
        opciones: [{ valor, texto }] + activa + onOpcion(valor, ctrl) → Segmentado Día/Semana/Mes,
        pie: "texto con <strong>html</strong>", centro: { valor, texto } (dona),
        chartOptions: {…} se mezcla con las opciones de Chart.js.
      "pronostico" = líneas donde la última serie es la predicción (punteada) y las demás el dato real.
      Regresa { el, chart, actualizar({ etiquetas, series }) }. */
  PD.grafica = (destino, cfg = {}) => {
    const {
      tipo = "linea", titulo = "", subtitulo = "", alto = 360, formato = "num", apilada = false, maxEje,
      ejeX, ejeY, corte, opciones, activa, onOpcion, pie, centro, chartOptions = {},
      archivo, nombreEtiquetas = "Periodo", exportarExtra = [], acciones, expandible = false, ayudaTitulo, sinDatos = {},
    } = cfg;
    const hayExtras = !!(acciones || archivo || exportarExtra.length || expandible);
    const card = html(`
      <div class="pd-card pd-chart">
        <div class="pd-card__head pd-card__head--split">
          <div><h3 class="pd-card__title">${esc(titulo)}${ayudaTitulo ? `<button type="button" class="pd-pron__ayuda" data-ayuda-titulo aria-haspopup="dialog" aria-expanded="false" aria-label="Qué muestra ${esc(titulo || "la gráfica")}" title="Qué muestra ${esc(titulo || "la gráfica")}">${ico("info")}</button>` : ""}</h3><p class="pd-chart__sub">${esc(subtitulo)}</p></div>
          ${opciones || hayExtras ? `<div class="pd-chart__acciones" data-acciones>${opciones ? `<div class="pd-seg" role="group">${opciones.map((o) => `<button type="button" data-v="${esc(o.valor)}" class="${o.valor === (activa ?? opciones[0].valor) ? "is-active" : ""}">${esc(o.texto)}</button>`).join("")}</div>` : ""}</div>` : ""}
        </div>
        <div class="pd-chart__body">
          <div class="pd-legend" data-legend></div>
          <div class="pd-chart__canvas" style="height:${+alto || 360}px"><canvas role="img" aria-label="${esc(titulo)}"></canvas></div>
          <div class="pd-chart__vacio" data-vacio hidden style="height:${+alto || 360}px">${PD.graficaVaciaHtml({ icono: tipo === "dona" ? "chart-pie" : tipo === "barras" || tipo === "barras-h" ? "chart-column" : "chart-line", ...sinDatos })}</div>
        </div>
        ${pie ? `<div class="pd-chart__foot"><span>${pie}</span></div>` : ""}
      </div>`);
    montar(destino, card);

    const lienzo = card.querySelector(".pd-chart__canvas");
    if (!window.Chart) {
      lienzo.innerHTML = PD.graficaVaciaHtml({ titulo: "Falta Chart.js", texto: "Agrega el script de Chart.js antes de polydata.js" });
      PD.icons();
      return { el: card, chart: null, actualizar() {} };
    }
    temaChart();

    const esDona = tipo === "dona";
    const horizontal = tipo === "barras-h";
    let chart;

    // ⓘ junto al título
    const ayudaTit = card.querySelector("[data-ayuda-titulo]");
    if (ayudaTit) PD.conPopover(ayudaTit, () => html(`<p class="pd-pron__ayuda-texto">${esc(ayudaTitulo)}</p>`), { ancho: 280 });

    // Acciones del panel, en este orden: Segmentado (opciones), acciones propias, Exportar (PNG y CSV) y pantalla completa
    const acc = card.querySelector("[data-acciones]");
    if (acc) {
      if (acciones) typeof acciones === "string" ? acc.insertAdjacentHTML("beforeend", acciones) : acc.appendChild(acciones);
      const descargar = (href, nombre) => {
        const a = document.createElement("a");
        a.href = href; a.download = nombre;
        document.body.appendChild(a); a.click(); a.remove();
      };
      // PNG con fondo blanco (el canvas de Chart.js es transparente) y CSV de lo graficado
      const exportarPNG = () => {
        const c = chart && chart.canvas;
        if (!c) return;
        const copia = document.createElement("canvas");
        copia.width = c.width; copia.height = c.height;
        const cx = copia.getContext("2d");
        cx.fillStyle = PD.token("white");
        cx.fillRect(0, 0, copia.width, copia.height);
        cx.drawImage(c, 0, 0);
        descargar(copia.toDataURL("image/png"), `${archivo}.png`);
      };
      const exportarCSV = () => {
        const celda = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
        const et = cfg.etiquetas || [], se = cfg.series || [];
        const filas = [[nombreEtiquetas, ...se.map((s) => s.nombre)], ...et.map((e, i) => [e, ...se.map((s) => Math.round(s.datos[i] ?? 0))])];
        const url = URL.createObjectURL(new Blob(["﻿" + filas.map((f) => f.map(celda).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
        descargar(url, `${archivo}.csv`);
        URL.revokeObjectURL(url);
      };
      const exportar = [
        ...(archivo ? [
          { etiqueta: "PNG", detalle: "Imagen de la gráfica", icono: "image", onClick: exportarPNG },
          { etiqueta: "CSV", detalle: "Datos de la gráfica", icono: "file-down", onClick: exportarCSV },
        ] : []),
        ...exportarExtra,
      ];
      if (exportar.length) PD.menuExportar(acc, { opciones: exportar, que: { titulo: titulo || "Gráfica", alcance: subtitulo } });
      if (expandible) {
        const pantalla = PD.pantallaCompleta(card, { titulo: () => titulo, alCambiar: () => { if (chart) chart.resize(); } });
        acc.appendChild(pantalla.boton);
      }
    }

    // Sin datos: conserva el alto de la gráfica y no deja la leyenda suelta
    const vacio = card.querySelector("[data-vacio]");
    const pintarVacio = (etiquetas, series) => {
      const hay = (series || []).some((s) => (s.datos || []).some((v) => v != null)) && (esDona || (etiquetas || []).length > 0);
      lienzo.hidden = !hay;
      vacio.hidden = hay;
      card.querySelector("[data-legend]").hidden = !hay;
    };

    // Papel de cada serie: el que diga; en "pronostico" la última es predicción y las demás real
    const papelDe = (s, i, n) => s.papel || (tipo === "pronostico" && n > 1 ? (i === n - 1 ? "prediccion" : "real") : null);
    const colorDe = (s, i, n) => {
      const t = PD.papelToken(papelDe(s, i, n));
      // Las categorías cuentan solo entre las series sin papel
      return `var(--${t || PD.serieToken(i)})`;
    };
    const resolver = (css) => PD.token(css.replace(/^var\(--(.+)\)$/, "$1")) || css;

    const armarSeries = (series) => series.map((s, i) => {
      const n = series.length;
      const papel = papelDe(s, i, n);
      const css = colorDe(s, i, n);
      const color = resolver(css);
      const punteada = PD.papelToken(papel) === "data-forecast-line" || s.estilo === "punteada" || s.estilo === "guiones";
      const comoBarra = s.tipo ? s.tipo === "barras" : (tipo === "barras" || horizontal);
      if (esDona) {
        const cols = s.datos.map((_, k) => resolver(PD.colorParte({ etiqueta: (cfg.etiquetas || [])[k] }, k)));
        // hoverBackgroundColor explícito: Chart.js no sabe aclarar colores oklch (status-*-fill)
        return { label: s.nombre, data: s.datos, backgroundColor: cols, hoverBackgroundColor: cols, pdBase: cols, borderColor: PD.token("white"), borderWidth: 3, hoverOffset: 0, hoverBorderColor: PD.token("white") };
      }
      if (comoBarra) {
        return { type: "bar", label: s.nombre, data: s.datos, backgroundColor: color, hoverBackgroundColor: color, borderRadius: 2, borderSkipped: "start", maxBarThickness: 28, pdCss: css, pdForma: "cuadro" };
      }
      const relleno = s.relleno ?? tipo === "area";
      return {
        type: "line", label: s.nombre, data: s.datos, borderColor: color, backgroundColor: relleno ? PD.conAlfa(color, PD.papelToken(papel) === "data-compare-line" ? 0.2 : 0.08) : color,
        borderWidth: 2, borderDash: punteada ? [4, 3] : [], tension: 0.3, pointRadius: 0, pointHoverRadius: 4,
        pointBackgroundColor: color, pointBorderColor: PD.token("white"), spanGaps: true,
        fill: cfg.franja && i === cfg.franja.serie
          ? { target: cfg.franja.contra, above: PD.conAlfa(PD.token("data-compare-line"), ALFA_ARRIBA), below: PD.conAlfa(PD.token("data-forecast-line"), ALFA_ABAJO) }
          : relleno ? "origin" : false,
        pdCss: css, pdForma: punteada ? "punteada" : "linea",
      };
    });

    const leyenda = (series, etiquetas) => {
      const box = card.querySelector("[data-legend]");
      if (esDona) {
        box.innerHTML = etiquetas.map((e, k) => `<span class="pd-legend__item">${PD.muestraLeyenda("cuadro", PD.colorParte({ etiqueta: e }, k))}${esc(e)}</span>`).join("");
        return;
      }
      const css = (t) => `var(--${TONO_MARCA[t] || "ink"})`;
      const item = (muestra, texto, ayuda) => `<span class="pd-legend__item">${muestra}${esc(texto)}${ayuda ? `<button type="button" class="pd-pron__ayuda" data-ayuda="${esc(ayuda)}" aria-haspopup="dialog" aria-expanded="false" aria-label="Qué es ${esc(texto)}" title="Qué es ${esc(texto)}">${ico("info")}</button>` : ""}</span>`;
      // Qué tramos de la franja aparecen (para no poner en la leyenda uno que no hay)
      const f = cfg.franja;
      const a = f ? (series[f.serie]?.datos || []) : [], b = f ? (series[f.contra]?.datos || []) : [];
      const m = cfg.marcas || {};
      box.innerHTML = armarSeries(series).map((d) => item(PD.muestraLeyenda(d.pdForma, d.pdCss), d.label)).join("") +
        (corte ? item(PD.muestraLeyenda("punteada", "var(--ink-muted)"), corte.texto || "Corte") : "") +
        (f && a.some((v, k) => v > (b[k] ?? v)) ? item(`<span class="pd-legend__box pd-lineas__franja--arriba"></span>`, f.arriba, f.ayudaArriba) : "") +
        (f && a.some((v, k) => v < (b[k] ?? v)) ? item(`<span class="pd-legend__box pd-lineas__franja--abajo"></span>`, f.abajo, f.ayudaAbajo) : "") +
        // Las marcas se nombran aquí y no sobre cada una; la muestra repite la forma que dibuja el canvas
        (m.puntos || []).map((p) => item(PD.muestraLeyenda("punto", css(p.tono || "prediccion")), p.texto)).join("") +
        (m.lineas || []).map((l) => item(`<svg class="pd-legend__line" viewBox="0 0 18 10" aria-hidden="true"><line x1="9" y1="0" x2="9" y2="10" style="stroke:${css(l.tono || "inkMuted")}" stroke-width="1.5" stroke-dasharray="3 2"></line></svg>`, l.texto)).join("") +
        (m.zona ? item(`<span class="pd-legend__box" style="--c:color-mix(in srgb, ${css(m.zona.tono || "error")} ${Math.round(ALFA_ZONA * 100)}%, var(--white))"></span>`, m.zona.texto) : "");
      box.querySelectorAll("[data-ayuda]").forEach((btn) => PD.conPopover(btn, () => html(`<p class="pd-pron__ayuda-texto">${esc(btn.dataset.ayuda)}</p>`), { ancho: 280 }));
      PD.icons();
    };

    const fmt = (v) => PD.formato(v, formato);

    // Dona: al pasar el mouse por una parte, las demás bajan a 35 %
    const atenuar = (ch, activo) => {
      const d = ch.data.datasets[0];
      if (!d || !d.pdBase) return;
      d.backgroundColor = d.pdBase.map((c, k) => (activo == null || k === activo ? c : PD.conAlfa(c, 0.35)));
      d.hoverBackgroundColor = d.backgroundColor;
      ch.update("none");
    };

    const crear = (etiquetas, series) => {
      leyenda(series, etiquetas);
      pintarVacio(etiquetas, series);
      if (esDona && centro) {
        lienzo.insertAdjacentHTML("beforeend", `<div class="pd-chart__center"><b>${esc(centro.valor ?? fmt(series[0].datos.reduce((a, b) => a + b, 0)))}</b><span>${esc(centro.texto || "Total")}</span></div>`);
      }
      const base = {
        indexAxis: horizontal ? "y" : "x",
        interaction: esDona ? { mode: "nearest", intersect: true } : { mode: "index", intersect: false },
        layout: { padding: { top: corte ? 18 : 4, right: horizontal ? 64 : 4 } },
        plugins: {
          tooltip: {
            callbacks: {
              label: (c) => ` ${esDona ? c.label : c.dataset.label}: ${fmt(esDona ? c.parsed : horizontal ? c.parsed.x : c.parsed.y)}`,
              // Con franja: cuánto sobra o falta ese periodo
              ...(cfg.franja ? {
                footer: (items) => {
                  if (!items.length) return "";
                  const k = items[0].dataIndex, f = cfg.franja;
                  const d = ((cfg.series || [])[f.serie]?.datos[k] ?? 0) - ((cfg.series || [])[f.contra]?.datos[k] ?? 0);
                  return Math.round(d) === 0 ? "" : `${d > 0 ? f.arriba : f.abajo}: ${fmt(Math.abs(d))}`;
                },
              } : {}),
            },
          },
          pdMarcas: cfg.marcas || null,
          pdCorte: corte || null,
          pdValores: horizontal ? { formato } : null,
        },
      };
      if (esDona) {
        base.cutout = "74%"; // trazo de 18 px en 140 px
        base.onHover = (_e, els, ch) => {
          const i = els.length ? els[0].index : null;
          if (ch.$pdActivo !== i) { ch.$pdActivo = i; atenuar(ch, i); }
        };
      } else {
        base.scales = PD.ejesGrafica({ formato, horizontal, apilada, maxEje, ejeX, ejeY, desdeCero: tipo !== "linea" && tipo !== "pronostico" });
      }
      chart = new window.Chart(card.querySelector("canvas"), {
        type: esDona ? "doughnut" : tipo === "barras" || horizontal ? "bar" : "line",
        data: { labels: etiquetas, datasets: armarSeries(series) },
        options: mezclar(base, chartOptions),
      });
      if (esDona) card.querySelector("canvas").addEventListener("mouseleave", () => { chart.$pdActivo = null; atenuar(chart, null); });
    };

    crear(cfg.etiquetas || [], cfg.series || []);

    const ctrl = {
      el: card,
      get chart() { return chart; },
      actualizar({ etiquetas, series, marcas }) {
        if (etiquetas) { chart.data.labels = etiquetas; cfg.etiquetas = etiquetas; }
        if (series) { cfg.series = series; chart.data.datasets = armarSeries(series); }
        if (marcas !== undefined) { cfg.marcas = marcas; chart.options.plugins.pdMarcas = marcas || null; }
        leyenda(series || cfg.series, etiquetas || chart.data.labels);
        pintarVacio(chart.data.labels, cfg.series);
        chart.update();
      },
    };
    card.querySelectorAll(".pd-seg button").forEach((b) => b.addEventListener("click", () => {
      card.querySelectorAll(".pd-seg button").forEach((x) => x.classList.toggle("is-active", x === b));
      onOpcion && onOpcion(b.dataset.v, ctrl);
    }));
    return ctrl;
  };

  // Para que otros componentes reutilicen el tema y la línea de corte.
  PD.temaChart = temaChart;
  PD.pluginCorte = pluginCorte;
})();

/* ===== Disponibilidad de inventario (componentes/estado-inventario) ===== */
/* Disponibilidad de inventario (design system: Distribucion, forma "barra apilada"): PD.estadoInventario(destino, opciones).
   Los colores salen del Estado de cada parte (Adecuado ok, Subabasto error, Sobreabasto warning); el total se ve completo. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const pct1 = (v) => v.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  /** Barra apilada como la de Buyer/Producer ("Disponibilidad de inventario").
      Por defecto: adecuado / subabasto / sobreabasto; o grupos: [{ etiqueta, valor, estado? }]
      (estado: "ok" | "info" | "warning" | "error"; si falta sale de la etiqueta y si no es un estado, se usa
      la categoría series-N). color ya no aplica. subtitulo: contexto en caption bajo el título. Regresa el Panel. */
  PD.estadoInventario = (destino, { titulo = "Disponibilidad de inventario", subtitulo = "", adecuado = 0, subabasto = 0, sobreabasto = 0, grupos, etiquetaTotal = "Total de productos" } = {}) => {
    const g = grupos || [
      { etiqueta: "Adecuado", valor: adecuado, estado: "ok" },
      { etiqueta: "Subabasto", valor: subabasto, estado: "error" },
      { etiqueta: "Sobreabasto", valor: sobreabasto, estado: "warning" },
    ];
    const total = g.reduce((a, x) => a + (+x.valor || 0), 0);
    const pct = (v) => (total ? ((+v || 0) / total) * 100 : 0);
    const partes = g.map((x, i) => {
      const k = PD.tipoParte ? PD.tipoParte(x) : x.estado;
      return { ...x, k, f: PD.colorParte ? PD.colorParte(x, i) : `var(--status-${k}-fill)`, c: k ? `var(--status-${k})` : "var(--ink)" };
    });
    const card = html(`
      <div class="pd-card">
        <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3>${subtitulo ? `<p class="pd-card__conteos">${esc(subtitulo)}</p>` : ""}</div>
        <div class="pd-card__body">
          <div class="pd-stock__total"><b>${esc(PD.formato(total))}</b><span>${esc(etiquetaTotal)}</span></div>
          <div class="pd-stock__bar" role="img" aria-label="${esc(partes.map((x) => `${x.etiqueta} ${Math.round(pct(x.valor))} %`).join(", "))}">${partes.filter((x) => pct(x.valor) > 0).map((x) =>
            `<div class="pd-stock__seg" style="width:${pct(x.valor)}%;--f:${x.f}" title="${esc(`${x.etiqueta}: ${PD.formato(+x.valor || 0)} (${pct1(pct(x.valor))} %)`)}">${pct(x.valor) >= 8 ? `${Math.round(pct(x.valor))}%` : ""}</div>`).join("")}</div>
          <ul class="pd-stock__list">${partes.map((x) => `<li class="pd-stock__row">
            <span class="pd-stock__nom" style="--c:${x.c};--f:${x.f}">${x.k ? ico(PD.iconoEstado[x.k]) : `<i class="pd-stock__punto"></i>`}${esc(x.etiqueta)}</span>
            <b>${PD.formato(+x.valor || 0)} · ${pct1(pct(x.valor))} %</b></li>`).join("")}</ul>
        </div>
      </div>`);
    return montar(destino, card);
  };
})();

/* ===== Gráfica de pronóstico (componentes/grafica-pronostico) ===== */
/* Gráfica de pronóstico (design system: GraficaPronostico): venta real en data-actual-line, demanda histórica
   (venta real + venta negada, una estimación) en data-forecast-line continua, la franja de venta negada entre las
   dos en data-forecast-line al 28 %, predicción en data-forecast-line punteada (4 · 3) unida a la demanda histórica
   (o a la venta real), año anterior en data-compare-line con puntos (1 · 3) que se prende y apaga con un Chip,
   intervalo en data-forecast-bg y corte punteado ink-muted. ⓘ de ayuda junto al título y a cada serie de la
   leyenda. Encabezado: Chip "Año anterior", Segmentado de agrupación y botón de pantalla completa, en ese orden.
   Zoom con chartjs-plugin-zoom si la página lo cargó: la indicación va fija en el pie y "Restablecer zoom" aparece
   solo con acercamiento. Velo de recarga y estado vacío de Grafica.
   También deja los ayudantes de zoom (los reutiliza componentes/dispersion) y el de pantalla completa. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /* ---------- Ayudantes compartidos de zoom ---------- */

  /** Registra chartjs-plugin-zoom en Chart.js si la página lo cargó
      (window.ChartZoom). Regresa true si el zoom está disponible. */
  PD.activarZoom = () => {
    const C = window.Chart;
    const Z = window.ChartZoom;
    if (!C || !Z) return false;
    try { if (!C.registry.plugins.get("zoom")) C.register(Z); } catch (e) { try { C.register(Z); } catch (_) { return false; } }
    return true;
  };

  /** Indicación fija de zoom en caption ("Ctrl + rueda para acercar · arrastra para moverte"), dentro de `contenedor`.
      Ya no flota ni aparece sola: auto ya no aplica. Regresa { el, mostrar(bool) }. */
  PD.pistaZoom = (contenedor, { texto = "+ rueda para acercar · arrastra para moverte" } = {}) => {
    const el = html(`<span class="pd-zoom-pista"><kbd>Ctrl</kbd> ${esc(texto)}</span>`);
    contenedor.appendChild(el);
    return { el, mostrar(si) { el.hidden = !si; } };
  };

  /** Botón "Restablecer zoom" (Boton secundario chico), oculto hasta que hay acercamiento. */
  PD.botonZoom = () => html(`<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-zoom-reset hidden>Restablecer zoom</button>`);

  /** Opciones de chartjs-plugin-zoom (Ctrl + rueda, pellizco y arrastre) que muestran el botón al acercar. */
  PD.opcionesZoom = (modo, boton) => {
    const ver = ({ chart }) => { if (boton) boton.hidden = !(chart.isZoomedOrPanned && chart.isZoomedOrPanned()); };
    return {
      zoom: { wheel: { enabled: true, modifierKey: "ctrl" }, pinch: { enabled: true }, mode: modo, onZoomComplete: ver },
      pan: { enabled: true, mode: modo, onPanComplete: ver },
    };
  };

  /* ---------- Ayudante de pantalla completa (Grafica: «Común a todas») ---------- */

  /** Pantalla completa de una tarjeta: Boton secundario chico de solo ícono (maximize-2 / minimize-2). Abierta, la
      tarjeta va directo en <body>, fija a 16 px de los bordes sobre el velo navy al 45 % de Modal, con role="dialog"
      y aria-modal; un hueco de su mismo alto guarda su lugar y la página de atrás no se desplaza. Se cierra con el
      mismo botón o con Esc (si hay un popover abierto, Esc cierra primero ese). Sin animación.
      opciones: titulo (texto o función que lo regresa, para aria-label), alCambiar(abierta).
      Regresa { boton, abierta(), abrir(), cerrar(), alternar() }. */
  PD.pantallaCompleta = (tarjeta, { titulo = "", alCambiar } = {}) => {
    const boton = html(`<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm pd-btn--icon"></button>`);
    let abierta = false;
    let hueco = null;
    let velo = null;
    let overflow = "";
    const pintar = () => {
      const t = abierta ? "Salir de pantalla completa (Esc)" : "Ver a pantalla completa";
      boton.setAttribute("aria-label", t);
      boton.title = t;
      boton.innerHTML = ico(abierta ? "minimize-2" : "maximize-2");
      PD.icons();
    };
    const tecla = (e) => {
      if (e.key !== "Escape" || document.querySelector(".pd-popover")) return;
      cerrar();
    };
    const abrir = () => {
      if (abierta) return;
      abierta = true;
      hueco = document.createElement("div");
      hueco.setAttribute("aria-hidden", "true");
      hueco.style.height = `${tarjeta.offsetHeight}px`;
      tarjeta.before(hueco);
      velo = html(`<div class="pd-completa-velo" aria-hidden="true"></div>`);
      document.body.append(velo, tarjeta);
      tarjeta.classList.add("pd-chart--completa");
      tarjeta.setAttribute("role", "dialog");
      tarjeta.setAttribute("aria-modal", "true");
      tarjeta.setAttribute("aria-label", (typeof titulo === "function" ? titulo() : titulo) || "Gráfica");
      overflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", tecla);
      pintar();
      boton.focus({ preventScroll: true });
      if (alCambiar) alCambiar(true);
    };
    const cerrar = () => {
      if (!abierta) return;
      abierta = false;
      hueco.replaceWith(tarjeta);
      velo.remove();
      hueco = velo = null;
      tarjeta.classList.remove("pd-chart--completa");
      ["role", "aria-modal", "aria-label"].forEach((a) => tarjeta.removeAttribute(a));
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", tecla);
      pintar();
      boton.focus({ preventScroll: true });
      if (alCambiar) alCambiar(false);
    };
    const alternar = () => (abierta ? cerrar() : abrir());
    boton.addEventListener("click", alternar);
    pintar();
    return { boton, abierta: () => abierta, abrir, cerrar, alternar };
  };

  /* ---------- Gráfica de pronóstico ---------- */

  const num = (v) => (v === null || v === undefined || v === "" || Number.isNaN(+v) ? null : +v);

  /** Coloca `arr` sobre n etiquetas: si mide n va tal cual; si es más corto
      se alinea al inicio (alFinal=false) o al final (alFinal=true). */
  const alinear = (arr, n, alFinal) => {
    const out = new Array(n).fill(null);
    if (!arr || !arr.length) return out;
    const off = arr.length >= n ? 0 : alFinal ? n - arr.length : 0;
    for (let i = 0; i < Math.min(arr.length, n); i++) out[i + off] = num(arr[i]);
    return out;
  };
  const ultimoIdx = (a) => { for (let i = a.length - 1; i >= 0; i--) if (a[i] != null) return i; return -1; };
  const primerIdx = (a) => a.findIndex((v) => v != null);

  /** Color opaco: `color` al `pct` sobre blanco (como color-mix(in srgb, color pct, white)), para la muestra
      del tooltip, que va sobre navy. */
  const sobreBlanco = (color, pct) => {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillStyle = color;
    const m = String(ctx.fillStyle).match(/^#([0-9a-f]{6})$/i);
    if (!m) return color;
    const n = parseInt(m[1], 16);
    const c = (k) => Math.round(255 + (((n >> k) & 255) - 255) * pct);
    return `rgb(${c(16)},${c(8)},${c(0)})`;
  };

  // Muestra de la leyenda del año anterior: puntos (1 · 3) de 2 px, distintos del 4 · 3 de la predicción
  const muestraAnterior = `<svg class="pd-legend__line" viewBox="0 0 18 10" aria-hidden="true"><line x1="1" y1="5" x2="17" y2="5" style="stroke:var(--data-compare-line)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 3"></line></svg>`;

  /** Gráfica principal de pronóstico.
      datos: {
        titulo, subtitulo ("Todos los productos · Todas las sucursales · piezas"),
        ayudaTitulo: "…"     opcional, una frase en el ⓘ junto al título (qué muestra la gráfica),
        etiquetas: ["Ene 2026", …]  (categorías, strings),
        historico: [n…]      se alinea al inicio,
        demanda: [n…]        opcional, demanda histórica = venta real + venta negada (se alinea al inicio);
                             `corregida` se acepta con el mismo sentido. Con ella aparece sola la franja de venta
                             negada (donde la demanda queda arriba de la venta real) y su línea en el tooltip,
        prediccion: [n…]     se alinea al final (o mide lo mismo que etiquetas, con null),
        anterior: [n…]       opcional, el mismo periodo un año antes ya recorrido a las fechas de este año: el valor
                             i va con etiquetas[i]; si es más corto se alinea al inicio, como historico (para cubrir
                             también el tramo de la predicción, que mida lo mismo que etiquetas, con null donde falte),
        verAnterior: false   el Chip "Año anterior" arranca prendido (true) o apagado,
        bandaInferior/bandaSuperior: [n…]  opcional, intervalo de confianza (se alinean al final),
        formatoTickComparacion: (etiqueta, i) => "ene 2025" | null   opcional, segundo renglón de fechas bajo el eje X
                 EN EL COLOR DE LA COMPARACIÓN (data-compare): para cada marca, el texto que le toca o null donde no va
                 ninguno. Sirve cuando el año anterior está dibujado sobre fechas que no son las suyas y hay que decir de
                 qué fecha sale cada punto. Solo aparece con el año anterior a la vista; el título del eje X baja al
                 renglón de abajo. Va como un segundo eje X (sin rejilla ni línea) para que cada renglón lleve su color,
        unidad: "piezas", ejeX: "Fecha", ejeY: "Piezas", desdeCero: false,
        nombres: { historico, demanda, negada, prediccion, anterior, banda, corte } (textos de la leyenda y el tooltip;
                 con demanda histórica, por omisión "Venta real", "Demanda histórica", "Venta negada" y
                 "Demanda esperada"; "Año anterior", "Intervalo de confianza" y "Corte"),
        ayudas: { historico, demanda, negada, prediccion, anterior, banda, corte }  opcional, una frase en el ⓘ junto a
                 cada nombre de la leyenda (`corregida` se acepta por demanda),
        granularidad: { opciones: [{ valor, texto }], activa, onCambio(valor, ctrl) } → Segmentado,
        pantallaCompleta: true  botón de pantalla completa al final de las acciones (Esc cierra),
        pie: "html" | false  (por defecto "Agrupado por <strong>mes</strong>" si hay granularidad),
        alto: 500, chartOptions: {…}
      }
      Regresa { el, chart, actualizar(datos), cargando(bool), resetZoom(), verAnterior(bool), pantalla }. */
  PD.graficaPronostico = (destino, opciones = {}) => {
    let cfg = { unidad: "piezas", ejeX: "Fecha", ejeY: "Piezas", alto: 500, desdeCero: false, pantallaCompleta: true, ...opciones };
    const demandaDe = () => (cfg.corregida && !(cfg.demanda && cfg.demanda.length) ? cfg.corregida : cfg.demanda);
    // Con demanda histórica, la venta real y la predicción cambian de nombre (se recalcula en cada actualizar).
    const calcNombres = () => {
      const dem = demandaDe();
      const con = !!(dem && dem.length);
      return {
        historico: con ? "Venta real" : "Histórico",
        demanda: "Demanda histórica",
        negada: "Venta negada",
        prediccion: con ? "Demanda esperada" : "Predicción",
        anterior: "Año anterior",
        banda: "Intervalo de confianza",
        corte: "Corte",
        ...(cfg.nombres || {}),
      };
    };
    let nombres = calcNombres();
    const gran = cfg.granularidad;
    let activa = gran ? (gran.activa ?? gran.opciones[0].valor) : null;
    let verAnt = !!cfg.verAnterior;
    const zoom = PD.activarZoom();

    const card = html(`
      <div class="pd-card pd-chart pd-pron" style="--alto:${+cfg.alto || 500}px">
        <div class="pd-card__head pd-card__head--split">
          <div><h3 class="pd-card__title"><span data-titulo></span></h3><p class="pd-chart__sub" data-subtitulo></p></div>
          <div class="pd-chart__acciones" data-acciones>${gran ? `<div class="pd-seg" role="group" aria-label="Agrupar por">${gran.opciones.map((o) => `<button type="button" data-v="${esc(o.valor)}" aria-pressed="false">${esc(o.texto)}</button>`).join("")}</div>` : ""}</div>
        </div>
        <div class="pd-chart__body">
          <div class="pd-pron__overlay" role="status"><span class="pd-pron__spinner"></span>Actualizando…</div>
          <div class="pd-legend" data-legend></div>
          <div class="pd-pron__canvas"><canvas role="img"></canvas></div>
          <div class="pd-pron__vacio">${PD.graficaVaciaHtml({ icono: "trending-up" })}</div>
        </div>
        <div class="pd-chart__foot"><span data-pie></span><div class="pd-pron__zoom" data-zoom></div></div>
      </div>`);
    montar(destino, card);
    const canvas = card.querySelector("canvas");
    const acciones = card.querySelector("[data-acciones]");
    const btnReset = PD.botonZoom();
    if (zoom) {
      PD.pistaZoom(card.querySelector("[data-zoom]"));
      card.querySelector("[data-zoom]").appendChild(btnReset);
    }
    let chart = null;

    // ⓘ (Ayuda): botón que abre la frase en un Popover
    const botonAyuda = (etiqueta) =>
      `<button type="button" class="pd-pron__ayuda" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(etiqueta)}" title="${esc(etiqueta)}">${ico("info")}</button>`;
    const conAyuda = (boton, texto) => PD.conPopover(boton, () => html(`<p class="pd-pron__ayuda-texto">${esc(texto())}</p>`), { ancho: 280 });

    const h3 = card.querySelector(".pd-card__title");
    const ayudaTit = html(botonAyuda("Qué muestra la gráfica"));
    h3.appendChild(ayudaTit);
    conAyuda(ayudaTit, () => cfg.ayudaTitulo || "");

    // Chip "Año anterior" (a la izquierda del Segmentado); se crea cuando hay año anterior
    let chip = null;
    const pintarChip = (hay) => {
      if (hay && !chip) {
        chip = PD.chipToggle(document.createElement("div"), {
          texto: nombres.anterior, icono: "history", activo: verAnt, variante: "navy",
          onCambio: (on) => { verAnt = on; render({ conservarZoom: true }); },
        });
        acciones.prepend(chip.el);
      }
      if (chip) {
        chip.el.hidden = !hay;
        chip.el.querySelector(".pd-chip-toggle__texto").textContent = nombres.anterior;
        chip.el.dataset.texto = nombres.anterior;
        if (chip.activo() !== verAnt) chip.fijar(verAnt);
      }
    };

    // Pantalla completa, al final de las acciones
    const pantalla = cfg.pantallaCompleta !== false
      ? PD.pantallaCompleta(card, { titulo: () => cfg.titulo, alCambiar: () => { if (chart) chart.resize(); } })
      : null;
    if (pantalla) acciones.appendChild(pantalla.boton);

    const fmt = (v) => `${PD.formato(Math.round(v))}${cfg.unidad ? ` ${cfg.unidad}` : ""}`;

    const pintarTextos = () => {
      card.querySelector("[data-titulo]").textContent = cfg.titulo || "";
      card.querySelector("[data-subtitulo]").textContent = cfg.subtitulo || "";
      canvas.setAttribute("aria-label", cfg.titulo || "Gráfica de pronóstico");
      ayudaTit.hidden = !cfg.ayudaTitulo;
      const et = `Qué muestra ${cfg.titulo || "la gráfica"}`;
      ayudaTit.setAttribute("aria-label", et);
      ayudaTit.title = et;
      const pie = card.querySelector("[data-pie]");
      if (cfg.pie === false) pie.innerHTML = "";
      else if (cfg.pie) pie.innerHTML = cfg.pie;   // HTML confiable de quien llama
      else if (gran) {
        const o = gran.opciones.find((x) => String(x.valor) === String(activa));
        pie.innerHTML = `Agrupado por <strong>${esc((o ? o.texto : activa).toLowerCase())}</strong>`;
      } else pie.innerHTML = "";
      card.querySelectorAll(".pd-seg button").forEach((b) => {
        const on = b.dataset.v === String(activa);
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on);
      });
    };

    /** Arma datasets, leyenda y rango Y a partir de cfg. */
    const armar = () => {
      nombres = calcNombres();
      const C = {
        hist: PD.token("data-actual-line"),
        pred: PD.token("data-forecast-line"), banda: PD.token("data-forecast-bg"),
        comp: PD.token("data-compare-line"),
      };
      C.franja = PD.conAlfa(C.pred, 0.28);
      const etq = (cfg.etiquetas || []).map(String);
      const n = etq.length;
      const hist = alinear(cfg.historico, n, false);
      const dem = demandaDe();
      const corr = dem && dem.length ? alinear(dem, n, false) : null;
      const pred = alinear(cfg.prediccion, n, true);
      const ant = cfg.anterior && cfg.anterior.length ? alinear(cfg.anterior, n, false) : null;
      const hayAnt = !!(ant && ant.some((v) => v != null));
      const conAnt = hayAnt && verAnt;
      const inf = cfg.bandaInferior && cfg.bandaInferior.length ? alinear(cfg.bandaInferior, n, true) : null;
      const sup = cfg.bandaSuperior && cfg.bandaSuperior.length ? alinear(cfg.bandaSuperior, n, true) : null;
      const hayDatos = n > 0 && [hist, pred].some((a) => a.some((v) => v != null));
      const corte = ultimoIdx(hist);
      const p0 = primerIdx(pred);
      pintarChip(hayAnt);

      // Conector punteado: de la última demanda histórica (o venta real) a la 1.ª predicción.
      const conector = new Array(n).fill(null);
      if (corte >= 0 && p0 > corte) {
        const desde = corr && corr[corte] != null ? corr[corte] : hist[corte];
        conector[corte] = desde;
        conector[p0] = pred[p0];
      }

      const linea = { fill: false, spanGaps: true, borderWidth: 2, pointRadius: 0, pointHoverRadius: 4, pointBorderColor: PD.token("white"), tension: 0.3 };
      const ds = [];
      if (inf && sup) {
        const banda = { ...linea, borderColor: "transparent", borderWidth: 0, backgroundColor: C.banda, pointHoverRadius: 0, pointHitRadius: 0, order: 5, pdOculto: true };
        ds.push({ ...banda, label: "Límite inferior", data: inf, fill: "+1" });
        ds.push({ ...banda, label: "Límite superior", data: sup });
      }
      const iHist = ds.length;
      ds.push({ ...linea, label: nombres.historico, data: hist, borderColor: C.hist, backgroundColor: C.hist, pointBackgroundColor: C.hist, order: 1 });
      if (corr) {
        // Solo para el tooltip: la venta negada va bajo la venta real (no se dibuja)
        const tip = sobreBlanco(C.pred, 0.28);
        ds.push({
          ...linea, label: nombres.negada, data: hist.map((v, i) => (v != null && corr[i] != null ? v : null)),
          showLine: false, pointHoverRadius: 0, pointHitRadius: 0, borderColor: tip, backgroundColor: tip, order: 6, pdNegada: true,
        });
        // Franja de venta negada: rellena hasta la venta real, solo donde la demanda queda arriba
        ds.push({
          ...linea, label: nombres.demanda, data: corr, borderColor: C.pred, backgroundColor: C.franja, pointBackgroundColor: C.pred,
          fill: { target: iHist, above: C.franja, below: "transparent" }, order: 2,
        });
      }
      ds.push({ ...linea, label: "Conector", data: conector, borderColor: C.pred, borderDash: [4, 3], pointHoverRadius: 0, pointHitRadius: 0, tension: 0, order: 3, pdOculto: true });
      ds.push({ ...linea, label: nombres.prediccion, data: pred, borderColor: C.pred, backgroundColor: C.pred, pointBackgroundColor: C.pred, borderDash: [4, 3], order: 0 });
      if (conAnt) ds.push({ ...linea, label: nombres.anterior, data: ant, borderColor: C.comp, backgroundColor: C.comp, pointBackgroundColor: C.comp, borderDash: [1, 3], borderCapStyle: "round", order: 4 });

      // Rango Y: desde 0, o ±20 % alrededor de los datos (como STPSection). Cuenta el año anterior aunque esté
      // apagado, para que el eje no cambie al prenderlo.
      const vals = [hist, corr, pred, ant, inf, sup].filter(Boolean).flat().filter((v) => v != null);
      const minY = vals.length ? Math.min(...vals) : 0;
      const maxY = vals.length ? Math.max(...vals) : 0;
      const margen = (maxY - minY) * 0.2 || Math.abs(maxY) * 0.2 || 1;
      const ejeY = cfg.desdeCero
        ? { min: 0, suggestedMax: maxY + margen }
        : { suggestedMin: Math.max(0, minY - margen), suggestedMax: maxY + margen };

      // Leyenda: Venta real, Demanda histórica, Venta negada, Demanda esperada, Año anterior, Intervalo, Corte
      const hayCorte = corte >= 0 && p0 > corte;
      const ay = cfg.ayudas || {};
      const textos = [];
      const item = (muestra, txt, ayuda, etiqueta) => {
        let b = "";
        if (ayuda) { textos.push(ayuda); b = botonAyuda(etiqueta || `Qué es ${txt}`).replace("<button ", `<button data-ayuda="${textos.length - 1}" `); }
        return `<span class="pd-legend__item">${muestra}${esc(txt)}${b}</span>`;
      };
      const leyenda = card.querySelector("[data-legend]");
      leyenda.innerHTML =
        item(PD.muestraLeyenda("linea", "var(--data-actual-line)"), nombres.historico, ay.historico) +
        (corr ? item(PD.muestraLeyenda("linea", "var(--data-forecast-line)"), nombres.demanda, ay.demanda ?? ay.corregida) : "") +
        (corr ? item(`<span class="pd-legend__box pd-pron__franja" aria-hidden="true"></span>`, nombres.negada, ay.negada) : "") +
        item(PD.muestraLeyenda("punteada", "var(--data-forecast-line)"), nombres.prediccion, ay.prediccion) +
        (conAnt ? item(muestraAnterior, nombres.anterior, ay.anterior) : "") +
        (inf && sup ? item(`<span class="pd-legend__box pd-legend__box--banda"></span>`, nombres.banda, ay.banda) : "") +
        (hayCorte ? item(PD.muestraLeyenda("punteada", "var(--ink-muted)"), nombres.corte, ay.corte, "Qué es el corte") : "");
      leyenda.querySelectorAll("[data-ayuda]").forEach((b) => conAyuda(b, () => textos[+b.dataset.ayuda]));
      PD.icons();

      return { etq, ds, ejeY, corte: hayCorte ? corte : -1, hayDatos, inf, sup, hist, corr, conAnt };
    };

    const opcionesChart = ({ ejeY, corte, inf, sup, hist, corr, conAnt }) => {
      const ejes = PD.ejesGrafica({ ejeX: cfg.ejeX, ejeY: cfg.ejeY, desdeCero: !!cfg.desdeCero });
      Object.assign(ejes.y, ejeY);
      // Segundo renglón de fechas en el color de la comparación: un segundo eje X de categorías (mismas etiquetas,
      // sin rejilla ni línea). Solo con la curva del año anterior a la vista: sin curva no pertenece a nada.
      if (typeof cfg.formatoTickComparacion === "function" && conAnt) {
        const fuente = ejes.x.ticks && ejes.x.ticks.font;
        ejes.x.title = { display: false }; // el título baja al eje de abajo
        ejes.x2 = {
          type: "category", position: "bottom", grid: { display: false, drawOnChartArea: false }, border: { display: false },
          title: cfg.ejeX ? { display: true, text: cfg.ejeX, color: PD.token("ink-muted"), font: { size: 12, weight: "400" } } : { display: false },
          ticks: {
            ...ejes.x.ticks, maxRotation: 0, color: PD.token("data-compare"), font: { ...(fuente || {}), size: 12 },
            callback(v, i) { return cfg.formatoTickComparacion(this.getLabelForValue(v), i) ?? ""; },
          },
        };
      }
      const base = {
        interaction: { mode: "nearest", axis: "x", intersect: false },
        layout: { padding: { top: corte >= 0 ? 18 : 4 } },
        plugins: {
          pdCorte: corte >= 0 ? { indice: corte, texto: nombres.corte } : null,
          tooltip: PD.tooltipNavy({
            mode: "nearest", axis: "x", intersect: false,
            filter: (it) => !it.dataset.pdOculto && it.parsed.y != null,
            // En el orden de las series (la venta negada bajo la venta real), no por cercanía al puntero
            itemSort: (a, b) => a.datasetIndex - b.datasetIndex,
            callbacks: {
              title: (items) => (items.length ? items[0].label : ""),
              label: (c) => {
                // Venta negada del periodo: demanda histórica − venta real (nunca negativa)
                if (c.dataset.pdNegada) return ` ${nombres.negada}: ${fmt(Math.max(0, corr[c.dataIndex] - hist[c.dataIndex]))}`;
                return ` ${c.dataset.label}: ${fmt(c.parsed.y)}`;
              },
              // Intervalo de la predicción: "3,080 – 3,520"
              afterBody: (items) => {
                const i = items.length ? items[0].dataIndex : -1;
                return inf && sup && inf[i] != null && sup[i] != null ? `${nombres.banda}: ${PD.formato(Math.round(inf[i]))} – ${PD.formato(Math.round(sup[i]))}` : "";
              },
            },
          }),
        },
        scales: ejes,
      };
      if (zoom) base.plugins.zoom = PD.opcionesZoom("x", btnReset);
      return cfg.chartOptions ? PD.mezclar(base, cfg.chartOptions) : base;
    };

    /** conservarZoom: al prender o apagar el año anterior no se pierde el acercamiento. */
    const render = ({ conservarZoom = false } = {}) => {
      pintarTextos();
      const armado = armar();
      card.classList.toggle("is-vacio", !armado.hayDatos);
      if (!window.Chart) { card.classList.add("is-vacio"); return; }
      if (PD.temaChart) PD.temaChart();
      if (!chart) {
        if (!armado.hayDatos) return;
        chart = new window.Chart(canvas, { type: "line", data: { labels: armado.etq, datasets: armado.ds }, options: opcionesChart(armado) });
      } else {
        const x0 = chart.options.scales && chart.options.scales.x;
        const opts = opcionesChart(armado);
        chart.data.labels = armado.etq;
        chart.data.datasets = armado.ds;
        if (conservarZoom && x0 && (x0.min != null || x0.max != null)) {
          Object.assign(opts.scales.x, { min: x0.min, max: x0.max });
          if (opts.scales.x2) Object.assign(opts.scales.x2, { min: x0.min, max: x0.max });
        }
        chart.options = opts;
        if (!conservarZoom) {
          if (zoom && chart.resetZoom) chart.resetZoom("none");
          btnReset.hidden = true;
        }
        chart.update("none");
      }
    };

    const ctrl = {
      el: card,
      get chart() { return chart; },
      pantalla,
      /** Reemplaza datos (cualquier llave de las opciones: etiquetas, historico, prediccion, anterior, titulo…). */
      actualizar(nuevos = {}) {
        cfg = { ...cfg, ...nuevos };
        if (nuevos.granularidad && nuevos.granularidad.activa != null) activa = nuevos.granularidad.activa;
        if (nuevos.verAnterior != null) verAnt = !!nuevos.verAnterior;
        render();
        return ctrl;
      },
      /** Prende o apaga el año anterior (como el Chip). */
      verAnterior(si = true) { verAnt = !!si; render({ conservarZoom: true }); return ctrl; },
      /** Muestra u oculta el velo "Actualizando…" sobre la gráfica (sin borrarla). */
      cargando(si = true) { card.classList.toggle("is-cargando", !!si); card.setAttribute("aria-busy", !!si); return ctrl; },
      resetZoom() { if (chart && chart.resetZoom) chart.resetZoom(); btnReset.hidden = true; return ctrl; },
    };

    btnReset.addEventListener("click", () => ctrl.resetZoom());
    card.querySelectorAll(".pd-seg button").forEach((b) => b.addEventListener("click", () => {
      const v = gran.opciones.find((o) => String(o.valor) === b.dataset.v);
      activa = v ? v.valor : b.dataset.v;
      pintarTextos();
      if (gran.onCambio) gran.onCambio(activa, ctrl);
      else render();
    }));

    render();
    return ctrl;
  };
})();

/* ===== Dona interactiva (componentes/dona-interactiva) ===== */
/* Dona interactiva (design system: Distribucion, formas "dona" y "dona con leyenda"): PD.dona y PD.distribucion.
   Dona SVG de 140 px; al pasar el mouse por una parte las demás se atenúan y un tooltip navy dice nombre, cantidad
   y porcentaje; al pasar por una fila de la lista se resalta su parte. Los colores salen del Estado de cada parte
   o del orden de categorías; nada se anima al entrar ni cuenta desde 0. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const VB = 140, C = VB / 2, R = 52, TRAZO = 18, HUECO = 3, CIRC = 2 * Math.PI * R;
  const NS = "http://www.w3.org/2000/svg";
  const pct1 = (v) => v.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  /** Arma la dona sin montarla. Regresa { el, resaltar(i | null) }. */
  const crearDona = ({ segmentos = [], etiquetaTotal = "productos", total, tamano = 140, formato = "num" } = {}) => {
    const suma = segmentos.reduce((a, s) => a + (+s.valor || 0), 0);
    const tot = total ?? suma;
    const el = html(`
      <div class="pd-dona" style="--tam:${+tamano || 140}px">
        <svg viewBox="0 0 ${VB} ${VB}" role="img" aria-label="${esc(`${PD.formato(tot, formato)} ${etiquetaTotal}`)}">
          <g transform="rotate(-90 ${C} ${C})"><circle cx="${C}" cy="${C}" r="${R}" fill="none" style="stroke:var(--white)" stroke-width="${TRAZO}"></circle></g>
        </svg>
        <div class="pd-dona__centro"><span class="pd-dona__total">${esc(PD.formato(tot, formato))}</span><span class="pd-dona__rotulo">${esc(etiquetaTotal)}</span></div>
        <div class="pd-dona__tip" hidden></div>
      </div>`);
    const g = el.querySelector("g");
    const tip = el.querySelector(".pd-dona__tip");
    const nodos = [];
    const textoDe = (s) => `${s.etiqueta}: ${PD.formato(+s.valor || 0, formato)} (${pct1(suma ? ((+s.valor || 0) / suma) * 100 : 0)} %)`;
    let acum = 0;
    segmentos.forEach((s, i) => {
      const parte = suma ? (+s.valor || 0) / suma : 0;
      const inicio = acum * CIRC;
      acum += parte;
      if (parte <= 0.002) { nodos.push(null); return; } // omite partes < 0.2 %
      // 3 px blancos entre partes (la pista es blanca)
      const arco = Math.max(parte * CIRC - (segmentos.length > 1 ? HUECO : 0), 0.5);
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("class", "pd-dona__seg");
      c.setAttribute("cx", C); c.setAttribute("cy", C); c.setAttribute("r", R);
      c.setAttribute("fill", "none");
      c.setAttribute("stroke-width", TRAZO);
      c.style.stroke = PD.colorParte(s, i);
      c.setAttribute("stroke-dasharray", `${arco.toFixed(2)} ${(CIRC - arco).toFixed(2)}`);
      c.setAttribute("stroke-dashoffset", (-inicio).toFixed(2));
      c.addEventListener("mousemove", (e) => resaltar(i, e));
      c.addEventListener("mouseleave", () => resaltar(null));
      g.appendChild(c);
      nodos.push(c);
    });

    const alResaltar = [];
    /** Resalta la parte i (null quita el resalte). Con el evento del mouse, muestra el tooltip junto al puntero. */
    const resaltar = (i, e) => {
      const activo = i != null && nodos[i];
      el.classList.toggle("is-hover", !!activo);
      nodos.forEach((n, k) => n && n.classList.toggle("is-hover", !!activo && k === i));
      if (activo && e) {
        const r = el.getBoundingClientRect();
        tip.textContent = textoDe(segmentos[i]);
        tip.style.left = `${e.clientX - r.left}px`;
        tip.style.top = `${e.clientY - r.top}px`;
        tip.hidden = false;
      } else tip.hidden = true;
      alResaltar.forEach((fn) => fn(activo ? i : null));
    };
    return { el, resaltar, alResaltar };
  };

  /** Dona SVG interactiva.
      segmentos: [{ etiqueta, valor, estado? }] (estado: "ok" | "info" | "warning" | "error"; si falta sale de la
      etiqueta y si no es un estado se usa la categoría series-N; color ya no aplica).
      etiquetaTotal: "productos"; total (por defecto la suma); tamano: 140 (px); formato: "num".
      Regresa { el, resaltar(indice | null) }. */
  PD.dona = (destino, opciones = {}) => {
    const d = crearDona(opciones);
    montar(destino, d.el);
    return { el: d.el, resaltar: d.resaltar };
  };

  /** Panel "Distribución por clasificación": dona + lista con ícono, conteo, % y barra de 6 px.
      Pasar el mouse por una fila resalta su parte.
      segmentos: [{ etiqueta, valor, estado?, icono }]; subtitulo: contexto en caption bajo el título.
      pie: [{ etiqueta, valor, formato }] | "html" | false (por defecto "Clasificados: N"; color ya no aplica).
      Regresa { el, dona }. */
  PD.distribucion = (destino, { titulo = "Distribución por clasificación", subtitulo = "", segmentos = [], etiquetaTotal = "productos", total, tamano = 140, pie } = {}) => {
    const suma = segmentos.reduce((a, s) => a + (+s.valor || 0), 0);
    const pct = (v) => (suma ? ((+v || 0) / suma) * 100 : 0);
    const pieItems = pie === undefined ? [{ etiqueta: "Clasificados", valor: suma }] : pie;
    const pieHtml = !pieItems ? "" : typeof pieItems === "string" ? pieItems
      : pieItems.map((p) => `<span>${esc(p.etiqueta)}: <strong>${esc(PD.formato(p.valor, p.formato || "num"))}</strong></span>`).join("");
    const card = html(`
      <div class="pd-card pd-distrib">
        <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3>${subtitulo ? `<p class="pd-card__conteos">${esc(subtitulo)}</p>` : ""}</div>
        <div class="pd-distrib__cuerpo">
          <div data-dona></div>
          <ul class="pd-distrib__leyenda">
            ${segmentos.map((s, i) => {
              const k = PD.tipoParte(s);
              const vars = k ? `--c:var(--status-${k});--bg:var(--status-${k}-bg)` : "--c:var(--ink);--bg:var(--surface)";
              return `
              <li class="pd-distrib__fila" data-i="${i}" style="${vars};--f:${PD.colorParte(s, i)}">
                <span class="pd-distrib__icono">${ico(s.icono || (k ? PD.iconoEstado[k] : "circle"))}</span>
                <div class="pd-distrib__info">
                  <div class="pd-distrib__linea"><span class="pd-distrib__etq">${esc(s.etiqueta)}</span><span><b>${esc(PD.formato(+s.valor || 0))}</b> · ${pct1(pct(s.valor))} %</span></div>
                  <div class="pd-distrib__barra"><i style="width:${pct(s.valor).toFixed(1)}%"></i></div>
                </div>
              </li>`;
            }).join("")}
          </ul>
        </div>
        ${pieHtml ? `<div class="pd-card__foot pd-distrib__foot">${pieHtml}</div>` : ""}
      </div>`);
    const dona = crearDona({ segmentos, etiquetaTotal, total, tamano });
    card.querySelector("[data-dona]").replaceWith(dona.el);
    const filas = [...card.querySelectorAll(".pd-distrib__fila")];
    dona.alResaltar.push((i) => filas.forEach((f, k) => f.classList.toggle("is-hover", k === i)));
    filas.forEach((f) => {
      const i = +f.dataset.i;
      f.addEventListener("mouseenter", () => dona.resaltar(i));
      f.addEventListener("mouseleave", () => dona.resaltar(null));
    });
    montar(destino, card);
    return { el: card, dona: { el: dona.el, resaltar: dona.resaltar } };
  };
})();

/* ===== Dispersión observado vs predicción (componentes/dispersion) ===== */
/* Dispersión observado contra predicción (design system: Dispersion): puntos de 8 px con borde blanco, un color por
   sucursal (series-1…8 sin series-7, los mismos que en RankingError), misma escala en los dos ejes y recta de
   tendencia por el origen en data-compare-line de 2 px (provisional). Zoom XY con chartjs-plugin-zoom si la página
   lo cargó: indicación fija y "Restablecer zoom" en el pie. Usa los ayudantes de grafica-pronostico y graficas. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** Gráfico de dispersión.
      series: [{ nombre, puntos: [{ x, y }] }]  (el color sale del orden de la serie; color ya no aplica)
      tendencia: true → recta y = b·x por mínimos cuadrados por el origen; la leyenda dice la pendiente
      titulo: "Gráfico de dispersión", ejeX / ejeY (títulos), alto: 500, unidad: "piezas"
      Regresa { el, chart, actualizar({ series }), resetZoom() }. */
  PD.dispersion = (destino, opciones = {}) => {
    let cfg = {
      titulo: "Gráfico de dispersión", tendencia: true, alto: 500, unidad: "piezas",
      ejeX: "Venta observada (piezas)", ejeY: "Predicción (piezas)", ...opciones,
    };
    const zoom = PD.activarZoom ? PD.activarZoom() : false;
    const card = html(`
      <div class="pd-card pd-chart pd-disp" style="--alto:${+cfg.alto || 500}px">
        <div class="pd-card__head"><h3 class="pd-card__title">${esc(cfg.titulo)}</h3></div>
        <div class="pd-chart__body">
          <div class="pd-legend" data-legend></div>
          <div class="pd-disp__canvas"><canvas role="img" aria-label="${esc(cfg.titulo)}"></canvas></div>
          <div class="pd-disp__vacio">${PD.graficaVaciaHtml({ icono: "chart-scatter" })}</div>
        </div>
        ${zoom ? `<div class="pd-chart__foot" data-zoom></div>` : ""}
      </div>`);
    montar(destino, card);
    const canvas = card.querySelector("canvas");
    const btnReset = PD.botonZoom();
    if (zoom) {
      PD.pistaZoom(card.querySelector("[data-zoom]"));
      card.querySelector("[data-zoom]").appendChild(btnReset);
    }
    let chart = null;
    const fmt = (v) => `${PD.formato(Math.round(v))}${cfg.unidad ? ` ${cfg.unidad}` : ""}`;

    const armar = () => {
      const blanco = PD.token("white");
      const series = (cfg.series || []).map((s, i) => ({
        nombre: s.nombre, token: PD.serieToken(i),
        puntos: (s.puntos || []).filter((p) => p && Number.isFinite(+p.x) && Number.isFinite(+p.y)).map((p) => ({ x: +p.x, y: +p.y })),
      }));
      const todos = series.flatMap((s) => s.puntos);
      const max = todos.length ? Math.max(...todos.map((p) => Math.max(p.x, p.y))) * 1.05 || 1 : 1;
      const ds = series.map((s) => {
        const c = PD.token(s.token);
        return { type: "scatter", label: s.nombre, data: s.puntos, backgroundColor: c, hoverBackgroundColor: c, borderColor: blanco, hoverBorderColor: blanco, borderWidth: 1, pointRadius: 4, pointHoverRadius: 6 };
      });
      let pendiente = null;
      if (cfg.tendencia && todos.length) {
        const sxx = todos.reduce((a, p) => a + p.x * p.x, 0);
        pendiente = sxx ? todos.reduce((a, p) => a + p.x * p.y, 0) / sxx : 0;
        const gris = PD.token("data-compare-line");
        ds.push({
          type: "scatter", label: "Tendencia", showLine: true, pdTendencia: true,
          data: [{ x: 0, y: 0 }, { x: max, y: pendiente * max }],
          borderColor: gris, backgroundColor: gris, borderWidth: 2, pointRadius: 0, pointHoverRadius: 0, pointHitRadius: 0,
        });
      }
      const p2 = (v) => v.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      card.querySelector("[data-legend]").innerHTML =
        series.map((s) => `<span class="pd-legend__item">${PD.muestraLeyenda("punto", `var(--${s.token})`)}${esc(s.nombre)}</span>`).join("") +
        (pendiente != null ? `<span class="pd-legend__item">${PD.muestraLeyenda("linea", "var(--data-compare-line)")}Tendencia: y = ${p2(pendiente)}·x</span>` : "");
      return { ds, max, hay: todos.length > 0 };
    };

    const opcionesChart = (max) => {
      const eje = (t) => ({
        title: { display: true, text: t, color: PD.token("ink-muted"), font: { size: 12, weight: "400" } },
        min: 0, max,
        grid: { color: PD.token("border-soft") },
        border: { color: PD.token("border") },
        ticks: { maxTicksLimit: 8, callback: (v) => PD.formato(v) },
      });
      const o = {
        layout: { padding: { right: 8, top: 8 } },
        plugins: {
          tooltip: PD.tooltipNavy({
            filter: (it) => !it.dataset.pdTendencia,
            callbacks: {
              title: (items) => (items.length ? items[0].dataset.label : ""),
              label: (c) => [`Observado: ${fmt(c.parsed.x)}`, `Predicción: ${fmt(c.parsed.y)}`],
            },
          }),
        },
        scales: { x: eje(cfg.ejeX), y: eje(cfg.ejeY) },
      };
      if (zoom) o.plugins.zoom = PD.opcionesZoom("xy", btnReset);
      return cfg.chartOptions ? PD.mezclar(o, cfg.chartOptions) : o;
    };

    const render = () => {
      const { ds, max, hay } = armar();
      card.classList.toggle("is-vacio", !hay || !window.Chart);
      if (!hay || !window.Chart) return;
      if (PD.temaChart) PD.temaChart();
      if (!chart) {
        chart = new window.Chart(canvas, { type: "scatter", data: { datasets: ds }, options: opcionesChart(max) });
      } else {
        if (zoom && chart.resetZoom) chart.resetZoom("none");
        btnReset.hidden = true;
        chart.data.datasets = ds;
        chart.options = opcionesChart(max);
        chart.update();
      }
    };

    const ctrl = {
      el: card,
      get chart() { return chart; },
      actualizar(nuevos = {}) { cfg = { ...cfg, ...nuevos }; render(); return ctrl; },
      resetZoom() { if (chart && chart.resetZoom) chart.resetZoom(); btnReset.hidden = true; return ctrl; },
    };
    btnReset.addEventListener("click", () => ctrl.resetZoom());
    render();
    return ctrl;
  };
})();

/* ===== Ranking de error (WAPE) (componentes/ranking-error) ===== */
/* Ranking de error (design system: RankingError): error relativo (WAPE) del mes previo por sucursal o canal,
   ordenado de mayor a menor, con error promedio y precisión del modelo (100 − error). Cada sucursal lleva su
   categoría series-N según su lugar en items, igual que en PD.dispersion. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const pct1 = (v) => `${(+v || 0).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;

  /** Panel de ranking de error.
      items: [{ nombre, error (0–100, %) }] en el mismo orden que las series de la dispersión (de ahí sale el color;
      color ya no aplica). titulo: "Error relativo mes previo".
      Regresa { el, actualizar(items) }. */
  PD.rankingError = (destino, { titulo = "Error relativo mes previo", items = [] } = {}) => {
    const card = html(`
      <div class="pd-card pd-rank-err">
        <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3><p class="pd-card__conteos">Ordenado de mayor a menor error</p></div>
        <div class="pd-rank-err__cuerpo">
          <ul class="pd-rank-err__lista"></ul>
          <div class="pd-rank-err__resumen"></div>
        </div>
      </div>`);
    const lista = card.querySelector(".pd-rank-err__lista");
    const resumen = card.querySelector(".pd-rank-err__resumen");

    const pintar = (datos) => {
      // El color va con la sucursal (su lugar original), no con su lugar en el ranking
      const orden = datos.map((it, i) => ({ ...it, token: PD.serieToken ? PD.serieToken(i) : "series-1" }))
        .sort((a, b) => (+b.error || 0) - (+a.error || 0));
      lista.innerHTML = orden.length
        ? orden.map((it) => `
          <li class="pd-rank-err__fila" title="${esc(it.nombre)}">
            <span class="pd-rank-err__nombre"><i style="--c:var(--${it.token})"></i><span>${esc(it.nombre)}</span></span>
            <b>${pct1(it.error)}</b>
          </li>`).join("")
        : `<li class="pd-rank-err__vacio">Sin datos del mes previo</li>`;
      if (!datos.length) { resumen.innerHTML = ""; resumen.hidden = true; return; }
      const prom = datos.reduce((a, it) => a + (+it.error || 0), 0) / datos.length;
      resumen.hidden = false;
      resumen.innerHTML = `
        <div>
          <div class="pd-rank-err__linea"><span>Error promedio</span><b>${pct1(prom)}</b></div>
          <div class="pd-rank-err__barra"><i style="width:${Math.min(100, Math.max(0, prom))}%"></i></div>
        </div>
        <div class="pd-rank-err__prec">
          <span>Precisión del modelo</span>
          <b>${pct1(100 - prom)}</b>
        </div>`;
    };
    pintar(items);
    montar(destino, card);
    return { el: card, actualizar(nuevos = []) { pintar(nuevos); } };
  };
})();

/* ===== Barras comparativas (componentes/barras-comparativas) ===== */
/* Barras comparativas (design system: Grafica, forma "barras agrupadas"): real en data-actual-line y óptima en
   data-forecast-line, porque la calcula el modelo (antes navy/turquesa o azul/teal), con TituloSeccion arriba (PD.seccion) y MenuExportar
   (PNG y CSV) en el encabezado. Chart.js con el tema de PD.grafica; nada se anima al entrar. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** Descarga un href (data:/blob:) con <a download>.
      Ojo: dentro de un artefacto de Claude (iframe con sandbox) las descargas
      están bloqueadas; ahí usa la opción alExportar para hacer otra cosa con la imagen. */
  const descargar = (href, nombre) => {
    const a = document.createElement("a");
    a.href = href; a.download = nombre; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  };

  /** Tarjeta de barras agrupadas.
      seccion: "2) Detalle de impacto en venta" (TituloSeccion arriba; opcional)
      titulo: "Venta real contra óptima (MXN)"; subtitulo: periodo en caption ("Agosto 2026")
      etiquetas: ["01", "02", …]; series: [{ nombre, datos: [n…], papel }]
        papel: "real" | "comparacion" | "prediccion"; sin papel la 1.ª es real y la 2.ª predicción (la óptima). color ya no aplica.
      formato: "moneda" | "num" | … (ticks y tooltip); alto: 400; prefijoTooltip: "Día "
      exportar: true | false | { nombre: "archivo-sin-extension" }  (MenuExportar con PNG y CSV)
      alExportar(tipo, { dataUrl | csv, nombre }) → si regresa false no se descarga.
      Regresa { el, chart, actualizar({ etiquetas, series, titulo }), exportarPNG(), exportarCSV() }. */
  PD.barrasComparativas = (destino, opciones = {}) => {
    let cfg = { titulo: "", subtitulo: "", etiquetas: [], series: [], formato: "moneda", alto: 400, exportar: true, ...opciones };
    const archivo = (cfg.exportar && cfg.exportar.nombre) ||
      String(cfg.titulo || "grafica").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

    const wrap = html(`
      <section class="pd-barras-comp">
        <div data-seccion></div>
        <div class="pd-card pd-chart pd-barras-comp__card">
          <div class="pd-card__head pd-card__head--split">
            <div><h3 class="pd-card__title" data-titulo></h3><p class="pd-chart__sub" data-subtitulo></p></div>
            <div class="pd-chart__acciones" data-acciones></div>
          </div>
          <div class="pd-chart__body" style="--alto:${+cfg.alto || 400}px">
            <div class="pd-legend" data-legend></div>
            <div class="pd-barras-comp__canvas"><canvas role="img"></canvas></div>
            <div class="pd-barras-comp__vacio">${PD.graficaVaciaHtml()}</div>
          </div>
        </div>
      </section>`);
    const card = wrap.querySelector(".pd-barras-comp__card");
    const canvas = wrap.querySelector("canvas");
    const seccion = wrap.querySelector("[data-seccion]");
    if (cfg.seccion && PD.seccion) { PD.seccion(seccion, { titulo: cfg.seccion }); seccion.replaceWith(...seccion.childNodes); }
    else seccion.remove();
    montar(destino, wrap);
    let chart = null;
    const fmt = (v) => PD.formato(v, cfg.formato);

    // Papel → token; sin papel: real y luego predicción (la óptima)
    const tokenDe = (s, i) => PD.papelToken(s.papel || (i === 0 ? "real" : i === 1 ? "prediccion" : null)) || PD.serieToken(i);
    const hayDatos = () => (cfg.etiquetas || []).length > 0 && (cfg.series || []).some((s) => (s.datos || []).some((v) => v != null));
    const datasets = () => (cfg.series || []).map((s, i) => {
      const c = PD.token(tokenDe(s, i));
      return { label: s.nombre, data: (s.datos || []).slice(), backgroundColor: c, hoverBackgroundColor: c, borderRadius: 2, borderSkipped: "start", maxBarThickness: 28 };
    });

    const render = () => {
      wrap.querySelector("[data-titulo]").textContent = cfg.titulo || "";
      wrap.querySelector("[data-subtitulo]").textContent = cfg.subtitulo || "";
      canvas.setAttribute("aria-label", cfg.titulo || "Gráfica de barras");
      wrap.querySelector("[data-legend]").innerHTML = (cfg.series || []).map((s, i) =>
        `<span class="pd-legend__item">${PD.muestraLeyenda("cuadro", `var(--${tokenDe(s, i)})`)}${esc(s.nombre)}</span>`).join("");
      const hay = hayDatos() && !!window.Chart;
      card.classList.toggle("is-vacio", !hay);
      const btn = wrap.querySelector("[data-menu-trigger]");
      if (btn) btn.disabled = !hay;
      if (!hay) return;
      if (PD.temaChart) PD.temaChart();
      const esMoneda = cfg.formato === "moneda" || cfg.formato === "moneda2";
      const ejes = PD.ejesGrafica({ formato: cfg.formato });
      ejes.y.ticks = { callback: (v) => (esMoneda ? `$${PD.formato(v, "compacto")}` : PD.formato(v, cfg.formato)) };
      const options = {
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: PD.tooltipNavy({
            callbacks: {
              title: (it) => (it.length ? `${cfg.prefijoTooltip ?? "Día "}${it[0].label}` : ""),
              label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}`,
            },
          }),
        },
        scales: ejes,
      };
      const final = cfg.chartOptions ? PD.mezclar(options, cfg.chartOptions) : options;
      if (!chart) {
        chart = new window.Chart(canvas, { type: "bar", data: { labels: cfg.etiquetas.slice(), datasets: datasets() }, options: final });
      } else {
        chart.data.labels = cfg.etiquetas.slice();
        chart.data.datasets = datasets();
        chart.options = final;
        chart.update();
      }
    };

    const ctrl = {
      el: wrap,
      get chart() { return chart; },
      actualizar(nuevos = {}) { cfg = { ...cfg, ...nuevos }; render(); return ctrl; },
      /** PNG del canvas con fondo blanco (toDataURL). */
      exportarPNG() {
        if (!chart) return null;
        const c = document.createElement("canvas");
        c.width = canvas.width; c.height = canvas.height;
        const ctx = c.getContext("2d");
        ctx.fillStyle = PD.token("white"); ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(canvas, 0, 0);
        const dataUrl = c.toDataURL("image/png", 1.0);
        const nombre = `${archivo}.png`;
        if (!cfg.alExportar || cfg.alExportar("png", { dataUrl, nombre }) !== false) descargar(dataUrl, nombre);
        return dataUrl;
      },
      /** CSV: etiqueta + una columna por serie. */
      exportarCSV() {
        const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const filas = [["Etiqueta", ...cfg.series.map((s) => s.nombre)].map(q).join(",")];
        cfg.etiquetas.forEach((e, i) => filas.push([q(e), ...cfg.series.map((s) => s.datos[i] ?? "")].join(",")));
        const csv = "﻿" + filas.join("\n");
        const nombre = `${archivo}.csv`;
        if (!cfg.alExportar || cfg.alExportar("csv", { csv, nombre }) !== false) {
          const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
          descargar(url, nombre);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        return csv;
      },
    };

    // MenuExportar (componentes/menu-exportar): un renglón por formato
    if (cfg.exportar && PD.menuExportar) {
      PD.menuExportar(wrap.querySelector("[data-acciones]"), {
        que: { titulo: cfg.titulo || "Gráfica", alcance: "Datos de la gráfica" },
        opciones: [
          { etiqueta: "Imagen PNG", detalle: "Gráfica actual", icono: "image", onClick: () => ctrl.exportarPNG() },
          { etiqueta: "CSV", detalle: "Datos de la gráfica", icono: "file-down", onClick: () => ctrl.exportarCSV() },
        ],
      });
    }

    render();
    return ctrl;
  };
})();

/* ===== Real contra plan por mes (componentes/real-plan) ===== */
/* Real contra plan por mes (design system: Grafica, forma "Real contra plan por mes"; KPIs del RPS): por mes, una
   barra de dato duro (data-actual-line) y otra de predicción (data-forecast-line) con su cifra arriba en ink y
   negritas; línea punteada ink-muted en el promedio real del periodo. El mes en curso lleva "parcial" bajo su
   etiqueta y solo su barra de plan mientras no llega el real. Chart.js con el tema de PD.grafica; nada se anima. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** Panel con la gráfica.
      titulo: "Cobertura de clientes por mes"; subtitulo: periodo y fuentes en caption
      meses: [{ etiqueta: "May", real: 61 | null, plan: 72 | null, parcial: false, nota: "hasta el 15 oct" }]
        parcial: el real aún no está completo (sale "parcial" bajo la etiqueta y no cuenta para el promedio).
        nota: texto opcional del tooltip para ese mes.
      nombres: { real: "Real", plan: "Plan (predicción)", promedio: "Promedio real" }
      formato: "pct100" | "num" | "decimal" | … ; maximo: tope del eje (100 en porcentajes; sin él, automático)
      promedio: true (de los meses completos) | número | false
      pie: texto opcional bajo la gráfica; alto: 340
      Regresa { el, chart, actualizar({ meses, titulo, … }) }. */
  PD.realPlan = (destino, opciones = {}) => {
    let cfg = { titulo: "", subtitulo: "", meses: [], formato: "num", promedio: true, alto: 340, pie: "", ...opciones };

    const wrap = html(`
      <div class="pd-card pd-chart pd-real-plan">
        <div class="pd-card__head"><h3 class="pd-card__title" data-titulo></h3><p class="pd-chart__sub" data-subtitulo></p></div>
        <div class="pd-chart__body" style="--alto:${+cfg.alto || 340}px">
          <div class="pd-legend" data-legend></div>
          <div class="pd-real-plan__canvas"><canvas role="img"></canvas></div>
          <div class="pd-real-plan__vacio">${PD.graficaVaciaHtml()}</div>
          <p class="pd-real-plan__pie" data-pie></p>
        </div>
      </div>`);
    const canvas = wrap.querySelector("canvas");
    montar(destino, wrap);
    let chart = null;

    const nombres = () => ({ real: "Real", plan: "Plan (predicción)", promedio: "Promedio real", ...(cfg.nombres || {}) });
    const fmt = (v) => PD.formato(v, cfg.formato);
    const valorPromedio = () => {
      if (typeof cfg.promedio === "number") return cfg.promedio;
      if (!cfg.promedio) return null;
      const xs = (cfg.meses || []).filter((m) => !m.parcial && m.real != null).map((m) => m.real);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    };

    // Cifra del plan arriba de su barra y promedio real punteado, dibujados sobre las barras
    const pluginMarcas = {
      id: "pdRealPlan",
      afterDatasetsDraw(c) {
        const { ctx, chartArea: area, scales } = c;
        ctx.save();
        const prom = valorPromedio();
        if (prom != null) {
          const y = scales.y.getPixelForValue(prom);
          ctx.strokeStyle = PD.token("ink-muted"); ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(area.left, y); ctx.lineTo(area.right, y); ctx.stroke();
          ctx.setLineDash([]);
        }
        const meta = c.getDatasetMeta(1);
        ctx.fillStyle = PD.token("ink"); ctx.textAlign = "center"; ctx.textBaseline = "bottom";
        ctx.font = `700 12px ${getComputedStyle(wrap).fontFamily}`;
        meta.data.forEach((bar, i) => {
          const v = cfg.meses[i] && cfg.meses[i].plan;
          if (v != null) ctx.fillText(fmt(v), bar.x, bar.y - 4);
        });
        ctx.restore();
      },
    };

    const hayDatos = () => (cfg.meses || []).some((m) => m.real != null || m.plan != null);

    const render = () => {
      const n = nombres();
      wrap.querySelector("[data-titulo]").textContent = cfg.titulo || "";
      wrap.querySelector("[data-subtitulo]").textContent = cfg.subtitulo || "";
      wrap.querySelector("[data-pie]").textContent = cfg.pie || "";
      wrap.querySelector("[data-pie]").hidden = !cfg.pie;
      canvas.setAttribute("aria-label", cfg.titulo || "Real contra plan por mes");
      const prom = valorPromedio();
      wrap.querySelector("[data-legend]").innerHTML =
        `<span class="pd-legend__item">${PD.muestraLeyenda("cuadro", "var(--data-actual-line)")}${esc(n.real)}</span>` +
        `<span class="pd-legend__item">${PD.muestraLeyenda("cuadro", "var(--data-forecast-line)")}${esc(n.plan)}</span>` +
        (prom != null ? `<span class="pd-legend__item">${PD.muestraLeyenda("punteada", "var(--ink-muted)")}${esc(n.promedio)}</span>` : "");
      const hay = hayDatos() && !!window.Chart;
      wrap.classList.toggle("is-vacio", !hay);
      if (!hay) return;
      if (PD.temaChart) PD.temaChart();

      const meses = cfg.meses || [];
      // "parcial" en una segunda línea bajo la etiqueta del mes
      const etiquetas = meses.map((m) => (m.parcial ? [m.etiqueta, "parcial"] : m.etiqueta));
      const real = PD.token("data-actual-line"), plan = PD.token("data-forecast-line");
      const barra = { borderRadius: 2, borderSkipped: "start", maxBarThickness: 28 };
      const datasets = [
        { label: n.real, data: meses.map((m) => m.real ?? null), backgroundColor: real, hoverBackgroundColor: real, ...barra },
        { label: n.plan, data: meses.map((m) => m.plan ?? null), backgroundColor: plan, hoverBackgroundColor: plan, ...barra },
      ];
      const ejes = PD.ejesGrafica({ formato: cfg.formato });
      if (cfg.maximo != null) ejes.y.max = cfg.maximo;
      else ejes.y.grace = "8%";
      const options = {
        layout: { padding: { top: 20 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: PD.tooltipNavy({
            filter: (it) => it.parsed.y != null,
            callbacks: {
              title: (it) => (it.length ? String(meses[it[0].dataIndex].etiqueta) : ""),
              label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}`,
              footer: (it) => {
                const m = it.length && meses[it[0].dataIndex];
                return m ? [m.parcial ? "Real parcial" : "", m.nota || ""].filter(Boolean).join(" · ") : "";
              },
            },
            footerFont: { size: 12, weight: "400" },
          }),
        },
        scales: ejes,
      };
      const final = cfg.chartOptions ? PD.mezclar(options, cfg.chartOptions) : options;
      if (!chart) {
        chart = new window.Chart(canvas, { type: "bar", data: { labels: etiquetas, datasets }, options: final, plugins: [pluginMarcas] });
      } else {
        chart.data.labels = etiquetas;
        chart.data.datasets = datasets;
        chart.options = final;
        chart.update();
      }
    };

    const ctrl = {
      el: wrap,
      get chart() { return chart; },
      actualizar(nuevos = {}) { cfg = { ...cfg, ...nuevos }; render(); return ctrl; },
    };
    render();
    return ctrl;
  };
})();

/* ===== Barras con marca (componentes/barras-marca) ===== */
/* Barras con marca (design system: Grafica, forma "Barras con marca"; barrasPlan del EDO y "por RV" del RPS):
   una fila por elemento con dos fuentes. Un Segmentado elige cuál se dibuja como barra (dato duro en
   data-actual-line o predicción en data-forecast-line); la otra queda como marca punteada ink-muted con borde
   blanco. Pista surface de 16 px, nombre a la izquierda (identificador en mono) y valor a la derecha. Un segundo
   Segmentado cambia la métrica. HTML y CSS, sin Chart.js; la barra se mueve en 300 ms al cambiar de fuente. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const TOKEN = { real: "data-actual-line", prediccion: "data-forecast-line" };

  /** Panel con las barras.
      titulo, subtitulo (caption; p. ej. "Real: promedio may – oct 2026. Plan: noviembre 2026.")
      fuentes: [{ nombre: "Real (CRM)", corto: "Real", papel: "real" }, { nombre: "Plan del Router (predicción)", corto: "Plan", papel: "prediccion" }]
      barra: índice de la fuente que va como barra al inicio (1)
      metricas (opcional): [{ valor: "cobertura", texto: "Cobertura", formato: "pct100", maximo: 100 }]
      filas: [{ id: "RV-014", nombre: "Vendedor A", grupo?, valores: [52, 81] }]
        con métricas, valores: { cobertura: [52, 81], visitasDia: [6.1, 7.4] }; filas sin las dos cifras no salen.
        grupo: si las filas lo traen, sale un rótulo cada vez que cambia (como los niveles del EDO).
      orden: "diferencia" (de mayor a menor, segunda menos primera; por defecto) | "barra" | null (como vienen)
      formato y maximo: si no hay métricas (sin maximo: el mayor valor + 3 %, para que la marca no se corte)
      Regresa { el, actualizar({ filas, … }), mostrar(indice), metrica(valor) }. */
  PD.barrasMarca = (destino, opciones = {}) => {
    let cfg = {
      titulo: "", subtitulo: "", barra: 1, orden: "diferencia", formato: "num", filas: [],
      fuentes: [{ nombre: "Real", corto: "Real", papel: "real" }, { nombre: "Plan (predicción)", corto: "Plan", papel: "prediccion" }],
      ...opciones,
    };
    let verIdx = cfg.barra;
    let metricaAct = cfg.metricas && cfg.metricas.length ? cfg.metricas[0].valor : null;

    const wrap = html(`
      <div class="pd-card pd-bmarca">
        <div class="pd-card__head"><h3 class="pd-card__title" data-titulo></h3><p class="pd-chart__sub" data-subtitulo></p></div>
        <div class="pd-card__body">
          <div class="pd-bmarca__ctrl"><div data-fuentes></div><div data-metricas></div></div>
          <div class="pd-bmarca__filas" data-filas></div>
          <div class="pd-legend pd-bmarca__ley" data-legend></div>
        </div>
      </div>`);
    montar(destino, wrap);

    const metrica = () => (cfg.metricas || []).find((m) => m.valor === metricaAct) || { formato: cfg.formato, maximo: cfg.maximo };
    const fmt = (v) => PD.formato(v, metrica().formato || cfg.formato);
    const par = (f) => {
      const v = Array.isArray(f.valores) ? f.valores : (f.valores || {})[metricaAct];
      return v && v[0] != null && v[1] != null ? v : null;
    };
    const fmtDif = (d) => {
      // En porcentajes la diferencia va en puntos ("+29 pts")
      const a = metrica().formato === "pct100"
        ? `${Math.abs(d).toLocaleString("es-MX", { maximumFractionDigits: 1 })} pts`
        : fmt(Math.abs(d));
      return `${d > 0 ? "+" : d < 0 ? "−" : ""}${a}`;
    };

    const pintarControles = () => {
      const fu = wrap.querySelector("[data-fuentes]");
      fu.innerHTML = "";
      PD.segmentado(fu, {
        opciones: cfg.fuentes.map((f, i) => ({ valor: String(i), texto: f.corto || f.nombre })),
        activa: String(verIdx),
        onCambio: (v) => ctrl.mostrar(+v),
      }).setAttribute("aria-label", "Fuente que se dibuja como barra");
      const me = wrap.querySelector("[data-metricas]");
      me.innerHTML = "";
      if ((cfg.metricas || []).length > 1) {
        PD.segmentado(me, {
          opciones: cfg.metricas.map((m) => ({ valor: m.valor, texto: m.texto })),
          activa: metricaAct,
          onCambio: (v) => ctrl.metrica(v),
        }).setAttribute("aria-label", "Métrica");
      }
    };

    let filasEl = [];
    const pintarFilas = () => {
      const caja = wrap.querySelector("[data-filas]");
      let lista = (cfg.filas || []).map((f) => ({ f, v: par(f) })).filter((x) => x.v);
      // Con grupos se ordena dentro de cada grupo; los grupos quedan en el orden en que llegan
      const grupos = [...new Set(lista.map((x) => x.f.grupo))];
      const criterio = cfg.orden === "diferencia" ? (x) => x.v[1] - x.v[0] : cfg.orden === "barra" ? (x) => x.v[verIdx] : null;
      if (criterio) lista.sort((a, b) => grupos.indexOf(a.f.grupo) - grupos.indexOf(b.f.grupo) || criterio(b) - criterio(a));
      wrap.classList.toggle("is-vacio", !lista.length);
      if (!lista.length) {
        caja.innerHTML = PD.graficaVaciaHtml({ icono: "chart-bar", texto: "No hay elementos con las dos cifras" });
        filasEl = [];
        return;
      }
      let g0 = null;
      caja.innerHTML = lista.map(({ f }) => {
        const rotulo = f.grupo != null && f.grupo !== g0 ? `<p class="pd-bmarca__grupo">${esc(g0 = f.grupo)}</p>` : "";
        return `${rotulo}<div class="pd-bmarca__fila">
          <span class="pd-bmarca__nom">${f.id != null ? `<b>${esc(f.id)}</b>` : ""}${f.nombre ? ` <span>${esc(f.nombre)}</span>` : ""}</span>
          <span class="pd-bmarca__pista"><span class="pd-bmarca__barra"></span><span class="pd-bmarca__marca"></span></span>
          <span class="pd-bmarca__v"></span></div>`;
      }).join("");
      filasEl = [...caja.querySelectorAll(".pd-bmarca__fila")].map((el, i) => ({ el, ...lista[i] }));
    };

    // Ancho de barra, lugar de la marca, cifra y tooltip según la fuente elegida
    const colocar = () => {
      const m = metrica();
      const tope = m.maximo ?? (1.03 * Math.max(...filasEl.map((x) => Math.max(x.v[0], x.v[1]))) || 1);
      const w = (v) => Math.max(0, Math.min(100, (100 * v) / tope));
      const otra = verIdx ? 0 : 1;
      const color = `var(--${TOKEN[cfg.fuentes[verIdx].papel] || PD.serieToken(verIdx)})`;
      filasEl.forEach(({ el, f, v }) => {
        const barra = el.querySelector(".pd-bmarca__barra");
        barra.style.width = `${w(v[verIdx])}%`;
        barra.style.background = color;
        el.querySelector(".pd-bmarca__marca").style.left = `calc(${w(v[otra])}% - 2px)`;
        el.querySelector(".pd-bmarca__v").textContent = fmt(v[verIdx]);
        const nom = [f.id, f.nombre].filter(Boolean).join(" ");
        el.title = `${nom} · ${cfg.fuentes[0].corto || cfg.fuentes[0].nombre}: ${fmt(v[0])} · ${cfg.fuentes[1].corto || cfg.fuentes[1].nombre}: ${fmt(v[1])} · ${fmtDif(v[1] - v[0])}`;
      });
    };

    const pintarLeyenda = () => {
      wrap.querySelector("[data-legend]").innerHTML = cfg.fuentes.map((f, i) =>
        `<span class="pd-legend__item">${PD.muestraLeyenda("cuadro", `var(--${TOKEN[f.papel] || PD.serieToken(i)})`)}${esc(f.nombre)}</span>`).join("") +
        `<span class="pd-legend__item"><span class="pd-bmarca__muestra"></span>Marca: la otra fuente</span>`;
    };

    const render = () => {
      wrap.querySelector("[data-titulo]").textContent = cfg.titulo || "";
      wrap.querySelector("[data-subtitulo]").textContent = cfg.subtitulo || "";
      pintarControles();
      pintarFilas();
      colocar();
      pintarLeyenda();
    };

    const ctrl = {
      el: wrap,
      actualizar(nuevos = {}) {
        cfg = { ...cfg, ...nuevos };
        if (nuevos.barra != null) verIdx = nuevos.barra;
        if (nuevos.metricas && !nuevos.metricas.some((m) => m.valor === metricaAct)) metricaAct = nuevos.metricas[0]?.valor ?? null;
        render();
        return ctrl;
      },
      /** Dibuja como barra la fuente i (0 o 1); la otra queda como marca. */
      mostrar(i) {
        verIdx = i ? 1 : 0;
        if (cfg.orden === "barra") { pintarFilas(); }
        colocar();
        return ctrl;
      },
      /** Cambia la métrica (valor de cfg.metricas). */
      metrica(valor) { metricaAct = valor; pintarFilas(); colocar(); return ctrl; },
    };
    render();
    return ctrl;
  };
})();

/* ===== Lista ranking (componentes/lista-ranking) ===== */
/* Lista ranking (design system: ListaRanking): dice dónde está un problema de estado (falta o sobra) y cuánto pesa.
   Un renglón por grupo con lugar, nombre e ID, barra proporcional al más grande, cifra y nota; debajo, los 3 hijos
   con más, que llaman onHijo al hacer clic (para filtrar la página). Compacta (un estado) o en espejo (falta a la
   izquierda en status-error-fill y sobra a la derecha en status-warning-fill, en la misma escala, con los rótulos de
   los lados como botones para ordenar). Resalta las 3 cifras y los 3 % más altos (por lado en el espejo) y abre el
   resto con "Ver los N …" / "Ver solo los primeros 5". Con detalleAlAbrir el detalle se abre con la flecha o con un clic
   en el renglón y baja a un bloque propio (fondo surface), un hijo por renglón. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Cifra de un texto ya formateado ("$10,324,076", "41.6 % de su inv.") para la barra y el resaltado. */
  const numero = (t) => {
    if (typeof t === "number") return t;
    const n = parseFloat(String(t ?? "").replace(/,/g, "").replace(/^[^\d.-]*/, ""));
    return Number.isFinite(n) ? n : null;
  };
  const TONO = { falta: "error", sobra: "warning", error: "error", warning: "warning" };
  /** Índices de los n valores más altos (sin contar vacíos ni ceros). */
  const masAltos = (valores, n) => new Set(valores.map((v, i) => [v, i]).filter(([v]) => v !== null && v > 0)
    .sort((a, b) => b[0] - a[0]).slice(0, n).map(([, i]) => i));

  /** Lista ranking en un Panel.
      items (ya ordenados de mayor a menor):
        compacta: [{ id, nombre?, valor ("$10,324,076"), cifra? (número; si falta se lee de valor), proporcion? (0–1; si
          falta, cifra ÷ la más grande), nota ("41.6 % de su inv."), pct? (número; si falta se lee de nota),
          destacada?, notaDestacada?, hijos: [{ id, valor }] }]
        espejo: [{ id, nombre?, falta: { valor, cifra?, proporcion?, nota, pct?, hijos }, sobra: { … } }]
          (un lado sin datos → "—" sin barra, nota ni detalle; entran los grupos con al menos un lado).
      Opciones: titulo, subtitulo, controles: [{ rotulo ("Agrupar por"), opciones: [{ valor, texto }], activa, onCambio(valor) }],
        estado: "falta" | "sobra" (compacta), rotuloHijos ("Más sobra"; en espejo "Más falta" y "Más sobra" por omisión),
        onHijo(hijo, item, estado), visibles (5), grupos ("sucursales"), femenino (true → "Ver las N" / "las primeras"),
        montos (true: cifras en pesos, columnas más anchas; por omisión, si alguna cifra empieza con $), resaltar (3),
        detalleAlAbrir (false; alias detallePlegado: el detalle no se ve de entrada; un clic en el renglón lo abre debajo,
          en un bloque propio con un hijo por renglón, y otro lo cierra), vacio ("Ninguna sucursal tenía sobreinventario"),
        espejo: { rotuloFalta ("Subinventario"), rotuloSobra ("Sobreinventario"), rotuloHijosFalta, rotuloHijosSobra,
          orden: "falta" | "sobra", onOrden(estado) } → forma en espejo; sin onOrden, la lista se ordena sola por la cifra del lado.
      Regresa { el, actualizar(items) }. */
  PD.listaRanking = (destino, opciones = {}) => {
    const {
      titulo = "", subtitulo = "", controles = [], estado = "sobra", rotuloHijos, onHijo, visibles = 5,
      grupos = "", femenino = false, montos, resaltar = 3, detalleAlAbrir = false, detallePlegado = false, vacio = "Sin datos", espejo,
    } = opciones;
    let items = (opciones.items || []).slice();
    let todos = false;
    let orden = espejo ? espejo.orden || "sobra" : null;
    const abiertas = new Set();
    const plegado = detalleAlAbrir || detallePlegado;
    const tono = TONO[estado] || "warning";
    const conHead = titulo || subtitulo || controles.length;

    const card = html(`
      <div class="pd-card pd-lrank${espejo ? " pd-lrank--espejo" : " pd-lrank--compacta"}${plegado ? " pd-lrank--abrible" : ""}">
        ${conHead ? `<div class="pd-card__head pd-card__head--split">
          <div class="pd-lrank__tit"><h3 class="pd-card__title">${esc(titulo)}</h3>${subtitulo ? `<p class="pd-chart__sub">${esc(subtitulo)}</p>` : ""}</div>
          ${controles.length ? `<div class="pd-lrank__ctl">${controles.map((c, k) => `
            <div class="pd-lrank__rot">${c.rotulo ? `<span aria-hidden="true">${esc(c.rotulo)}</span>` : ""}
              <div class="pd-seg" role="group" aria-label="${esc(c.rotulo || "")}" data-k="${k}">${(c.opciones || []).map((op) => {
                const act = op.valor === (c.activa ?? c.opciones[0]?.valor);
                return `<button type="button" data-v="${esc(op.valor)}" class="${act ? "is-active" : ""}" aria-pressed="${act}">${esc(op.texto)}</button>`;
              }).join("")}</div></div>`).join("")}</div>` : ""}
        </div>` : ""}
        <div class="pd-lrank__cuerpo" data-cuerpo></div>
      </div>`);
    card.querySelectorAll(".pd-lrank__ctl .pd-seg").forEach((seg) => seg.addEventListener("pd:seg", (e) => {
      const c = controles[seg.dataset.k];
      c.onCambio && c.onCambio(e.detail.valor);
    }));
    const cuerpo = card.querySelector("[data-cuerpo]");

    /* ---------- Piezas ---------- */
    const pct = (lado) => (lado ? lado.pct ?? numero(lado.nota) : null);
    const cifra = (lado) => (lado ? lado.cifra ?? numero(lado.valor) : null);
    const tieneLado = (lado) => !!lado && lado.valor !== undefined && lado.valor !== null && lado.valor !== "" && lado.valor !== "—";
    const ancho = (p) => `${Math.max(0, Math.min(1, +p || 0)) * 100}%`;

    const nombre = (it) => {
      const abrir = plegado && (it.hijos?.length || it.falta?.hijos?.length || it.sobra?.hijos?.length)
        ? `<button type="button" class="pd-lrank__abrir" aria-expanded="${abiertas.has(it.id)}" aria-label="${abiertas.has(it.id) ? "Ocultar" : "Ver"} el detalle de ${esc(it.nombre ? `${it.nombre} (${it.id})` : it.id)}">${ico("chevron-right")}</button>`
        : "";
      const idn = it.nombre
        ? `<span class="pd-lrank__idn"><span class="pd-lrank__n" title="${esc(it.nombre)}">${esc(it.nombre)}</span><span class="pd-lrank__id">${esc(it.id)}</span></span>`
        : `<span class="pd-lrank__idn"><span class="pd-lrank__id is-solo">${esc(it.id)}</span></span>`;
      return `<span class="pd-lrank__nom">${abrir}${idn}</span>`;
    };
    const detalle = (hijos, rotulo, est, i, clase = "") => (hijos && hijos.length
      ? `<span class="pd-lrank__det${clase}">${rotulo ? `<span class="pd-lrank__detrot">${esc(rotulo)}:</span>` : ""}${hijos.map((h, k) =>
        `<button type="button" data-i="${i}" data-est="${est}" data-k="${k}" aria-label="Filtrar a ${esc(h.id)}"><b>${esc(h.id)}</b> <span class="pd-lrank__dv">${esc(h.valor ?? "")}</span></button>`).join("")}</span>`
      : "");
    const dest = (explicito, auto) => (explicito ?? auto ? " is-dest" : "");

    const pintar = () => {
      const lista = espejo ? items.filter((it) => tieneLado(it.falta) || tieneLado(it.sobra)) : items;
      if (!lista.length) { cuerpo.innerHTML = `<p class="pd-lrank__vacio">${esc(vacio)}</p>`; return; }
      const enPesos = montos ?? lista.some((it) => [it.valor, it.falta?.valor, it.sobra?.valor].some((v) => /^\s*-?\$/.test(String(v ?? ""))));
      card.classList.toggle("pd-lrank--montos", enPesos);
      const n = +resaltar || 0;
      let filas;

      if (espejo) {
        // Una sola escala para los dos lados: el más grande de los dos
        const max = Math.max(0, ...lista.flatMap((it) => [cifra(it.falta), cifra(it.sobra)].map((v) => +v || 0)));
        const prop = (lado) => (lado.proporcion ?? (max ? (cifra(lado) || 0) / max : 0));
        const resal = (est) => ({
          val: masAltos(lista.map((it) => (tieneLado(it[est]) ? cifra(it[est]) : null)), n),
          pct: masAltos(lista.map((it) => (tieneLado(it[est]) ? pct(it[est]) : null)), n),
        });
        const r = { falta: resal("falta"), sobra: resal("sobra") };
        const rot = { falta: espejo.rotuloFalta || "Subinventario", sobra: espejo.rotuloSobra || "Sobreinventario" };
        const lado = (it, i, est) => {
          const l = it[est];
          const t = est === "falta" ? "error" : "warning";
          if (!tieneLado(l)) return `<span class="pd-lrank__lado is-${est === "falta" ? "izq" : "der"}"><b class="pd-lrank__val is-vacio" aria-label="Sin ${esc(rot[est].toLowerCase())}">—</b></span>`;
          const v = `<b class="pd-lrank__val is-${t}${dest(l.destacada, r[est].val.has(i))}">${esc(l.valor)}</b>`;
          const nt = l.nota ? `<span class="pd-lrank__nota is-${t}${dest(l.notaDestacada, r[est].pct.has(i))}">${esc(l.nota)}</span>` : "";
          return est === "falta" ? `<span class="pd-lrank__lado is-izq">${nt}${v}</span>` : `<span class="pd-lrank__lado is-der">${v}${nt}</span>`;
        };
        filas = lista.map((it, i) => {
          const f = it.falta, s = it.sobra;
          const hayDet = (tieneLado(f) && f.hijos?.length) || (tieneLado(s) && s.hijos?.length);
          return `<li class="${claseFila(it, hayDet)}" data-i="${i}">
            <span class="pd-lrank__lug">${i + 1}</span>${nombre(it)}
            ${lado(it, i, "falta")}
            <span class="pd-lrank__barras" aria-hidden="true"><span class="pd-lrank__pista is-izq is-error"><i style="width:${tieneLado(f) ? ancho(prop(f)) : 0}"></i></span><span class="pd-lrank__eje"></span><span class="pd-lrank__pista is-der is-warning"><i style="width:${tieneLado(s) ? ancho(prop(s)) : 0}"></i></span></span>
            ${lado(it, i, "sobra")}
            ${hayDet ? `<span class="pd-lrank__dets">${(tieneLado(f) && detalle(f.hijos, espejo.rotuloHijosFalta ?? "Más falta", "falta", i, " is-izq")) || "<span></span>"}<span class="pd-lrank__raya"></span>${(tieneLado(s) && detalle(s.hijos, espejo.rotuloHijosSobra ?? "Más sobra", "sobra", i, " is-der")) || "<span></span>"}</span>` : ""}
          </li>`;
        });
      } else {
        const max = Math.max(0, ...lista.map((it) => +cifra(it) || 0));
        const rv = masAltos(lista.map(cifra), n);
        const rp = masAltos(lista.map(pct), n);
        filas = lista.map((it, i) => `<li class="${claseFila(it, it.hijos?.length)}" data-i="${i}">
            <span class="pd-lrank__lug">${i + 1}</span>${nombre(it)}
            <span class="pd-lrank__pista is-${tono}" aria-hidden="true"><i style="width:${ancho(it.proporcion ?? (max ? (cifra(it) || 0) / max : 0))}"></i></span>
            <b class="pd-lrank__val is-${tono}${dest(it.destacada, rv.has(i))}">${esc(it.valor ?? "—")}</b>
            <span class="pd-lrank__nota is-${tono}${dest(it.notaDestacada, rp.has(i))}">${esc(it.nota ?? "")}</span>
            ${detalle(it.hijos, rotuloHijos ?? (tono === "error" ? "Más falta" : "Más sobra"), estado, i)}
          </li>`);
      }

      const corta = visibles && lista.length > visibles;
      const mostradas = corta && !todos ? filas.slice(0, visibles) : filas;
      const art = femenino ? "las" : "los";
      const textoMas = todos ? `Ver solo ${femenino ? "las primeras" : "los primeros"} ${visibles}` : `Ver ${art} ${PD.formato(lista.length)} ${grupos}`.trim();

      cuerpo.innerHTML = `
        ${espejo ? `<div class="pd-lrank__ejes"><span class="pd-lrank__orden" role="group" aria-label="Ordenar por">${["falta", "sobra"].map((est) => {
          const act = orden === est;
          const r = (espejo[est === "falta" ? "rotuloFalta" : "rotuloSobra"] || (est === "falta" ? "Subinventario" : "Sobreinventario"));
          return `<button type="button" class="pd-lrank__ob is-${est === "falta" ? "izq" : "der"}" data-orden="${est}" aria-pressed="${act}" title="${act ? "Ordenado" : "Ordenar"} por ${esc(r.toLowerCase())}">${est === "falta" ? ico("arrow-left") : ""}${esc(r)}${est === "sobra" ? ico("arrow-right") : ""}</button>`;
        }).join("")}</span></div>` : ""}
        <ol class="pd-lrank__lista">${mostradas.join("")}</ol>
        ${corta ? `<button type="button" class="pd-lrank__mas" aria-expanded="${todos}">${esc(textoMas)}${ico(todos ? "chevron-up" : "chevron-down")}</button>` : ""}`;
      cuerpo._lista = lista;
      PD.icons();
    };
    const claseFila = (it, hayDet) => {
      const abrible = plegado && hayDet;
      return `pd-lrank__it${abrible ? " is-abrible" : ""}${abrible && !abiertas.has(it.id) ? " is-cerrada" : ""}`;
    };

    /* ---------- Clics ---------- */
    cuerpo.addEventListener("click", (e) => {
      const hijo = e.target.closest(".pd-lrank__det button");
      if (hijo) {
        const it = cuerpo._lista[hijo.dataset.i];
        const est = hijo.dataset.est;
        const hijos = espejo ? it[est].hijos : it.hijos;
        onHijo && onHijo(hijos[hijo.dataset.k], it, est);
        return;
      }
      if (e.target.closest(".pd-lrank__mas")) { todos = !todos; pintar(); cuerpo.querySelector(".pd-lrank__mas")?.focus(); return; }
      const ob = e.target.closest(".pd-lrank__ob");
      if (ob) {
        orden = ob.dataset.orden;
        if (espejo.onOrden) espejo.onOrden(orden);
        else items = items.slice().sort((a, b) => (+cifra(b[orden]) || 0) - (+cifra(a[orden]) || 0));
        pintar();
        cuerpo.querySelector(`.pd-lrank__ob[data-orden="${orden}"]`)?.focus();
        return;
      }
      const li = e.target.closest(".pd-lrank__it.is-abrible");
      if (li) {
        const it = cuerpo._lista[li.dataset.i];
        abiertas.has(it.id) ? abiertas.delete(it.id) : abiertas.add(it.id);
        const desdeBoton = !!e.target.closest(".pd-lrank__abrir");
        pintar();
        if (desdeBoton) cuerpo.querySelector(`.pd-lrank__it[data-i="${li.dataset.i}"] .pd-lrank__abrir`)?.focus();
      }
    });

    // Si el orden inicial del espejo no viene dado por quien lo usa, se ordena por el lado activo
    if (espejo && !espejo.onOrden && espejo.ordenar !== false) items.sort((a, b) => (+cifra(b[orden]) || 0) - (+cifra(a[orden]) || 0));
    pintar();
    montar(destino, card);
    return {
      el: card,
      actualizar(nuevos = []) {
        items = nuevos.slice();
        if (espejo && !espejo.onOrden && espejo.ordenar !== false) items.sort((a, b) => (+cifra(b[orden]) || 0) - (+cifra(a[orden]) || 0));
        pintar();
      },
    };
  };
})();

/* ===== Mapa de calor (componentes/mapa-calor) ===== */
/* Mapa de calor (design system: MapaCalor): renglones (categorías o productos) × columnas (CEDIS) en el Panel de
   Grafica. Quien lo usa aporta las celdas ya calculadas (tono, intensidad 0–1, cifra, nota y tooltip); el componente
   pinta el fondo con color-mix sobre status-error-fill o status-warning-fill (18 % a 100 %), el renglón Total y la
   columna final, resalta las 3 sumas y las 3 notas más altas, el tooltip, el paginador de Tabla y las acciones
   (Segmentados con rótulo, Exportar y pantalla completa). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Fondo de una celda o muestra de leyenda según su tono e intensidad. */
  const fondo = (tono, intensidad) => {
    const mezcla = (token, i) => `color-mix(in srgb, var(--${token}) ${Math.round(18 + 82 * Math.min(1, Math.max(0, +i || 0)))}%, var(--white))`;
    if (tono === "error") return mezcla("status-error-fill", intensidad ?? 1);
    if (tono === "warning") return intensidad === undefined || intensidad === null ? "var(--status-warning-bg)" : mezcla("status-warning-fill", intensidad);
    if (tono === "warning-claro") return "var(--status-warning-bg)";
    if (tono === "neutro") return "var(--surface)";
    return "transparent";
  };
  PD.fondoMapaCalor = fondo;

  /** Cifra de un texto ya formateado ("9,518", "12 %", "$1,200") para elegir las más altas. */
  const numero = (t) => {
    if (typeof t === "number") return t;
    const n = parseFloat(String(t ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(n) ? n : null;
  };
  /** Índices de los n valores más altos (sin contar vacíos). */
  const masAltos = (valores, n) => new Set(valores.map((v, i) => [numero(v), i]).filter(([v]) => v !== null && v > 0)
    .sort((a, b) => b[0] - a[0]).slice(0, n).map(([, i]) => i));

  /** Mapa de calor en un Panel.
      columnas: ["CEDIS-MTY", …] (con su ID: con muchas columnas no caben nombres).
      filas: [{ etiqueta, nombre?, id? (true: la etiqueta es un SKU y va en font-mono), celdas: [{ tono: "error" | "warning" |
        "warning-claro" | "neutro" | "vacio", intensidad (0–1), texto ("1,815"), nota ("11 %"), tip (texto o [líneas]),
        tipTitulo? }], extra ("9,518"), extraNota ("9 %"), onClick?(fila), etiquetaClick? ("Ver productos de Lácteos") }].
      total: { celdas: [{ texto, nota }], extra, extraNota } → renglón Total al pie (sumas sin fondo).
      Opciones: titulo, subtitulo, ayuda (texto del ⓘ), nombreFilas ("Categoría"), extraTitulo ("A suministrar"),
        leyenda: [{ tono, intensidad, texto }], resaltado: "error" (subabasto) | "warning" (sobreabasto),
        resaltar (3: cifras y notas más altas de las sumas; 0 para no resaltar; destacada / notaDestacada en la celda o
        extraDestacada / extraNotaDestacada en la fila mandan), altoCelda (38 con notas, 28 sin), porPagina (20),
        controles: [{ rotulo, opciones: [{ valor, texto }], activa, onCambio(valor) }] → Segmentados "Medir" y "Ver por",
        exportar: [{ etiqueta, detalle, icono, onClick }] (MenuExportar; true → solo CSV con una columna por columna),
        pantallaCompleta (true), pie (texto), vacio: { titulo, texto }.
      Regresa { el, actualizar(datos) }: datos cambia cualquiera de las opciones de arriba (filas, total, titulo…). */
  PD.mapaCalor = (destino, opciones = {}) => {
    let o = { nombreFilas: "Categoría", resaltado: "error", resaltar: 3, porPagina: 20, pantallaCompleta: true, filas: [], columnas: [], leyenda: [], ...opciones };
    let pagina = 1;

    const card = html(`
      <div class="pd-card pd-mcalor">
        <div class="pd-card__head pd-card__head--split">
          <div class="pd-mcalor__tit"><h3 class="pd-card__title"><span data-titulo></span></h3><p class="pd-chart__sub" data-sub></p></div>
          <div class="pd-mcalor__acc"><div class="pd-mcalor__ctl" data-ctl></div><span data-exportar hidden></span><span data-completa hidden></span></div>
        </div>
        <div class="pd-mcalor__cuerpo" data-cuerpo></div>
        <div class="pd-mcalor__pie" data-pie hidden></div>
      </div>`);
    const cuerpo = card.querySelector("[data-cuerpo]");

    /* ---------- Encabezado (se arma una vez; título, subtítulo y controles se repintan) ---------- */
    const titulo = card.querySelector("[data-titulo]");
    const h3 = card.querySelector(".pd-card__title");
    let ayudaBtn = null;
    const pintarEncabezado = () => {
      titulo.textContent = o.titulo || "";
      card.querySelector("[data-sub]").textContent = o.subtitulo || "";
      if (o.ayuda && !ayudaBtn) {
        ayudaBtn = html(`<button type="button" class="pd-mcalor__ayuda" aria-haspopup="dialog" aria-expanded="false">${ico("info")}</button>`);
        h3.appendChild(ayudaBtn);
        if (PD.conPopover) PD.conPopover(ayudaBtn, () => html(`<p class="pd-mcalor__ayuda-texto">${esc(o.ayuda)}</p>`), { ancho: 300 });
      }
      if (ayudaBtn) { ayudaBtn.hidden = !o.ayuda; ayudaBtn.setAttribute("aria-label", `Qué muestra ${o.titulo || "el mapa"}`); }

      const ctl = card.querySelector("[data-ctl]");
      ctl.innerHTML = (o.controles || []).map((c, k) => `
        <div class="pd-mcalor__rot">${c.rotulo ? `<span aria-hidden="true">${esc(c.rotulo)}</span>` : ""}
          <div class="pd-seg" role="group" aria-label="${esc(c.rotulo || "")}" data-k="${k}">${(c.opciones || []).map((op) => {
            const act = op.valor === (c.activa ?? c.opciones[0]?.valor);
            return `<button type="button" data-v="${esc(op.valor)}" class="${act ? "is-active" : ""}" aria-pressed="${act}">${esc(op.texto)}</button>`;
          }).join("")}</div></div>`).join("");
      ctl.querySelectorAll(".pd-seg").forEach((seg) => seg.addEventListener("pd:seg", (e) => {
        const c = o.controles[seg.dataset.k];
        c.activa = e.detail.valor;
        c.onCambio && c.onCambio(e.detail.valor);
      }));
    };

    // Exportar (MenuExportar) y pantalla completa
    const csv = () => {
      const cel = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const filas = [...o.filas, ...(o.total ? [{ etiqueta: "Total", ...o.total }] : [])];
      const txt = [
        [o.nombreFilas, ...o.columnas, ...(o.extraTitulo ? [o.extraTitulo] : [])].map(cel).join(","),
        ...filas.map((f) => [f.etiqueta, ...(f.celdas || []).map((c) => (c.tono === "vacio" ? "" : c.texto ?? "")), ...(o.extraTitulo ? [f.extra ?? ""] : [])].map(cel).join(",")),
      ].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/csv;charset=utf-8" }));
      a.download = `${(o.titulo || "mapa-de-calor").toLowerCase().replace(/\s+/g, "-")}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    if (o.exportar && PD.menuExportar) {
      const ops = Array.isArray(o.exportar) ? o.exportar
        : [{ etiqueta: "CSV", detalle: "Una columna por cada columna del mapa", icono: "file-spreadsheet", onClick: csv }];
      const hueco = card.querySelector("[data-exportar]");
      hueco.hidden = false;
      PD.menuExportar(hueco, { opciones: ops });
    }
    if (o.pantallaCompleta && card.requestFullscreen) {
      const hueco = card.querySelector("[data-completa]");
      hueco.hidden = false;
      const btn = html(`<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm pd-btn--icon" aria-label="Ver a pantalla completa" title="Ver a pantalla completa">${ico("maximize-2")}</button>`);
      hueco.appendChild(btn);
      btn.addEventListener("click", () => (document.fullscreenElement === card ? document.exitFullscreen() : card.requestFullscreen()));
      document.addEventListener("fullscreenchange", () => {
        const dentro = document.fullscreenElement === card;
        const t = dentro ? "Salir de pantalla completa" : "Ver a pantalla completa";
        btn.setAttribute("aria-label", t); btn.title = t;
        btn.innerHTML = ico(dentro ? "minimize-2" : "maximize-2");
        PD.icons();
      });
    }

    /* ---------- Tooltip ---------- */
    let tip = null;
    const ocultarTip = () => { if (tip) { tip.remove(); tip = null; } };
    const mostrarTip = (td) => {
      ocultarTip();
      const contenido = td._pdTip;
      if (!contenido) return;
      tip = html(`<div class="pd-mcalor__tip" role="tooltip"></div>`);
      tip.innerHTML = contenido;
      cuerpo.appendChild(tip);
      const caja = cuerpo.getBoundingClientRect();
      const r = td.getBoundingClientRect();
      const abajo = r.top - caja.top < tip.offsetHeight + 8;
      tip.classList.toggle("is-abajo", abajo);
      // Centrado en la celda, sin salirse de la tarjeta
      const medio = tip.offsetWidth / 2;
      tip.style.left = `${Math.max(medio + 4, Math.min(r.left - caja.left + r.width / 2, caja.width - medio - 4))}px`;
      tip.style.top = `${abajo ? r.bottom - caja.top + 6 : r.top - caja.top - 6}px`;
    };
    cuerpo.addEventListener("mouseover", (e) => { const td = e.target.closest(".pd-mcalor__celda"); if (td && td._pdTip) mostrarTip(td); });
    cuerpo.addEventListener("mouseout", (e) => { const td = e.target.closest(".pd-mcalor__celda"); if (td && !td.contains(e.relatedTarget)) ocultarTip(); });
    cuerpo.addEventListener("focusin", (e) => { const td = e.target.closest(".pd-mcalor__celda"); if (td) mostrarTip(td); });
    cuerpo.addEventListener("focusout", ocultarTip);
    cuerpo.addEventListener("scroll", ocultarTip, true);

    /* ---------- Cuerpo ---------- */
    const rotulo = (f, esTotal) => {
      const cont = f.nombre
        ? `<span class="pd-mcalor__nombre">${esc(f.nombre)}</span><span class="pd-mcalor__id">${esc(f.etiqueta)}</span>`
        : esc(esTotal ? "Total" : f.etiqueta);
      const cls = `pd-mcalor__fila${f.id && !f.nombre ? " is-id" : ""}`;
      if (f.onClick && !esTotal) return `<th scope="row" class="${cls}"><button type="button" aria-label="${esc(f.etiquetaClick || f.etiqueta)}">${cont}</button></th>`;
      return `<th scope="row" class="${cls}">${cont}</th>`;
    };
    const tipHtml = (f, c, j) => {
      if (c.tono === "vacio" || c.tip === null || c.tip === false) return "";
      const lineas = c.tip === undefined ? [] : Array.isArray(c.tip) ? c.tip : String(c.tip).split("\n");
      const tit = c.tipTitulo ?? `${f.nombre ? `${f.nombre} (${f.etiqueta})` : f.etiqueta} · ${o.columnas[j] ?? ""}`;
      return `<b>${esc(tit)}</b>${lineas.map(esc).join("<br>")}`;
    };

    const pintar = () => {
      ocultarTip();
      const filas = o.filas || [];
      if (!filas.length) {
        cuerpo.innerHTML = PD.graficaVaciaHtml
          ? PD.graficaVaciaHtml({ icono: "grid-3x3", ...(o.vacio || {}) })
          : `<p class="pd-mcalor__pie">${esc(o.vacio?.titulo || "Sin datos")}</p>`;
        PD.icons();
        return;
      }
      const conNotas = [...filas, ...(o.total ? [o.total] : [])].some((f) => (f.celdas || []).some((c) => c.nota));
      const alto = o.altoCelda || (conNotas ? 38 : 28);
      const porPagina = +o.porPagina || 0;
      const paginas = porPagina ? Math.max(1, Math.ceil(filas.length / porPagina)) : 1;
      pagina = Math.min(pagina, paginas);
      const ini = porPagina ? (pagina - 1) * porPagina : 0;
      const visibles = porPagina ? filas.slice(ini, ini + porPagina) : filas;
      const n = +o.resaltar || 0;

      // Resaltado de las sumas: columna final (todas las filas) y renglón Total
      const extraDest = masAltos(filas.map((f) => f.extra), n);
      const extraNotaDest = masAltos(filas.map((f) => f.extraNota), n);
      const tot = o.total;
      const totDest = tot ? masAltos((tot.celdas || []).map((c) => c.texto), n) : new Set();
      const totNotaDest = tot ? masAltos((tot.celdas || []).map((c) => c.nota), n) : new Set();
      const dest = (explicito, auto) => (explicito ?? auto ? " is-dest" : "");

      const celda = (f, c, j, esTotal) => {
        if (esTotal) {
          return `<td class="pd-mcalor__celda is-plano${dest(c.destacada, totDest.has(j))}">${esc(c.texto ?? "")}${c.nota ? `<span class="pd-mcalor__nota${dest(c.notaDestacada, totNotaDest.has(j))}">${esc(c.nota)}</span>` : ""}</td>`;
        }
        if (c.tono === "vacio") {
          return `<td class="pd-mcalor__celda is-vacio" title="${esc(`${f.etiqueta} · ${o.columnas[j] ?? ""}: sin combinación`)}"></td>`;
        }
        if (c.tono === "plano") {
          return `<td class="pd-mcalor__celda is-plano${dest(c.destacada, false)}">${esc(c.texto ?? "")}${c.nota ? `<span class="pd-mcalor__nota${dest(c.notaDestacada, false)}">${esc(c.nota)}</span>` : ""}</td>`;
        }
        return `<td class="pd-mcalor__celda is-${esc(c.tono || "neutro")}" tabindex="0" data-j="${j}" style="background:${fondo(c.tono, c.intensidad)}">${esc(c.texto ?? "")}${c.nota ? `<span class="pd-mcalor__nota">${esc(c.nota)}</span>` : ""}</td>`;
      };
      const extra = (f, i, esTotal) => {
        if (!o.extraTitulo) return "";
        const vacia = f.extra === undefined || f.extra === null || f.extra === "" || numero(f.extra) === 0;
        const d = esTotal ? dest(f.extraDestacada, false) : dest(f.extraDestacada, extraDest.has(i));
        const dn = esTotal ? dest(f.extraNotaDestacada, false) : dest(f.extraNotaDestacada, extraNotaDest.has(i));
        return `<td class="pd-mcalor__extra${vacia ? "" : d}">${vacia ? "—" : esc(f.extra)}${f.extraNota && !vacia ? `<span class="pd-mcalor__nota${dn}">${esc(f.extraNota)}</span>` : ""}</td>`;
      };

      const leyenda = (o.leyenda || []).map((m) => `<span class="pd-legend__item"><span class="pd-mcalor__muestra${m.tono === "vacio" ? " is-vacio" : ""}" style="background:${fondo(m.tono, m.intensidad)}"></span>${esc(m.texto)}</span>`).join("");
      cuerpo.innerHTML = `
        ${leyenda ? `<div class="pd-legend">${leyenda}</div>` : ""}
        <div class="pd-mcalor__scroll">
          <table class="pd-mcalor__tabla" style="--alto:${alto}px">
            <thead><tr><th scope="col" class="pd-mcalor__fila">${esc(o.nombreFilas)}</th>${o.columnas.map((c) => `<th scope="col" title="${esc(c)}">${esc(c)}</th>`).join("")}${o.extraTitulo ? `<th scope="col" class="pd-mcalor__extra">${esc(o.extraTitulo)}</th>` : ""}</tr></thead>
            <tbody>
              ${visibles.map((f, k) => `<tr data-i="${ini + k}">${rotulo(f)}${(f.celdas || []).map((c, j) => celda(f, c, j)).join("")}${extra(f, ini + k)}</tr>`).join("")}
              ${tot && pagina === paginas ? `<tr class="pd-mcalor__total">${rotulo({ etiqueta: "Total" }, true)}${(tot.celdas || []).map((c, j) => celda(tot, c, j, true)).join("")}${extra(tot, -1, true)}</tr>` : ""}
            </tbody>
          </table>
        </div>
        ${paginas > 1 ? `<div class="pd-pager"><span>${PD.formato(ini + 1)}–${PD.formato(ini + visibles.length)} de ${PD.formato(filas.length)}</span><div class="pd-pager__btns">${botonesPagina(paginas)}</div></div>` : ""}`;

      // Tooltip y clic en el rótulo
      cuerpo.querySelectorAll("tbody tr[data-i]").forEach((tr) => {
        const f = filas[tr.dataset.i];
        tr.querySelectorAll("td[data-j]").forEach((td) => { td._pdTip = tipHtml(f, f.celdas[td.dataset.j], +td.dataset.j); });
        const b = tr.querySelector(".pd-mcalor__fila button");
        if (b) b.addEventListener("click", () => f.onClick(f));
      });
      PD.icons();
    };

    // Botones de página como en Tabla: primera, vecinas y última, con "…"
    const botonesPagina = (paginas) => {
      const nums = [...new Set([1, pagina - 1, pagina, pagina + 1, paginas])].filter((x) => x >= 1 && x <= paginas).sort((a, b) => a - b);
      let b = `<button type="button" data-p="${pagina - 1}" ${pagina === 1 ? "disabled" : ""} aria-label="Anterior">${ico("chevron-left")}</button>`;
      nums.forEach((x, k) => {
        if (k && x - nums[k - 1] > 1) b += `<span>…</span>`;
        b += `<button type="button" data-p="${x}" class="${x === pagina ? "is-active" : ""}" ${x === pagina ? 'aria-current="page"' : ""}>${x}</button>`;
      });
      return b + `<button type="button" data-p="${pagina + 1}" ${pagina === paginas ? "disabled" : ""} aria-label="Siguiente">${ico("chevron-right")}</button>`;
    };
    cuerpo.addEventListener("click", (e) => {
      const b = e.target.closest(".pd-pager button[data-p]");
      if (b && !b.disabled) { pagina = Number(b.dataset.p); pintar(); }
    });

    const pintarPie = () => {
      const pie = card.querySelector("[data-pie]");
      pie.hidden = !o.pie;
      pie.textContent = o.pie || "";
    };

    card.classList.toggle("pd-mcalor--warning", o.resaltado === "warning");
    pintarEncabezado();
    pintar();
    pintarPie();
    montar(destino, card);

    return {
      el: card,
      actualizar(datos = {}) {
        if (datos.filas && datos.filas !== o.filas) pagina = 1;
        o = { ...o, ...datos };
        card.classList.toggle("pd-mcalor--warning", o.resaltado === "warning");
        pintarEncabezado();
        PD.init(card.querySelector("[data-ctl]"));
        pintar();
        pintarPie();
      },
    };
  };
})();

/* ===== Posición en un rango (componentes/posicion-rango) ===== */
/* Posición en un rango (design system: PosicionRango): PD.posicionRango(destino, opciones). Dice dónde está un valor
   (inventario, días de cobertura, precio) respecto a su mínimo y máximo, con lo que falta o sobra pintado, el valor
   que quedaría después de una acción (opcional) y el reparto de sus partes por estatus (opcional).
   Debajo del mínimo es status-error y arriba del máximo status-warning. Va dentro de un Panel, que lleva el título,
   el Estado escrito y el pie. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  const ETIQUETA_REPARTO = { error: "Debajo del mínimo", ok: "Dentro del rango", warning: "Arriba del máximo" };
  const pct1 = (v) => `${v.toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  const num = (v) => (Number.isFinite(+v) ? +v : 0);

  /** Escala de la regla: por omisión de 0 a 6 % después del valor más alto; ajustada, desde un poco antes del más
      bajo (12 % del recorrido, redondeado hacia abajo a una cifra cerrada). */
  const escala = (valores, ajustar) => {
    const alto = Math.max(...valores, 0);
    const bajo = Math.min(...valores);
    let desde = 0;
    if (ajustar && bajo > 0) {
      const margen = (alto - bajo || bajo) * 0.12;
      const paso = Math.pow(10, Math.floor(Math.log10(margen || 1)));
      desde = Math.max(0, Math.floor((bajo - margen) / paso) * paso);
    }
    let hasta = alto + (alto - desde) * 0.06;
    if (hasta <= desde) hasta = desde + 1;
    return { desde, hasta };
  };

  /** valor: el valor real. minimo, maximo: el rango. rotulo: el del rombo real ("Hoy", "Real").
      despues: { valor, rotulo = "Después" } (opcional): segundo rombo, hueco, con línea punteada desde el real.
      ajustar: la regla empieza un poco antes del valor más bajo en lugar de 0 (dilo en el pie del Panel).
      reparto: [{ estado: "error" | "ok" | "warning", n, etiqueta?, detalle? }] (opcional), en el orden de la regla;
      rotuloReparto: qué se cuenta ("146 productos de CEDIS-GDL por estatus").
      formato: tipo de PD.formato ("num", "moneda"…) o función (v) => texto.
      Regresa { el, actualizar(datos) }; datos lleva las mismas opciones (lo que no venga se conserva). */
  PD.posicionRango = (destino, opciones = {}) => {
    let o = { rotulo: "Hoy", formato: "num", ajustar: false, ...opciones };

    const el = html(`
      <div class="pd-rango">
        <div class="pd-rango__regla" role="img">
          <span class="pd-rango__pista"></span>
          <span class="pd-rango__franja"></span>
          <span class="pd-rango__fuera" hidden></span>
          <span class="pd-rango__flecha" hidden></span>
          <span class="pd-rango__punta" hidden></span>
          <span class="pd-rango__et pd-rango__et--abajo" data-min></span>
          <span class="pd-rango__et pd-rango__et--abajo pd-rango__et--fin" data-max></span>
          <span class="pd-rango__valor" data-despues hidden><span class="pd-rango__rombo pd-rango__rombo--hueco"></span><span class="pd-rango__et pd-rango__et--arriba"></span></span>
          <span class="pd-rango__valor" data-real><span class="pd-rango__rombo"></span><span class="pd-rango__et pd-rango__et--arriba"></span></span>
          <span class="pd-rango__inicio"></span>
        </div>
        <div class="pd-rango__reparto" hidden>
          <p class="pd-rango__rotulo"></p>
          <div class="pd-rango__apilada" aria-hidden="true"></div>
          <ul class="pd-rango__leyenda"></ul>
        </div>
      </div>`);
    const $ = (s) => el.querySelector(s);
    const regla = $(".pd-rango__regla");
    const franja = $(".pd-rango__franja");
    const fuera = $(".pd-rango__fuera");
    const flecha = $(".pd-rango__flecha");
    const punta = $(".pd-rango__punta");
    const etMin = $("[data-min]");
    const etMax = $("[data-max]");
    const real = $("[data-real]");
    const desp = $("[data-despues]");
    const inicio = $(".pd-rango__inicio");
    const reparto = $(".pd-rango__reparto");

    // Si la etiqueta del mínimo toparía con la del inicio, empieza en su borde (se calcula con la posición final,
    // no con la que tiene a media transición)
    let xMin = 0;
    const acomodarMin = () => {
      if (!el.isConnected) return;
      const izq = (regla.clientWidth * xMin) / 100 - etMin.offsetWidth / 2;
      etMin.classList.toggle("pd-rango__et--ini", izq < inicio.offsetWidth + 8);
    };

    const pintar = () => {
      const fmt = (v) => esc(PD.formato(v, o.formato));
      const v = num(o.valor), min = num(o.minimo), max = num(o.maximo);
      const d = o.despues && o.despues.valor !== undefined && o.despues.valor !== null ? { rotulo: "Después", ...o.despues, valor: num(o.despues.valor) } : null;
      const { desde, hasta } = escala([v, min, max, ...(d ? [d.valor] : [])], !!o.ajustar);
      const x = (n) => Math.max(0, Math.min(100, ((n - desde) / (hasta - desde)) * 100));
      const pc = (n) => `${x(n).toFixed(2)}%`;

      franja.style.left = pc(min);
      franja.style.width = `${(x(max) - x(min)).toFixed(2)}%`;

      const lado = v < min ? "bajo" : v > max ? "sobre" : "";
      fuera.hidden = !lado;
      if (lado) {
        fuera.className = `pd-rango__fuera pd-rango__fuera--${lado}`;
        const [a, b] = lado === "bajo" ? [x(v), x(min)] : [x(max), x(v)];
        fuera.style.left = `${a.toFixed(2)}%`;
        fuera.style.width = `${(b - a).toFixed(2)}%`;
      }

      etMin.innerHTML = `<b>Mín.</b> ${fmt(min)}`;
      etMax.innerHTML = `<b>Máx.</b> ${fmt(max)}`;
      etMin.style.left = pc(min);
      xMin = x(min);
      etMax.style.left = pc(max);
      inicio.textContent = desde > 0 ? PD.formato(desde, o.formato) : "0";

      // Rombos y sus etiquetas: con uno, la etiqueta termina en el rombo; con dos, cada una sale hacia afuera
      const etReal = real.querySelector(".pd-rango__et");
      const etDesp = desp.querySelector(".pd-rango__et");
      real.style.left = pc(v);
      etReal.innerHTML = `<b>${esc(o.rotulo)}</b> ${fmt(v)}`;
      desp.hidden = flecha.hidden = punta.hidden = !d;
      let aire = false;
      if (d) {
        const izq = d.valor < v; // "Después" queda a la izquierda del real
        desp.style.left = pc(d.valor);
        etDesp.innerHTML = `<b>${esc(d.rotulo)}</b> ${fmt(d.valor)}`;
        etReal.classList.toggle("pd-rango__et--der", izq);
        etDesp.classList.toggle("pd-rango__et--der", !izq);
        const [a, b] = izq ? [x(d.valor), x(v)] : [x(v), x(d.valor)];
        flecha.style.left = `${a.toFixed(2)}%`;
        flecha.style.width = `${(b - a).toFixed(2)}%`;
        punta.classList.toggle("pd-rango__punta--der", !izq);
        punta.style.left = izq ? `calc(${pc(d.valor)} + 11px)` : `calc(${pc(d.valor)} - 17px)`;
        aire = true;
      } else {
        // Muy cerca del inicio no cabe a la izquierda: sale a la derecha
        const der = x(v) < 12;
        etReal.classList.toggle("pd-rango__et--der", der);
        aire = der && x(v) > 80;
      }
      regla.classList.toggle("pd-rango__regla--aire", aire);

      const estado = v < min ? `faltan ${PD.formato(min - v, o.formato)} para el mínimo`
        : v > max ? `${PD.formato(v - max, o.formato)} arriba del máximo` : "dentro del rango";
      const estadoD = v < min ? "debajo del mínimo" : v > max ? "arriba del máximo" : "dentro del rango";
      regla.setAttribute("aria-label", [
        `${o.rotulo} ${PD.formato(v, o.formato)}`,
        d && `${String(d.rotulo).toLowerCase()} ${PD.formato(d.valor, o.formato)}`,
        `mínimo ${PD.formato(min, o.formato)}`,
        `máximo ${PD.formato(max, o.formato)}`,
        d ? `${String(o.rotulo).toLowerCase()} está ${estadoD}` : estado,
      ].filter(Boolean).join("; "));

      // Reparto por estatus
      const partes = (o.reparto || []).map((t) => ({ ...t, estado: t.estado || t.tono, n: num(t.n) }))
        .filter((t) => ETIQUETA_REPARTO[t.estado]);
      reparto.hidden = !partes.length;
      if (partes.length) {
        const total = partes.reduce((s, t) => s + t.n, 0) || 1;
        reparto.querySelector(".pd-rango__rotulo").textContent = o.rotuloReparto || "";
        reparto.querySelector(".pd-rango__rotulo").hidden = !o.rotuloReparto;
        reparto.querySelector(".pd-rango__apilada").innerHTML = partes.filter((t) => t.n > 0)
          .map((t) => `<span class="pd-rango__tramo--${t.estado}" style="flex:${t.n}"></span>`).join("");
        reparto.querySelector(".pd-rango__leyenda").innerHTML = partes.map((t) => `<li>
          <span class="pd-rango__punto pd-rango__tramo--${t.estado}" aria-hidden="true"></span>${esc(t.etiqueta || ETIQUETA_REPARTO[t.estado])}
          <b>${esc(PD.formato(t.n))}</b> (${pct1((t.n / total) * 100)})${t.detalle ? ` · ${esc(t.detalle)}` : ""}</li>`).join("");
      }
      acomodarMin();
    };

    pintar();
    montar(destino, el);
    acomodarMin();
    if (window.ResizeObserver) new ResizeObserver(acomodarMin).observe(regla);
    return { el, actualizar(datos = {}) { o = { ...o, ...datos }; pintar(); } };
  };
})();

/* ===== Distribución contra la política (componentes/distribucion-politica) ===== */
/* Distribución contra la política (design system: DistribucionPolitica): PD.distribucionPolitica(destino, opciones).
   Cómo se reparten muchas combinaciones (producto × CEDIS, producto × sucursal) respecto a su propio mínimo y máximo:
   un renglón por grupo y un punto por combinación sobre una regla por tramos fija, igual en todas las pantallas:
   subabasto 25 % (0 al mínimo, status-error), adecuado 30 % (mínimo al máximo, status-ok) y sobreabasto 45 %
   (máximo a 3 × máximo, status-warning). Va dentro de un Panel, que lleva el título, las acciones y el pie. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const TRAMO_SUB = 0.25;
  const TRAMO_ADECUADO = 0.3;
  const TOPE = 3;
  const TRAMOS = [
    { k: "error", texto: "Subabasto", corto: "Sub", icono: "circle-alert", ancho: TRAMO_SUB },
    { k: "ok", texto: "Adecuado", corto: "Ade", icono: "circle-check", ancho: TRAMO_ADECUADO },
    { k: "warning", texto: "Sobreabasto", corto: "Sob", icono: "package-plus", ancho: 1 - TRAMO_SUB - TRAMO_ADECUADO },
  ];
  const num = (v) => (Number.isFinite(+v) ? +v : 0);

  /** Posición de 0 a 1 en la regla por tramos y su tramo, con el mínimo y el máximo de la combinación. */
  const posicion = (valor, minimo, maximo) => {
    if (valor < minimo) return { x: (minimo > 0 ? Math.max(0, valor) / minimo : 0) * TRAMO_SUB, k: "error" };
    if (valor <= maximo) return { x: TRAMO_SUB + (maximo > minimo ? (valor - minimo) / (maximo - minimo) : 0.5) * TRAMO_ADECUADO, k: "ok" };
    const sobre = maximo > 0 ? Math.min(1, (valor / maximo - 1) / (TOPE - 1)) : 1;
    return { x: TRAMO_SUB + TRAMO_ADECUADO + sobre * (1 - TRAMO_SUB - TRAMO_ADECUADO), k: "warning" };
  };

  /** Desfase vertical fijo por clave (0 a 1): el dibujo no cambia al volver a pintar ni al filtrar. */
  const desfase = (clave) => {
    let h = 2166136261;
    const s = String(clave);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return ((h >>> 0) % 1000) / 1000;
  };

  /** grupos: [{ id, nombre?, combinaciones: [{ id, valor, minimo, maximo, tooltip? }] }], ya ordenados.
        id del grupo: lo que se lee en el renglón ("CEDIS-MTY"); nombre: si el id es una clave, su nombre (opcional, con IdNombre).
        id de la combinación: su clave ("SKU-1030 · CEDIS-MTY"); de ahí salen la altura del punto y el título del tooltip.
      columna: nombre de la columna de renglones ("CEDIS", "Categoría"). esId: los renglones son IDs (font-mono);
      false para categorías (font-text). unidad: la de las cifras del tooltip ("piezas"). formato: de PD.formato.
      alClicGrupo(id, grupo) (opcional): el nombre del renglón se vuelve botón; etiquetaClic(id) para su aria-label
      (por omisión "Filtrar a <id>"). tooltip(comb, grupo, tramo) (opcional) → texto o { titulo, lineas: [] };
      una combinación también puede traer su tooltip. Regresa { el, actualizar(datos) }. */
  PD.distribucionPolitica = (destino, opciones = {}) => {
    let o = { columna: "CEDIS", esId: true, unidad: "piezas", formato: "num", grupos: [], ...opciones };

    const el = html(`<div class="pd-distpol"><div class="pd-distpol__caja"></div><div class="pd-distpol__tip" role="tooltip" hidden></div></div>`);
    const caja = el.querySelector(".pd-distpol__caja");
    const tip = el.querySelector(".pd-distpol__tip");
    let puntos = []; // [{ comb, grupo, k, primero }] por índice del punto

    const tipPorOmision = (c, g, k) => {
      const f = (v) => PD.formato(v, o.formato);
      const u = o.unidad ? ` ${o.unidad}` : "";
      const v = num(c.valor), min = num(c.minimo), max = num(c.maximo);
      const estado = k === "error" ? `Subabasto: suministrar ${f(Math.max(0, max - v))}${u}`
        : k === "warning" ? `Sobreabasto: ${f(v - max)}${u} arriba del máximo`
          : "Adecuado: dentro de su mínimo y máximo";
      return { titulo: c.id ?? "", lineas: [`Real ${f(v)} · mín. ${f(min)} · máx. ${f(max)}${u}`, estado] };
    };
    const contenidoTip = ({ comb, grupo, k }) => {
      const t = comb.tooltip ?? (o.tooltip ? o.tooltip(comb, grupo, k) : tipPorOmision(comb, grupo, k));
      if (t && typeof t === "object") return `<b>${esc(t.titulo)}</b>${(t.lineas || []).map((l) => `<span>${esc(l)}</span>`).join("")}`;
      return String(t ?? "").split("\n").map((l, i) => (i ? `<span>${esc(l)}</span>` : `<b>${esc(l)}</b>`)).join("");
    };

    const nombre = (g) => {
      const texto = g.nombre && PD.idNombre ? PD.idNombre(g.id, g.nombre) : esc(g.id);
      const clase = `pd-distpol__nom${o.esId ? "" : " pd-distpol__nom--texto"}`;
      if (!o.alClicGrupo) return `<span class="${clase}"${o.esId ? "" : ` title="${esc(g.id)}"`}>${texto}</span>`;
      const aria = o.etiquetaClic ? o.etiquetaClic(g.id) : `Filtrar a ${g.id}`;
      return `<span class="${clase}"><button type="button" data-grupo="${esc(g.id)}" aria-label="${esc(aria)}">${texto}</button></span>`;
    };

    const pintar = () => {
      ocultar();
      puntos = [];
      const grupos = o.grupos || [];
      if (!grupos.length) {
        caja.innerHTML = PD.vacioHtml ? PD.vacioHtml({ variante: "grafica" }) : `<p class="pd-distpol__cnt">No se encontraron datos</p>`;
        PD.icons();
        return;
      }
      const encab = `<div class="pd-distpol__fila pd-distpol__encab">
        <span class="pd-distpol__nom">${esc(o.columna)}</span>
        <span class="pd-distpol__tramos">${TRAMOS.map((t) => `<span class="pd-distpol__c--${t.k}" style="width:${t.ancho * 100}%">${ico(t.icono, 'aria-hidden="true"')}${t.texto}</span>`).join("")}</span>
        <span class="pd-distpol__cnt">${TRAMOS.map((t) => `<b class="pd-distpol__c--${t.k}">${t.corto}</b>`).join(" · ")}</span>
      </div>`;
      const filas = grupos.map((g, gi) => {
        const c = { error: 0, ok: 0, warning: 0 };
        const pts = (g.combinaciones || []).map((comb) => {
          const p = posicion(num(comb.valor), num(comb.minimo), num(comb.maximo));
          c[p.k]++;
          const i = puntos.push({ comb, grupo: g, k: p.k, primero: gi === 0 }) - 1;
          const top = 12 + desfase(comb.id ?? i) * 76;
          return `<span class="pd-distpol__p pd-distpol__p--${p.k}" data-i="${i}" style="left:${(p.x * 100).toFixed(1)}%;top:${top.toFixed(0)}%"></span>`;
        }).join("");
        return `<div class="pd-distpol__fila">
          ${nombre(g)}
          <span class="pd-distpol__zona" role="img" aria-label="${esc(`${g.id}: ${c.error} en subabasto, ${c.ok} adecuadas, ${c.warning} en sobreabasto`)}">${TRAMOS.map((t) => `<i class="pd-distpol__fondo pd-distpol__fondo--${t.k}"></i>`).join("")}${pts}</span>
          <span class="pd-distpol__cnt">${TRAMOS.map((t) => `<b class="pd-distpol__c--${t.k}">${c[t.k]}</b>`).join(" · ")}</span>
        </div>`;
      }).join("");
      const eje = `<div class="pd-distpol__fila pd-distpol__eje" aria-hidden="true"><span></span>
        <span class="pd-distpol__marcas"><span style="left:0">0</span><span style="left:${TRAMO_SUB * 100}%">Mín.</span><span style="left:${(TRAMO_SUB + TRAMO_ADECUADO) * 100}%">Máx.</span><span style="left:100%">${TOPE}× máx.</span></span><span></span></div>`;
      caja.innerHTML = encab + filas + eje;
      PD.icons();
    };

    // Tooltip: uno por componente, fijo a la pantalla para que el desplazamiento lateral no lo corte
    let marcado = null;
    function ocultar() {
      if (marcado) marcado.classList.remove("is-sen");
      marcado = null;
      tip.hidden = true;
    }
    const mostrar = (p) => {
      const dato = puntos[+p.dataset.i];
      if (!dato) return;
      if (marcado) marcado.classList.remove("is-sen");
      marcado = p;
      p.classList.add("is-sen");
      tip.innerHTML = contenidoTip(dato);
      tip.hidden = false;
      const r = p.getBoundingClientRect();
      const w = tip.offsetWidth, h = tip.offsetHeight;
      const cx = Math.max(8 + w / 2, Math.min(window.innerWidth - 8 - w / 2, r.left + r.width / 2));
      tip.style.left = `${cx}px`;
      tip.style.top = `${dato.primero ? r.bottom + 8 : r.top - 8 - h}px`;
    };
    caja.addEventListener("mouseover", (e) => {
      const p = e.target.closest(".pd-distpol__p");
      if (p) mostrar(p); else ocultar();
    });
    el.addEventListener("mouseleave", ocultar);
    el.addEventListener("scroll", ocultar);
    window.addEventListener("scroll", ocultar, { passive: true });
    caja.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-grupo]");
      if (!b || !o.alClicGrupo) return;
      const g = (o.grupos || []).find((x) => String(x.id) === b.dataset.grupo);
      o.alClicGrupo(b.dataset.grupo, g);
    });

    pintar();
    montar(destino, el);
    return { el, actualizar(datos = {}) { o = { ...o, ...(Array.isArray(datos) ? { grupos: datos } : datos) }; pintar(); } };
  };
})();

/* ===== Pantalla de carga (componentes/cargando) ===== */
/* Pantalla de carga (design system: Carga, forma «Pantalla»): PD.loader.show(texto) / PD.loader.hide();
   en bloque (solo en su lugar): PD.cargaBloque(destino, { texto }).
   Blanca, bajo el Encabezado, con spinner navy de 40 px. El texto dice qué se carga ("Cargando el reabasto de la semana…").
   Con <div class="pd-loader" data-auto-hide="800"> se oculta sola. */
(function () {
  "use strict";
  const PD = window.PD;

  PD.loader = {
    // Solo la de página: las .pd-loader--contenido y .pd-loader--bloque van dentro de una sección.
    el: () => document.querySelector(".pd-loader:not(.pd-loader--contenido):not(.pd-loader--bloque)"),
    /** Muestra la carga de página (la crea si no existe). */
    show(texto = "Cargando…") {
      let el = this.el();
      if (!el) {
        el = PD.html(`<div class="pd-loader is-hidden" role="status" aria-live="polite"><div class="pd-spinner"></div><p></p></div>`);
        document.body.appendChild(el);
      }
      el.querySelector("p").textContent = texto;
      el.classList.remove("is-hidden");
    },
    hide() { const el = this.el(); el && el.classList.add("is-hidden"); },
  };

  /** Carga en bloque (design system: Carga, forma «Pantalla» con enBloque): en vez de tapar la pantalla ocupa solo su
      lugar, para lo que carga dentro de una página que ya se ve (una vista bajo pestañas, un cajón, un renglón abierto),
      donde tapar todo parece una recarga completa. Fondo transparente, spinner de 40 px y el texto de qué se carga.
      Regresa { el, quitar() }; quien lo usa llama quitar() al terminar y pone ahí su contenido. */
  PD.cargaBloque = (destino, { texto = "Cargando…" } = {}) => {
    const el = PD.html(`<div class="pd-loader pd-loader--bloque" role="status" aria-live="polite"><div class="pd-spinner"></div><p>${PD.esc(texto)}</p></div>`);
    PD.montar(destino, el);
    return { el, quitar: () => el.remove() };
  };

  PD.alIniciar((root) => {
    PD.$all(".pd-loader[data-auto-hide]", root.querySelectorAll ? root : document).filter((el) => PD.once(el)).forEach((el) => {
      setTimeout(() => el.classList.add("is-hidden"), Number(el.dataset.autoHide || 900));
    });
  });
})();

/* ===== Indicador "Actualizando…" (componentes/indicador-actualizando) ===== */
/* Indicador "Actualizando…" (design system: Carga, forma «Píldora»): PD.refresh(true | false, texto).
   De la segunda carga en adelante, cuando la página ya tiene datos: el scroll y los filtros siguen. */
(function () {
  "use strict";
  const PD = window.PD;

  /** Muestra/oculta la píldora fija abajo al centro (la crea si no existe). */
  PD.refresh = (on, texto = "Actualizando…") => {
    let el = document.querySelector(".pd-refresh:not(.pd-refresh--inline)");
    if (!el) {
      el = PD.html(`<div class="pd-refresh" hidden role="status" aria-live="polite"><span class="pd-refresh__spin"></span><span></span></div>`);
      document.body.appendChild(el);
    }
    el.lastElementChild.textContent = texto;
    el.hidden = !on;
  };
})();

/* ===== Estado vacío (componentes/estado-vacio) ===== */
/* Estado vacío (design system: SinDatos): PD.vacio(destino, opciones). Va dentro del panel, en el lugar
   del contenido. Los textos dicen qué pasó y qué hacer, sin códigos ni identificadores técnicos. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;
  const ICONO = { tabla: "package", grafica: "chart-line", error: "circle-alert" };

  /** variante: "tabla" (sin resultados) | "grafica" (conserva el alto) | "error" (error de carga, role="alert").
      accion: { texto, icono, onClick } (opcional): botón chico; terciario en tabla y gráfica, secundario en error
      ("Limpiar filtros", "Reintentar"). En PD.vacioHtml el onClick no se conecta: úsalo con PD.vacio. */
  PD.vacioHtml = ({ icono, titulo = "No se encontraron datos", texto = "Ajusta los filtros de búsqueda", variante = "tabla", accion } = {}) => {
    const v = ICONO[variante] ? variante : "tabla";
    const boton = accion
      ? `<button type="button" class="pd-btn pd-btn--${v === "error" ? "secondary" : "ghost"} pd-btn--sm" data-vacio-accion>${ico(accion.icono || (v === "error" ? "refresh-cw" : ""))}${esc(accion.texto || (v === "error" ? "Reintentar" : "Limpiar filtros"))}</button>`
      : "";
    return `<div class="pd-empty${v === "tabla" ? "" : ` pd-empty--${v}`}" role="${v === "error" ? "alert" : "status"}">
      <span class="pd-empty__circulo">${ico(icono || ICONO[v])}</span>
      <b>${esc(titulo)}</b>${texto ? `<small>${esc(texto)}</small>` : ""}${boton}</div>`;
  };

  PD.vacio = (destino, opciones = {}) => {
    const el = PD.html(PD.vacioHtml(opciones));
    const b = el.querySelector("[data-vacio-accion]");
    if (b && opciones.accion && opciones.accion.onClick) b.addEventListener("click", () => opciones.accion.onClick());
    return PD.montar(destino, el);
  };

  // HTML anterior: <div class="pd-error">mensaje</div> pasa a la forma «Error de carga»
  PD.alIniciar((root) => {
    PD.$all(".pd-error", root).filter((el) => PD.once(el)).forEach((el) => {
      const titulo = el.textContent.trim();
      el.className = "pd-empty pd-empty--error";
      el.setAttribute("role", "alert");
      el.innerHTML = `<span class="pd-empty__circulo">${ico("circle-alert")}</span><b>${esc(titulo)}</b>`;
    });
  });
})();

/* ===== Modal (componentes/modal) ===== */
/* Modal (design system: Modal): PD.modal({ titulo, contenido, acciones }). Para confirmar una acción importante
   o mostrar un detalle sin salir de la página. Para confirmar algo chico en una fila, PD.confirmarInline. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html } = PD;
  // Variantes que no son "la acción": a una de estas va el foco al abrir (la más segura)
  const SEGURAS = /^(secondary|outline|outline-navy|ghost|clear)$/;

  /** titulo: una pregunta si pide confirmar ("¿Recalcular el inventario óptimo?").
      contenido: HTML o elemento (una segunda frase de contexto con <p class="pd-modal__sec">).
      acciones: [{ texto, variante: "secondary" (por omisión) | "primary" | "danger" | …, icono, onClick, cerrar = true }].
      "Cancelar" va primero como secundario y la acción después; si borra algo sin vuelta atrás, "danger".
      acciones: [] deja el modal sin pie (informativo: se cierra con la X).
      pie: HTML libre para el pie (reemplaza las acciones). ancho: px máximo (440 por omisión, hasta 720).
      oscuro ya no aplica: el velo siempre es navy al 45 %.
      Se cierra con Esc, la X o clic en el velo; bloquea el scroll de la página. Al abrir, el foco va a la acción
      más segura; al cerrar, regresa a donde estaba. Regresa { el, cuerpo, cerrar() }. */
  PD.modal = ({ titulo = "", contenido = "", acciones = [{ texto: "Cerrar", variante: "primary" }], pie, ancho, alCerrar } = {}) => {
    const idTitulo = PD.uid("pd-modal");
    const m = html(`
      <div class="pd-modal" role="dialog" aria-modal="true" aria-labelledby="${idTitulo}">
        <div class="pd-modal__box" ${ancho ? `style="max-width:${Number(ancho)}px"` : ""}>
          <div class="pd-modal__head"><h3 id="${idTitulo}">${esc(titulo)}</h3><button type="button" class="pd-modal__close" aria-label="Cerrar">${ico("x")}</button></div>
          <div class="pd-modal__body"></div>
          ${pie ? `<div class="pd-modal__foot">${pie}</div>` : acciones.length ? `<div class="pd-modal__foot">${acciones.map((a, i) => `<button type="button" class="pd-btn pd-btn--${esc(a.variante || "secondary")}" data-a="${i}">${ico(a.icono)}${esc(a.texto)}</button>`).join("")}</div>` : ""}
        </div>
      </div>`);
    const cuerpo = m.querySelector(".pd-modal__body");
    typeof contenido === "string" ? (cuerpo.innerHTML = contenido) : cuerpo.appendChild(contenido);

    const previo = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e) => e.key === "Escape" && cerrar();
    let cerrando = false;
    const cerrar = () => {
      if (cerrando || !m.isConnected) return;
      cerrando = true;
      m.classList.add("is-out");
      setTimeout(() => m.remove(), 150);
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", tecla);
      previo && previo.focus && previo.focus({ preventScroll: true });
      alCerrar && alCerrar();
    };
    m.addEventListener("click", (e) => e.target === m && cerrar());
    m.querySelector(".pd-modal__close").addEventListener("click", cerrar);
    m.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
      const a = acciones[b.dataset.a];
      a.onClick && a.onClick();
      if (a.cerrar !== false) cerrar();
    }));
    document.addEventListener("keydown", tecla);
    PD.montar(document.body, m);
    const botones = Array.from(m.querySelectorAll("[data-a]"));
    const segura = botones.find((b) => SEGURAS.test(acciones[b.dataset.a].variante || "secondary")) || botones[0];
    (segura || m.querySelector(".pd-modal__foot button") || m.querySelector(".pd-modal__close")).focus();
    return { el: m, cuerpo, cerrar };
  };
})();

/* ===== Aviso flotante (componentes/aviso) ===== */
/* Aviso flotante (design system: Aviso): PD.aviso(texto, { tipo, duracion }) */
(function () {
  "use strict";
  const PD = window.PD;
  const TIPOS = {
    ok: ["ok", "circle-check"], exito: ["ok", "circle-check"],
    info: ["info", "info"],
    warning: ["warning", "triangle-alert"], alerta: ["warning", "triangle-alert"],
    error: ["error", "circle-x"],
  };

  /** tipo: "ok" | "info" | "warning" | "error" (también "exito" y "alerta", como antes).
      ok, info y warning se van solos (4 s, no mientras el mouse está encima); el error se queda hasta cerrarlo.
      Se apilan arriba a la derecha, el más nuevo arriba, máximo tres. */
  PD.aviso = (texto, { tipo = "info", duracion = 4000 } = {}) => {
    let cont = document.querySelector(".pd-toasts");
    if (!cont) {
      cont = PD.html(`<div class="pd-toasts"></div>`);
      document.body.appendChild(cont);
    }
    const [clase, icono] = TIPOS[tipo] || TIPOS.info;
    const esError = clase === "error";
    const n = PD.html(`<div class="pd-toast pd-toast--${clase}" role="${esError ? "alert" : "status"}">${PD.ico(icono)}<span>${PD.esc(texto)}</span>${
      esError ? `<button type="button" class="pd-toast__cerrar" aria-label="Cerrar aviso">${PD.ico("x")}</button>` : ""}</div>`);
    const quitar = () => { n.classList.add("is-out"); setTimeout(() => n.remove(), 200); };
    cont.prepend(n);
    [...cont.children].slice(3).forEach((v) => v.remove());
    PD.icons();
    if (esError) {
      n.querySelector(".pd-toast__cerrar").addEventListener("click", quitar);
    } else {
      let t = setTimeout(quitar, duracion);
      n.addEventListener("mouseenter", () => clearTimeout(t));
      n.addEventListener("mouseleave", () => { t = setTimeout(quitar, duracion); });
    }
    return n;
  };
})();

/* ===== Overlay de recarga (componentes/overlay-recarga) ===== */
/* Overlay de recarga (design system: Carga, forma «Velo sobre un panel»): velo con spinner y texto
   sobre un panel mientras se recargan sus datos, sin desmontarlo. */
(function () {
  "use strict";
  const PD = window.PD;

  /** Crea (oculto) el velo dentro de `contenedor` y le pone position:relative si está en static.
      texto: lo que se ve bajo el spinner ("Actualizando…").
      Regresa { el, mostrar(), ocultar(), alternar(si) }. */
  PD.overlayRecarga = (contenedor, { texto = "Actualizando…" } = {}) => {
    const host = PD.$(contenedor);
    if (!host) throw new Error(`Polydata: no encontré el contenedor ${contenedor}`);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    let el = host.querySelector(":scope > .pd-overlay-recarga");
    if (!el) {
      el = PD.html(`<div class="pd-overlay-recarga" role="status" aria-live="polite" hidden>
        <div class="pd-overlay-recarga__spinner"></div><span>${PD.esc(texto)}</span></div>`);
      host.appendChild(el);
    }
    const mostrar = () => { el.hidden = false; host.setAttribute("aria-busy", "true"); };
    const ocultar = () => { el.hidden = true; host.removeAttribute("aria-busy"); };
    return { el, mostrar, ocultar, alternar: (si = el.hidden) => (si ? mostrar() : ocultar()) };
  };
})();

/* ===== Tarjeta de error (componentes/tarjeta-error) ===== */
/* Tarjeta de error (design system: SinDatos, forma «Error de carga»): PD.tarjetaError(destino, opciones).
   El título dice qué pasó y el mensaje qué hacer, sin códigos (504) ni identificadores. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** titulo, mensaje, onReintentar() (si se pasa, aparece «Reintentar» secundario chico).
      variante: "tarjeta" (dentro del panel que no cargó) | "pantalla" (falla toda la página: centrado bajo el Encabezado).
      completa: la pantalla ocupa el alto de la ventana. La pantalla navy con texto magenta ya no aplica. Regresa el elemento. */
  PD.tarjetaError = (destino, { titulo = "No se pudieron cargar los datos", mensaje = "Vuelve a intentarlo en unos minutos.", onReintentar, variante = "tarjeta", completa = false } = {}) => {
    const pantalla = variante === "pantalla";
    const el = html(`<div class="pd-error-caja${pantalla ? " pd-error-pantalla" : ""}${pantalla && completa ? " pd-error-pantalla--completa" : ""}" role="alert">
        <div class="pd-error-tarjeta">
          <span class="pd-error-tarjeta__icono">${ico("circle-alert")}</span>
          <h2 class="pd-error-tarjeta__titulo">${esc(titulo)}</h2>
          ${mensaje ? `<p class="pd-error-tarjeta__mensaje">${esc(mensaje)}</p>` : ""}
          ${onReintentar ? `<div class="pd-error-tarjeta__acciones"><button type="button" class="pd-btn pd-btn--secondary pd-btn--sm">${ico("refresh-cw")}Reintentar</button></div>` : ""}
        </div>
      </div>`);
    const b = el.querySelector("button");
    if (b) b.addEventListener("click", () => onReintentar());
    return montar(destino, el);
  };
})();

/* ===== Confirmación en línea (componentes/confirmacion-inline) ===== */
/* Confirmación en línea (design system: Popover, forma «Confirmación en línea»): confirma una acción chica sobre
   una fila (borrar una conversación) sin abrir un modal. Usa PD.popover: se cierra con Cancelar, Esc o clic fuera. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html } = PD;
  let abierta = null; // solo una a la vez

  /** anclaOContenedor: el botón que la abre (el popover sale debajo, alineado a su derecha) o la fila.
      Opciones: pregunta ("¿Eliminar?"; mejor con el objeto: "¿Eliminar esta conversación?"),
      detalle ("No se puede deshacer."; "" para quitarlo), si ("Eliminar": el verbo de la acción, destructivo),
      no ("Cancelar", terciario), onSi(), onNo() (también al cerrar con Esc o clic fuera).
      El foco empieza en Cancelar. Regresa { el, cerrar } (cerrar() no llama a onNo). */
  PD.confirmarInline = (anclaOContenedor, { pregunta = "¿Eliminar?", detalle = "No se puede deshacer.", si = "Eliminar", no = "Cancelar", onSi, onNo } = {}) => {
    const ancla = PD.$(anclaOContenedor);
    if (!ancla) throw new Error(`Polydata: no encontré ${anclaOContenedor}`);
    if (abierta) abierta.cerrar();

    const caja = html(`<div class="pd-confirmar">
      <p class="pd-confirmar__texto">${esc(pregunta)}</p>
      ${detalle ? `<small class="pd-confirmar__detalle">${esc(detalle)}</small>` : ""}
      <div class="pd-confirmar__acciones">
        <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-confirmar__no">${esc(no)}</button>
        <button type="button" class="pd-btn pd-btn--danger pd-btn--sm pd-confirmar__si">${esc(si)}</button>
      </div>
    </div>`);
    let avisar = true; // false cuando ya se eligió o se cerró por código
    const pop = PD.popover(ancla, caja, {
      ancho: 260, alinear: "fin",
      alCerrar: () => {
        if (abierta && abierta.el === pop.el) abierta = null;
        if (avisar) onNo && onNo();
      },
    });
    pop.el.setAttribute("role", "alertdialog");
    pop.el.setAttribute("aria-label", pregunta);
    caja.addEventListener("click", (e) => e.stopPropagation());
    caja.querySelector(".pd-confirmar__no").addEventListener("click", () => pop.cerrar());
    caja.querySelector(".pd-confirmar__si").addEventListener("click", () => {
      avisar = false;
      pop.cerrar();
      onSi && onSi();
    });
    caja.querySelector(".pd-confirmar__no").focus({ preventScroll: true });
    abierta = { el: pop.el, cerrar: () => { avisar = false; pop.cerrar(); } };
    return abierta;
  };
})();

/* ===== Detalle desplegable (componentes/detalle-toggle) ===== */
/* Detalle (design system: Popover, «con el ícono de información»): botón ⓘ que abre en un popover el detalle
   de cómo se calculó una respuesta, en lugar de un desplegable que empuja el texto. Usa PD.popover. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Arma el botón ⓘ dentro de `el` y guarda su contenido actual para el popover. */
  const activar = (el) => {
    const titulo = el.dataset.titulo || "Cómo se calculó";
    const caja = html(`<div class="pd-detalle__caja"></div>`);
    Array.from(el.childNodes).forEach((n) => caja.appendChild(n));
    const boton = html(`<button type="button" class="pd-detalle__boton" aria-expanded="false" aria-label="${esc(titulo)}" title="${esc(titulo)}">${ico("info")}</button>`);
    el.append(boton, caja);

    let pop = null;
    const abierto = () => !!(pop && pop.el.isConnected);
    const abrir = () => {
      if (abierto()) return;
      const contenido = html(`<div>
        <div class="pd-detalle__cab"><p class="pd-detalle__titulo">${esc(titulo)}</p>
          <button type="button" class="pd-detalle__cerrar" aria-label="Cerrar">${ico("x")}</button></div>
        <div class="pd-detalle__texto"></div>
      </div>`);
      // Texto suelto va en un párrafo; el marcado se copia tal cual
      const texto = contenido.querySelector(".pd-detalle__texto");
      caja.childNodes.forEach((n) => {
        if (n.nodeType === 3) { if (n.textContent.trim()) texto.appendChild(html(`<p>${esc(n.textContent.trim())}</p>`)); }
        else texto.appendChild(n.cloneNode(true));
      });
      pop = PD.popover(boton, contenido, { ancho: 320, alCerrar: () => el.classList.remove("is-open") });
      pop.el.setAttribute("aria-label", titulo);
      contenido.querySelector(".pd-detalle__cerrar").addEventListener("click", () => cerrar());
      el.classList.add("is-open");
    };
    const cerrar = () => { if (abierto()) pop.cerrar(); };
    const alternar = () => (abierto() ? cerrar() : abrir());
    boton.addEventListener("click", alternar);
    if (el.classList.contains("is-open") || el.hasAttribute("data-abierto")) {
      el.classList.remove("is-open");
      setTimeout(abrir, 0); // ya montado, para colocarlo bien
    }
    return { el, abrir, cerrar, alternar };
  };

  /** texto: el detalle (texto plano). titulo: nombre del popover ("Cómo se calculó").
      abierto: empieza con el popover abierto. Regresa { el, abrir(), cerrar(), alternar() }. */
  PD.detalleToggle = (destino, { texto = "", titulo = "Cómo se calculó", abierto = false } = {}) => {
    const el = html(`<div class="pd-detalle${abierto ? " is-open" : ""}" data-titulo="${esc(titulo)}"><p>${esc(texto)}</p></div>`);
    PD.once(el);
    const ctl = activar(el);
    montar(destino, el);
    return ctl;
  };

  // HTML a mano: <div class="pd-detalle" data-titulo="…">texto o <p>…</p></div> (data-abierto para abrirlo)
  PD.alIniciar((root) => {
    PD.$all(".pd-detalle", root).filter((el) => PD.once(el)).forEach(activar);
  });
})();

/* ===== Nota informativa (componentes/nota-info) ===== */
/* Nota informativa (design system: Alerta): avisos que se quedan en la página.
   PD.alerta(destino, opciones) arma cualquier forma (nota, info, warning, error, banda, decisión);
   PD.notaInfo (nota con lista) y PD.avisoBanda (banda info con enlace) son las de Angel sobre la misma base. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;
  const ICONO = { nota: "info", info: "info", warning: "triangle-alert", error: "circle-alert" };

  /** tipo: "nota" (neutra) | "info" | "warning" | "error". titulo, texto y puntos (lista) opcionales.
      icono: Lucide (por omisión, el del tipo). El texto dice qué pasó y qué hacer, sin identificadores técnicos.
      accion: { texto, onClick } → banda de una línea con la acción como enlace a la derecha.
      acciones: [{ texto, variante, onClick }] → decisión: botones chicos debajo del texto (el primero principal,
      el segundo secundario, salvo que se diga otra variante); la alerta se quita al elegir.
      clase: clases extra. Regresa el elemento. */
  PD.alerta = (destino, { tipo = "info", titulo, texto, puntos = [], icono, accion, acciones = [], clase = "" } = {}) => {
    const t = ICONO[tipo] ? tipo : "info";
    const rol = t === "error" ? "alert" : t === "nota" && !acciones.length ? "note" : "status";
    const svg = ico(icono || ICONO[t], 'aria-hidden="true"');
    const el = accion
      ? html(`<div class="pd-alerta pd-alerta--${t} pd-alerta--banda ${esc(clase)}" role="${rol}">${svg}
          <span class="pd-alerta__texto">${esc(texto)}</span>
          <button type="button" class="pd-alerta__enlace">${esc(accion.texto || "Ver más")}</button>
        </div>`)
      : html(`<div class="pd-alerta pd-alerta--${t} ${esc(clase)}" role="${rol}">${svg}
          ${titulo ? `<p class="pd-alerta__titulo">${esc(titulo)}</p>` : ""}
          ${texto ? `<p>${esc(texto)}</p>` : ""}
          ${puntos.length ? `<ul class="pd-alerta__lista">${puntos.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          ${acciones.length ? `<div class="pd-alerta__acciones">${acciones.map((a, i) =>
            `<button type="button" class="pd-btn pd-btn--sm pd-btn--${esc(a.variante || (i === 0 ? "primary" : "secondary"))}" data-a="${i}">${esc(a.texto)}</button>`).join("")}</div>` : ""}
        </div>`);
    if (accion) el.querySelector(".pd-alerta__enlace").addEventListener("click", () => accion.onClick && accion.onClick());
    el.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
      const a = acciones[b.dataset.a];
      el.remove();
      a.onClick && a.onClick();
    }));
    return montar(destino, el);
  };

  /** Nota con lista: titulo, puntos (arreglo de textos), icono (Lucide, "info" por omisión). Regresa la nota. */
  PD.notaInfo = (destino, { titulo = "Suposiciones del modelo", puntos = [], icono = "info" } = {}) =>
    PD.alerta(destino, { tipo: "nota", titulo, puntos, icono, clase: "pd-nota-info" });

  /** Banda info de una línea: texto y accion { texto ("Ver la más reciente"), onClick() } opcional.
      Regresa la banda (quítala con .remove()). */
  PD.avisoBanda = (destino, { texto = "", accion } = {}) => {
    if (accion) return PD.alerta(destino, { tipo: "info", texto, accion: { texto: "Ver la más reciente", ...accion }, clase: "pd-aviso-banda" });
    return PD.alerta(destino, { tipo: "info", texto, clase: "pd-alerta--banda pd-aviso-banda" });
  };

  // Marcado anterior escrito a mano: la banda recibe su ícono de info
  PD.alIniciar((root) => {
    PD.$all(".pd-aviso-banda", root).filter((el) => PD.once(el)).forEach((el) => {
      if (!el.querySelector(":scope > svg, :scope > i")) el.prepend(html(ico("info", 'aria-hidden="true"')));
      if (!el.hasAttribute("role")) el.setAttribute("role", "status");
    });
  });
})();

/* ===== Tarjeta de cliente (componentes/tarjeta-cliente) ===== */
/* TarjetaCliente (design system: TarjetaCliente): rejilla de tarjetas de cliente del Recommender con su top 3,
   la probabilidad de compra de cada producto y "Ver más". La paleta cíclica por cliente y las medallas ya no aplican. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /* Paleta cíclica por cliente: ya no aplica (el cliente se identifica por su ID).
     Se conserva para no romper páginas que la llaman; todo regresa los mismos tonos neutros. */
  PD.paletaClientes = [{ bar: "var(--navy)", bg: "var(--surface)", tx: "var(--ink)" }];
  PD.colorCliente = () => PD.paletaClientes[0];
  PD.estiloCliente = () => "";
  /** Posición en número para los dos casos (las medallas 🥇🥈🥉 ya no aplican). */
  PD.medallas = { introducciones: ["1", "2", "3"], recompra: ["1", "2", "3"] };

  /** Probabilidad 0–1 (o 0–100) → entero 0–100; null si no viene. */
  const pct = (v) => {
    if (v === null || v === undefined || v === "" || Number.isNaN(+v)) return null;
    const n = +v <= 1 ? +v * 100 : +v;
    return Math.max(0, Math.min(100, Math.round(n)));
  };
  /** "SKU-1001" | { producto | sku, probabilidad } → { sku, p } */
  const producto = (p, i, c) => {
    if (p && typeof p === "object") return { sku: p.producto ?? p.sku ?? "", p: pct(p.probabilidad) };
    return { sku: p, p: pct(c.probabilidades && c.probabilidades[i]) };
  };

  const tarjeta = (c, variante) => {
    const recompra = variante === "recompra";
    const top3 = (c.top3 || []).slice(0, 3).map((p, i) => producto(p, i, c));
    const pie = c.pie || (c.sugerencias != null ? `${PD.formato(+c.sugerencias)} sugerencias` : recompra ? "" : "10 sugerencias");
    return `
      <button type="button" class="pd-cliente-card">
        <span class="pd-cliente-card__head">
          <span class="pd-cliente-card__id">${esc(c.id)}</span>
          ${recompra && c.oportunidad ? `<span class="pd-badge pd-badge--aqua">${ico("zap")}Oportunidad</span>` : ""}
        </span>
        <span class="pd-cliente-card__prods">
          ${top3.map((p, i) => `
            <span class="pd-cliente-card__prod">
              <span class="pd-cliente-card__pos">${i + 1}</span>
              <span class="pd-cliente-card__sku">${esc(p.sku)}</span>
              ${p.p !== null ? `<span class="pd-cliente-card__prob" title="Probabilidad de compra: ${p.p} %"><span style="--p:${p.p}%"></span></span><span class="pd-cliente-card__pct">${p.p}%</span>` : ""}
            </span>`).join("")}
          ${!top3.length ? `<span class="pd-cliente-card__sin">Sin productos sugeridos</span>` : ""}
        </span>
        <span class="pd-cliente-card__pie">
          <span>${esc(pie)}</span>
          <span class="pd-cliente-card__ver">Ver top${ico("arrow-up-right")}</span>
        </span>
      </button>`;
  };

  /** Rejilla de tarjetas de cliente con "Ver más" (de porPagina en porPagina).
      clientes: [{ id: "DIST-0012", top3: ["SKU-1001", …] o [{ producto: "SKU-1001", probabilidad: 0.82 }, …],
                   probabilidades?: [0.82, 0.71, 0.64], oportunidad: true, sugerencias?: 10, pie? }]
        La probabilidad de compra (0–1 o 0–100) sale del modelo; si no viene, no se pinta la barra.
      variante: "introducciones" | "recompra" (solo recompra muestra la etiqueta de oportunidad).
      vacio: texto bajo "No se encontraron datos". colorIndice ya no aplica.
      onSeleccion(cliente) al hacer clic en una tarjeta.
      Regresa { el, actualizar(clientes), filtrar(fn | null) }. */
  PD.tarjetasClientes = (destino, {
    clientes = [], variante = "introducciones", porPagina = 24, onSeleccion,
    vacio = "Ajusta los filtros de búsqueda",
  } = {}) => {
    const el = html(`<div class="pd-clientes">
      <div class="pd-clientes__grid"></div>
      <div class="pd-clientes__mas" hidden><button type="button" class="pd-btn pd-btn--secondary">${ico("chevron-down")}<span></span></button></div>
      <div class="pd-clientes__vacio" hidden>${PD.vacioHtml ? PD.vacioHtml({ texto: vacio }) : esc(vacio)}</div>
    </div>`);
    const grid = el.querySelector(".pd-clientes__grid");
    const mas = el.querySelector(".pd-clientes__mas");
    const vacioEl = el.querySelector(".pd-clientes__vacio");

    let todos = [], lista = [], visibles = 0;

    const pintar = (desde) => {
      const hasta = Math.min(visibles, lista.length);
      let frag = "";
      for (let i = desde; i < hasta; i++) frag += tarjeta(lista[i], variante);
      grid.insertAdjacentHTML("beforeend", frag);
      const resto = lista.length - hasta;
      mas.hidden = resto <= 0;
      mas.querySelector("span").textContent = `Ver más (${PD.formato(resto)} restantes)`;
      vacioEl.hidden = lista.length > 0;
      PD.icons();
    };
    const reiniciar = () => { grid.innerHTML = ""; visibles = porPagina; pintar(0); };

    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".pd-cliente-card");
      if (!b) return;
      const idx = Array.prototype.indexOf.call(grid.children, b);
      onSeleccion && onSeleccion(lista[idx]);
    });
    mas.querySelector("button").addEventListener("click", () => {
      const desde = visibles;
      visibles += porPagina;
      pintar(desde);
    });

    todos = clientes.slice();
    lista = todos;
    reiniciar();
    montar(destino, el);
    return {
      el,
      actualizar(cs = []) { todos = cs.slice(); lista = todos; reiniciar(); },
      filtrar(fn) { lista = fn ? todos.filter((c) => fn(c)) : todos; reiniciar(); },
    };
  };
})();

/* ===== Ranking del cliente (componentes/tabla-ranking-cliente) ===== */
/* TablaRecomendaciones (design system: TablaRecomendaciones), forma "Top de un cliente": el producto es un botón que
   abre bajo la fila "Lo sugerimos porque compró:" con los relacionados en Etiqueta navy. colorIndice ya no aplica. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Fila de "sin datos" con el estado vacío de Tabla. */
  PD.rtablaVacio = (columnas, titulo = "No se encontraron datos", texto = "Ajusta los filtros de búsqueda") =>
    `<tr class="pd-rtabla__vacio"><td colspan="${columnas}">${PD.vacioHtml ? PD.vacioHtml({ titulo, texto }) : esc(titulo)}</td></tr>`;

  /** Tabla con el top de un cliente. Clic en un producto despliega "Lo sugerimos porque compró:"
      con sus relacionados (solo una fila abierta a la vez).
      top: [{ rank: 1, producto: "SKU-1001", similares: ["SKU-1044", …] }]
      cliente: ID del cliente · ayuda: contexto bajo el título · colorIndice ya no aplica.
      Regresa { el, abrir(producto | null) }. */
  PD.tablaRankingCliente = (destino, {
    cliente = "", top = [],
    ayuda = "Productos que el modelo sugiere. Abre uno para ver por qué.",
  } = {}) => {
    const el = html(`
      <div class="pd-rtabla">
        <div class="pd-rtabla__head">
          <div class="pd-rtabla__info">
            <h3 class="pd-rtabla__titulo">${top.length ? `Top ${top.length} de ` : "Top de "}<span class="pd-rtabla__titulo-id">${esc(cliente)}</span></h3>
            ${ayuda ? `<p class="pd-rtabla__ayuda">${esc(ayuda)}</p>` : ""}
          </div>
        </div>
        <div class="pd-rtabla__scroll">
          <table class="pd-table" data-pd-managed>
            <thead><tr><th>#</th><th class="is-left">Producto</th></tr></thead>
            <tbody>
              ${top.map((t, i) => `<tr class="${t.rank <= 3 ? "is-top" : ""}" data-i="${i}">
                  <td class="pd-rtabla__pos">${esc(t.rank ?? i + 1)}</td>
                  <td class="is-left"><button type="button" class="pd-rtabla__abrir" aria-expanded="false">${ico("chevron-right")}<span class="pd-rtabla__id">${esc(t.producto)}</span></button></td>
                </tr>`).join("")}
              ${!top.length ? PD.rtablaVacio(2) : ""}
            </tbody>
          </table>
        </div>
      </div>`);

    const tbody = el.querySelector("tbody");
    let abierta = null;

    const abrir = (fila) => {
      const previa = tbody.querySelector(".pd-rtabla__similares");
      if (previa) previa.remove();
      if (abierta) { abierta.classList.remove("is-activo"); abierta.querySelector(".pd-rtabla__abrir").setAttribute("aria-expanded", "false"); }
      if (!fila || fila === abierta) { abierta = null; return; }
      abierta = fila;
      fila.classList.add("is-activo");
      fila.querySelector(".pd-rtabla__abrir").setAttribute("aria-expanded", "true");
      const sims = top[fila.dataset.i].similares || [];
      const panel = html(`<table><tbody><tr class="pd-rtabla__similares"><td colspan="2">
        <div class="pd-rtabla__sim-head">
          <span>Lo sugerimos porque compró:</span>
          <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon" aria-label="Cerrar">${ico("x")}</button>
        </div>
        ${sims.length
          ? `<div class="pd-rtabla__chips">${sims.map((s) => `<span class="pd-badge pd-badge--navy">${esc(s)}</span>`).join("")}</div>`
          : `<div class="pd-rtabla__sin">Sin productos relacionados</div>`}
      </td></tr></tbody></table>`).querySelector("tr");
      panel.querySelector("button").addEventListener("click", () => {
        const b = fila.querySelector(".pd-rtabla__abrir");
        abrir(null);
        b.focus();
      });
      fila.after(panel);
      PD.icons();
    };

    tbody.addEventListener("click", (e) => {
      const b = e.target.closest(".pd-rtabla__abrir");
      if (b) abrir(b.closest("tr"));
    });

    montar(destino, el);
    return {
      el,
      abrir(producto) {
        const i = top.findIndex((t) => t.producto === producto);
        const fila = i >= 0 ? tbody.querySelector(`tr[data-i="${i}"]`) : null;
        if (fila !== abierta) abrir(fila);
      },
    };
  };
})();

/* ===== Clientes de un producto (componentes/tabla-producto-clientes) ===== */
/* TablaRecomendaciones (design system: TablaRecomendaciones), forma "Clientes de un producto": en qué clientes aparece
   un producto, su posición en el top de cada uno y, en recompra, si está en el mix y la cantidad sugerida (predicción). */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, html, montar } = PD;

  /** Tabla de clientes donde aparece un producto.
      filas: [{ cliente: "DIST-0012", rank: 1, enMix: true, cantidad: 120, oportunidad: 180 }]
        (enMix, cantidad y oportunidad solo se usan en la variante "recompra";
         cantidad = predicción del modelo; oportunidad = cantidad de oportunidad, o null si no hay)
      variante: "introducciones" (Posición en su top) | "recompra" (además En mix y Cantidad sugerida;
        las filas fuera del mix se ocultan y un Chip "Ver fuera del mix (N)" las muestra).
      onCliente(fila) al hacer clic (o Enter) en una fila. Regresa { el, mostrarFuera(bool) }. */
  PD.tablaProductoClientes = (destino, {
    producto = "", filas = [], variante = "introducciones", onCliente,
  } = {}) => {
    const recompra = variante === "recompra";
    const fuera = filas.filter((f) => !f.enMix);
    const cols = recompra ? 5 : 3;
    let verFuera = false;

    const el = html(`
      <div class="pd-rtabla">
        <div class="pd-rtabla__head">
          <div class="pd-rtabla__info">
            <h3 class="pd-rtabla__titulo">Clientes con <span class="pd-rtabla__titulo-id">${esc(producto)}</span> en su top</h3>
            <p class="pd-rtabla__ayuda" data-cuenta></p>
          </div>
        </div>
        <div class="pd-rtabla__scroll">
          <table class="pd-table" data-pd-managed>
            <thead><tr><th>#</th><th class="is-left">Cliente</th><th>Posición en su top</th>${recompra
              ? `<th>En mix</th><th class="is-right">Cantidad sugerida</th>` : ""}</tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>`);
    const tbody = el.querySelector("tbody");
    let visibles = [];

    const celdaCant = (f) => (PD.celdaCantidad
      ? PD.celdaCantidad({ cantidad: f.cantidad, prediccion: f.prediccion, oportunidad: f.oportunidad })
      : esc(PD.formato(f.cantidad)));

    const pintar = () => {
      visibles = recompra && !verFuera ? filas.filter((f) => f.enMix) : filas;
      const n = visibles.length;
      el.querySelector("[data-cuenta]").textContent = recompra
        ? `Aparece en ${n} cliente${n !== 1 ? "s" : ""}`
        : `Aparece en el top de ${n} cliente${n !== 1 ? "s" : ""}`;
      const clic = onCliente ? " pd-rtabla__fila--clic" : "";
      tbody.innerHTML = visibles.map((f, i) => `
        <tr class="${f.rank <= 3 ? "is-top" : ""}${recompra && !f.enMix ? " is-fuera" : ""}${clic}" data-i="${i}"${onCliente ? ` tabindex="0"` : ""}>
          <td class="pd-rtabla__pos">${i + 1}</td>
          <td class="is-left"><span class="pd-rtabla__id">${esc(f.cliente)}</span></td>
          <td>#${esc(f.rank)}</td>
          ${recompra ? `
            <td>${f.enMix ? `<span class="pd-status pd-status--ok">En mix</span>` : `<span class="pd-badge pd-badge--muted">Fuera del mix</span>`}</td>
            <td class="pd-rtabla__cant">${celdaCant(f)}</td>` : ""}
        </tr>`).join("");
      if (!n) {
        tbody.innerHTML = !filas.length
          ? PD.rtablaVacio(cols, recompra ? "No aparece en ningún cliente" : "No aparece en ningún top", "El modelo no lo sugiere a ningún cliente este mes")
          : PD.rtablaVacio(cols, "No aparece en el mix de ningún cliente", "Prende Ver fuera del mix para verlos todos");
      }
      PD.icons();
    };

    // "Ver fuera del mix (N)": Chip de prender y apagar
    let chip = null;
    if (recompra && fuera.length && PD.chipToggle) {
      chip = PD.chipToggle(el.querySelector(".pd-rtabla__head"), {
        texto: `Ver fuera del mix (${fuera.length})`, textoActivo: `Ocultar fuera del mix (${fuera.length})`,
        icono: "eye-off", iconoActivo: "eye",
        onCambio: (v) => { verFuera = v; pintar(); },
      });
    }
    const elegir = (e) => {
      const f = e.target.closest("tr[data-i]");
      if (f && onCliente) onCliente(visibles[f.dataset.i]);
    };
    tbody.addEventListener("click", elegir);
    tbody.addEventListener("keydown", (e) => { if (e.key === "Enter") elegir(e); });

    pintar();
    montar(destino, el);
    return { el, mostrarFuera(v) { verFuera = !!v; if (chip) chip.fijar(verFuera); pintar(); } };
  };
})();

/* ===== Pedido sugerido (componentes/tabla-pedido-sugerido) ===== */
/* TablaRecomendaciones (design system: TablaRecomendaciones), forma "Pedido sugerido": pedido o catálogo de un cliente
   con BarraProgreso "En mix" y Segmentado. La cifra grande es la predicción; la oportunidad va como etiqueta con palabra. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const num = (v) => (v == null ? "—" : PD.formato(Math.round(v)));
  const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /** "2026-08-01" | Date → "Agosto 2026" */
  const mesAnio = (v) => {
    if (!v) return "—";
    const d = v instanceof Date ? v : new Date(/^\d{4}-\d{2}(-\d{2})?$/.test(v) ? `${v.length === 7 ? v + "-01" : v}T00:00:00` : v);
    if (isNaN(d)) return String(v);
    return capital(d.toLocaleDateString("es-MX", { month: "long", year: "numeric" }).replace(" de ", " "));
  };
  /** 1 → "Cada mes" · 2 → "Cada 2 meses" */
  const periodo = (p) => (p == null ? "—" : +p === 1 ? "Cada mes" : `Cada ${esc(p)} meses`);

  /** Celda de cantidad sugerida. La cifra grande es la predicción (cantidad, o prediccion si no hay cantidad);
      si hay oportunidad, debajo va la Etiqueta tinte "Oportunidad: N" (o solo "Oportunidad" si viene true).
      Regresa HTML para el contenido de la celda. */
  PD.celdaCantidad = ({ cantidad, prediccion, oportunidad } = {}) => {
    const hay = oportunidad != null && oportunidad !== false;
    const texto = typeof oportunidad === "number" ? `Oportunidad: ${num(oportunidad)}` : "Oportunidad";
    return `<div class="pd-cant">
      <span class="pd-cant__valor">${num(cantidad ?? prediccion)}</span>
      ${hay ? `<span class="pd-badge pd-badge--aqua">${ico("zap")}${texto}</span>` : ""}
    </div>`;
  };

  /** Tabla del pedido sugerido de un cliente.
      filas: [{ rank, producto, enMix, cantidad, prediccion, oportunidad, ultimaCompra: "2026-08-01", periodicidad: 2 }]
        cantidad/prediccion = predicción de compra; oportunidad = cantidad de oportunidad (o null).
      mes: texto del Segmentado ("Septiembre 2026"; por defecto el mes actual).
      vista: "catalogo" (todas, por defecto) | "pedido" (solo las que están en el mix). onVista(vista).
      colorIndice ya no aplica. Regresa { el, vista(v) }. */
  PD.tablaPedidoSugerido = (destino, {
    cliente = "", mes, filas = [], vista = "catalogo", onVista,
  } = {}) => {
    const mesTxt = mes || mesAnio(new Date());
    const enMix = filas.filter((f) => f.enMix).length;
    const total = filas.length;

    const el = html(`
      <div class="pd-rtabla">
        <div class="pd-rtabla__head">
          <div class="pd-rtabla__info">
            <h3 class="pd-rtabla__titulo">Pedido sugerido de <span class="pd-rtabla__titulo-id">${esc(cliente)}</span></h3>
            ${total && PD.progreso ? `<div class="pd-rtabla__progreso">${PD.progreso(enMix, total, { etiqueta: "En mix" })}</div>` : ""}
          </div>
          <div class="pd-seg" role="group" aria-label="Vista">
            <button type="button" data-vista="pedido">Pedido sugerido ${esc(mesTxt)}</button>
            <button type="button" data-vista="catalogo">Catálogo del cliente</button>
          </div>
        </div>
        <div class="pd-rtabla__scroll">
          <table class="pd-table pd-rtabla__tabla--pedido" data-pd-managed>
            <thead><tr>
              <th>#</th><th class="is-left">Producto</th><th class="is-right">Cantidad sugerida</th>
              <th>Última compra</th><th>Periodicidad</th>
            </tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>`);
    const tbody = el.querySelector("tbody");

    const pintar = () => {
      el.querySelectorAll("[data-vista]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.vista === vista);
        b.setAttribute("aria-pressed", String(b.dataset.vista === vista));
      });
      const vis = vista === "pedido" ? filas.filter((f) => f.enMix) : filas;
      tbody.innerHTML = vis.map((f) => {
        const fuera = !f.enMix;
        return `<tr class="${f.rank <= 3 && !fuera ? "is-top" : ""}${fuera ? " is-fuera" : ""}">
          <td class="pd-rtabla__pos">${esc(f.rank)}</td>
          <td class="is-left"><span class="pd-rtabla__id">${esc(f.producto)}</span>${fuera ? `<span class="pd-badge pd-badge--muted pd-rtabla__fuera">Fuera del mix</span>` : ""}</td>
          <td class="pd-rtabla__cant">${PD.celdaCantidad(f)}</td>
          <td class="pd-rtabla__mes">${esc(mesAnio(f.ultimaCompra))}</td>
          <td class="pd-rtabla__period">${periodo(f.periodicidad)}</td>
        </tr>`;
      }).join("") || PD.rtablaVacio(5);
      PD.icons();
    };

    el.querySelector(".pd-seg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-vista]");
      if (!b || b.dataset.vista === vista) return;
      vista = b.dataset.vista;
      pintar();
      onVista && onVista(vista);
    });

    pintar();
    montar(destino, el);
    return { el, vista(v) { vista = v; pintar(); } };
  };
})();

/* ===== Configuración de rutas (componentes/tarjeta-configuracion) ===== */
/* ConfiguracionRutas (design system: ConfiguracionRutas): Panel para pedir el cálculo de rutas (fecha, vehículos y
   "Cargar rutas"). Composición de Panel, SelectorFecha, Multiselect, Boton y la alerta de Proceso. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Panel "Configuración": fecha (opcional), vehículos con Todos / Ninguno y el botón principal.
      vehiculos: ["VAN-01", …] o [{ valor: "VAN-01", texto?: "VAN-01", bodega: "Bodega Norte" }]
        (la bodega va como detalle de la opción; también se acepta `detalle`).
      seleccion: valores marcados al inicio (por defecto todos).
      fechas: ["2026-10-22", …] días con datos → pone el selector de día dentro del panel (usa PD.calendarioFechas).
      fecha: fecha inicial. requiereFecha: el botón se habilita solo con fecha (siempre que se pasen `fechas`).
      onCargar(seleccion, fecha) → Promise. Mientras corre, "Procesando…" con el círculo que gira;
        si falla, la alerta de Proceso con err.message como título y err.detalle (o un "cómo seguir") abajo.
      vacio: true muestra debajo "Elige la fecha y los vehículos, y presiona Cargar rutas."
      titulo ("Configuración"), etiqueta ("Vehículos"), placeholder, boton ("Cargar rutas").
      Regresa { el, seleccion(), fijar(lista), fijarFecha(f), error(titulo, texto), mostrarVacio(bool) }. */
  PD.tarjetaConfiguracion = (destino, {
    vehiculos = [], seleccion, fechas, fecha = null, requiereFecha = false, vacio = true,
    titulo = "Configuración", etiqueta = "Vehículos", placeholder = "Todos los vehículos", boton = "Cargar rutas", onCargar,
  } = {}) => {
    const opciones = vehiculos.map((v) => (typeof v === "object"
      ? { valor: v.valor, texto: v.texto ?? v.valor, detalle: v.bodega ?? v.detalle }
      : { valor: v, texto: v }));
    let sel = (seleccion || opciones.map((o) => o.valor)).slice();
    let cargando = false;
    const conFecha = !!(fechas && PD.calendarioFechas);
    const pideFecha = requiereFecha || conFecha;
    const conSelect = !!PD.multiselectHtml;
    const texto = boton || "Cargar rutas";

    const el = html(`
      <div class="pd-config">
        <div class="pd-card">
          <div class="pd-card__head"><h3 class="pd-card__title">${esc(titulo)}</h3></div>
          <div class="pd-card__body">
            <div class="pd-config__fila">
              ${conFecha ? `<div class="pd-config__fecha"></div>` : ""}
              <div class="pd-field pd-config__campo">
                <div class="pd-field__top">
                  <span class="pd-field__label">${esc(etiqueta)}</span>
                  <span class="pd-config__rapidos">
                    <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm" data-todos>Todos</button>
                    <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm" data-ninguno>Ninguno</button>
                  </span>
                </div>
                ${conSelect
                  ? PD.multiselectHtml({ id: "vehiculos", opciones, placeholder, seleccion: sel, maxChips: 4 })
                  : `<div class="pd-config__checks">${opciones.map((o) => `<label><input type="checkbox" value="${esc(o.valor)}" ${sel.includes(o.valor) ? "checked" : ""}>${esc(o.texto)}${o.detalle ? ` · ${esc(o.detalle)}` : ""}</label>`).join("")}</div>`}
              </div>
              <button type="button" class="pd-btn pd-btn--primary" data-cargar></button>
            </div>
            <div class="pd-proceso__alerta" role="alert" hidden>${ico("circle-alert")}<div><b></b><span></span></div></div>
          </div>
        </div>
        <p class="pd-config__vacio" ${vacio ? "" : "hidden"}>Elige la fecha y los vehículos, y presiona ${esc(texto)}.</p>
      </div>`);
    const cta = el.querySelector("[data-cargar]");
    const errEl = el.querySelector(".pd-proceso__alerta");
    const vacioEl = el.querySelector(".pd-config__vacio");
    const selectEl = el.querySelector(".pd-select");

    const estado = () => {
      cta.disabled = !cargando && (!sel.length || (pideFecha && !fecha));
      cta.classList.toggle("is-procesando", cargando);
      cta.setAttribute("aria-busy", String(cargando));
      cta.innerHTML = cargando ? `<span class="pd-btn__spin"></span>Procesando…` : `${ico("route")}${esc(texto)}`;
      PD.icons();
    };
    const fijar = (lista) => {
      sel = lista.slice();
      if (selectEl && selectEl.pdFijar) selectEl.pdFijar(sel);
      el.querySelectorAll(".pd-config__checks input").forEach((c) => (c.checked = sel.includes(c.value)));
      estado();
    };
    /** Alerta de error: qué pasó (titulo) y cómo seguir (texto). Sin título, la quita. */
    const error = (tit, txt) => {
      errEl.hidden = !tit;
      errEl.querySelector("b").textContent = tit || "";
      errEl.querySelector("span").textContent = tit ? (txt || "Revisa la fecha y los vehículos, y vuelve a intentarlo.") : "";
    };

    el.addEventListener("pd:change", (e) => { sel = e.detail.values.slice(); estado(); });
    el.addEventListener("change", (e) => {
      if (!e.target.matches(".pd-config__checks input")) return;
      sel = [...el.querySelectorAll(".pd-config__checks input:checked")].map((c) => c.value);
      estado();
    });
    el.querySelector("[data-todos]").addEventListener("click", () => fijar(opciones.map((o) => o.valor)));
    el.querySelector("[data-ninguno]").addEventListener("click", () => fijar([]));
    cta.addEventListener("click", async () => {
      if (cta.disabled || cargando || !onCargar) return;
      cargando = true; error(""); estado();
      try {
        await onCargar(sel.slice(), fecha);
        vacioEl.hidden = true;
      } catch (err) {
        error((err && err.message) || String(err || "No se pudieron cargar las rutas"), err && err.detalle);
      } finally {
        cargando = false; estado();
      }
    });

    estado();
    montar(destino, el);
    if (conFecha) {
      PD.calendarioFechas(el.querySelector(".pd-config__fecha"), {
        valor: fecha || undefined, disponibles: fechas,
        onCambio: (iso) => { fecha = iso || null; estado(); },
      });
    }
    return {
      el,
      seleccion: () => sel.slice(),
      fijar,
      fijarFecha(f) { fecha = f || null; estado(); },
      error,
      mostrarVacio(v) { vacioEl.hidden = !v; },
    };
  };
})();

/* ===== Tarjeta de ruta (componentes/tarjeta-ruta) ===== */
/* TarjetaRuta (design system: TarjetaRuta): tarjetas de ruta por vehículo y modal con la secuencia completa.
   El color de cada ruta sale de los tokens series-1… (sin series-7), el mismo que en MapaRutas. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Colores de ruta: nombres de token en orden (series-7 queda para histórico o base).
      Se usan como var(--series-N) en CSS o con PD.token("series-N") en lo que pinta JS. */
  PD.paletaRutas = ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-8"];
  /** Token del color de la ruta i; ruta.color solo se respeta si es un nombre de token ("series-3"). */
  PD.colorRuta = (i = 0, ruta = {}) =>
    (typeof ruta.color === "string" && /^series-\d$/.test(ruta.color) ? ruta.color : PD.paletaRutas[i % PD.paletaRutas.length]);

  const km = (n) => Number(n || 0).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  /** Normaliza paradas: "Cliente" | { cliente|nombre, regreso } → { nombre, regreso } */
  const paradas = (r) => (r.paradas || []).map((p) => (typeof p === "string"
    ? { nombre: p, regreso: false }
    : { nombre: p.cliente || p.nombre || "", regreso: !!p.regreso }));
  const sucursales = (n) => `${n} ${n === 1 ? "sucursal" : "sucursales"}`;

  /** Modal con la secuencia completa: Salida (bodega) → paradas → Regreso.
      ruta: { vanId, bodega, paradas: ["Cliente…" | { cliente, regreso }], distanciaKm, regreso = true }
      Si ninguna parada viene marcada como regreso, agrega el regreso a la bodega al final (salvo regreso: false).
      Se cierra con Esc, el botón de cerrar o clic fuera, y bloquea el scroll. Regresa { el, cerrar() }. */
  PD.timelineRuta = (ruta = {}) => {
    const ps = paradas(ruta);
    const regreso = ps.find((p) => p.regreso) || (ruta.regreso !== false && ruta.bodega ? { nombre: ruta.bodega, regreso: true } : null);
    const visitas = ps.filter((p) => !p.regreso);
    const bodegaPaso = (nombre, etq) => `
      <li class="pd-timeline__paso pd-timeline__paso--bodega">
        <span class="pd-timeline__circ">${ico("warehouse")}</span>
        <span class="pd-timeline__info"><span class="pd-timeline__nombre">${esc(nombre)}</span><span class="pd-timeline__etq">${etq}</span></span>
      </li>`;
    const el = html(`
      <div class="pd-timeline" role="dialog" aria-modal="true" aria-label="Ruta ${esc(ruta.vanId)}">
        <div class="pd-timeline__caja">
          <div class="pd-timeline__head">
            <div>
              <h3>Ruta ${esc(ruta.vanId)}</h3>
              <p>${ruta.bodega ? `${esc(ruta.bodega)} · ` : ""}${sucursales(visitas.length)}</p>
            </div>
            <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon" aria-label="Cerrar">${ico("x")}</button>
          </div>
          <ol class="pd-timeline__lista pd-scroll">
            ${ruta.bodega ? bodegaPaso(ruta.bodega, "Salida") : ""}
            ${visitas.map((p, i) => `
              <li class="pd-timeline__paso">
                <span class="pd-timeline__circ">${i + 1}</span>
                <span class="pd-timeline__info"><span class="pd-timeline__nombre">${esc(p.nombre || `Parada ${i + 1}`)}</span></span>
              </li>`).join("")}
            ${regreso ? bodegaPaso(regreso.nombre || ruta.bodega || "Bodega", "Regreso") : ""}
          </ol>
          <div class="pd-timeline__pie">Distancia total<span class="pd-ruta__km">${km(ruta.distanciaKm)}<small>km</small></span></div>
        </div>
      </div>`);

    const previo = document.activeElement;
    const ovHtml = document.documentElement.style.overflow;
    const ovBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const tecla = (e) => e.key === "Escape" && cerrar();
    const cerrar = () => {
      if (!el.isConnected) return;
      el.remove();
      document.documentElement.style.overflow = ovHtml;
      document.body.style.overflow = ovBody;
      document.removeEventListener("keydown", tecla);
      previo && previo.focus && previo.focus();
    };
    el.addEventListener("click", (e) => e.target === el && cerrar());
    el.querySelector(".pd-timeline__head button").addEventListener("click", cerrar);
    document.addEventListener("keydown", tecla);
    montar(document.body, el);
    el.querySelector(".pd-timeline__head button").focus();
    return { el, cerrar };
  };

  /** Rejilla de tarjetas de ruta (1, 2 o 3 columnas). El botón "Ver secuencia" abre PD.timelineRuta.
      rutas: [{ vanId: "VAN-01", bodega: "Bodega Norte", paradas: ["Abarrotes La Esperanza", …], distanciaKm: 48.37 }]
      El color sale de la posición (series-1, series-2, … sin series-7); ruta.color solo si es un token ("series-3").
      Regresa { el, actualizar(rutas) }. */
  PD.tarjetasRuta = (destino, { rutas = [] } = {}) => {
    const el = html(`<div class="pd-rutas"></div>`);
    let lista = [];
    const pintar = (rs) => {
      lista = rs;
      el.innerHTML = rs.map((r, i) => {
        const ps = paradas(r).filter((p) => !p.regreso);
        const n = ps.length;
        return `
          <article class="pd-ruta" style="--c:var(--${PD.colorRuta(i, r)})">
            <div class="pd-ruta__head">
              <span class="pd-ruta__truck" aria-hidden="true">${ico("truck")}</span>
              <span class="pd-ruta__id"><span class="pd-badge pd-badge--navy">${esc(r.vanId)}</span><span class="pd-ruta__bodega">${esc(r.bodega || "—")}</span></span>
              <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm pd-btn--icon" data-i="${i}" aria-label="Ver secuencia de ${esc(r.vanId)}" data-tooltip="Ver secuencia">${ico("list-ordered")}</button>
            </div>
            <div class="pd-ruta__datos">
              <span>${sucursales(n)}</span>
              <span class="pd-ruta__km">${km(r.distanciaKm)}<small>km</small></span>
            </div>
            ${n ? `<div class="pd-ruta__paradas">
              ${ps.slice(0, 3).map((p, j) => `
                <div class="pd-ruta__parada"><span class="pd-ruta__num">${j + 1}</span><span class="pd-ruta__nombre">${esc(p.nombre || "Sin nombre")}</span></div>`).join("")}
              ${n > 3 ? `<p class="pd-ruta__mas">+${n - 3} ${n - 3 === 1 ? "parada más" : "paradas más"}</p>` : ""}
            </div>` : ""}
          </article>`;
      }).join("");
      PD.init(el);
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (b) PD.timelineRuta(lista[b.dataset.i]);
    });
    pintar(rutas);
    montar(destino, el);
    return { el, actualizar: pintar };
  };
})();

/* ===== Mapa de rutas (componentes/mapa-rutas) ===== */
/* MapaRutas (design system: MapaRutas): rutas del día en MapLibre GL, una línea por vehículo con flechas blancas,
   paradas numeradas con Popover, bodega en navy, filtro en chips con el color de cada ruta y leyenda en una línea.
   Requiere maplibre-gl (JS + CSS) cargado antes, p. ej.:
     <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
     <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
   Se trazan líneas rectas entre paradas (salida → paradas por secuencia → regreso) para no depender de un ruteador. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  // Mapa base claro y sin color de OpenFreeMap (datos de OpenStreetMap, gratis y sin clave).
  // No usamos tile.openstreetmap.org: bloquea (403) las apps que no cumplen su política de uso.
  const ESTILO_URL = "https://tiles.openfreemap.org/styles/positron";
  const FUENTE = ["Noto Sans Bold"];
  const CAPAS = ["pd-lineas", "pd-flechas", "pd-puntos", "pd-numeros"];
  const SERIES = ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-8"];
  /** Token del color de la ruta i (el mismo que en TarjetaRuta). */
  const tokenRuta = (r, i) => (PD.colorRuta ? PD.colorRuta(i, r) : SERIES[i % SERIES.length]);
  const km = (n) => Number(n || 0).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const ATENUADO = 0.15;

  /** Flecha blanca de dirección dibujada en canvas (va encima de la línea de la ruta). */
  const flecha = (color) => {
    const c = document.createElement("canvas");
    c.width = 24; c.height = 24;
    const x = c.getContext("2d");
    x.translate(12, 12);
    x.beginPath();
    x.moveTo(-5, -6); x.lineTo(5, 0); x.lineTo(-5, 6);
    x.strokeStyle = color; x.lineWidth = 3; x.lineCap = "round"; x.lineJoin = "round"; x.stroke();
    return x.getImageData(0, 0, 24, 24);
  };

  /** Mapa con las rutas de cada vehículo.
      rutas: [{ vanId: "VAN-01", bodega: "Bodega Norte", inicio?: { lat, lon }, distanciaKm?: 48.4,
                paradas: [{ cliente, lat, lon, seq }] }]
        inicio = ubicación de la bodega: dibuja la bodega y cierra la ruta (salida y regreso).
        ruta.color solo se respeta si es un token ("series-3"); si no, series-1, series-2… en orden, sin series-7.
      centro: [lon, lat] (por defecto Guadalajara [-103.35, 20.67]), zoom: 9,
      rectas: true dibuja las líneas punteadas (tramos sin ruteo por calle).
      minimapa ya no aplica (las rutas de un día caben en una vista).
      Regresa { el, mapa (maplibregl.Map o null), filtrar(vanId | "ALL") }. */
  PD.mapaRutas = (destino, {
    rutas = [], centro = [-103.35, 20.67], zoom = 9, rectas = false,
  } = {}) => {
    const conToken = rutas.map((r, i) => ({ r, token: tokenRuta(r, i) }));
    const n = (r) => (r.paradas || []).length;
    const el = html(`
      <div class="pd-mapa">
        <div class="pd-mapa__filtro" role="group" aria-label="Filtrar por vehículo">
          <button type="button" class="pd-chip-toggle" data-pd-ready="1" data-van="ALL" aria-pressed="true">Todas</button>
          ${conToken.map(({ r, token }) => `<button type="button" class="pd-chip-toggle" data-pd-ready="1" data-van="${esc(r.vanId)}" aria-pressed="false"><span class="pd-mapa__punto" style="--c:var(--${token})"></span>${esc(r.vanId)}</button>`).join("")}
        </div>
        <div class="pd-mapa__lienzo">
          <div class="pd-mapa__mapa"></div>
          ${rutas.length ? `<div class="pd-mapa__leyenda">${conToken.map(({ r, token }) => `
            <span class="pd-mapa__ley" data-van="${esc(r.vanId)}" style="--c:var(--${token})"><i></i><b>${esc(r.vanId)}</b>${n(r)} ${n(r) === 1 ? "parada" : "paradas"}${r.distanciaKm != null ? ` · ${km(r.distanciaKm)} km` : ""}</span>`).join("")}</div>` : ""}
          <div class="pd-mapa__cargando"><div><span class="pd-mapa__spin"></span>Cargando mapa…</div></div>
        </div>
      </div>`);
    const lienzo = el.querySelector(".pd-mapa__lienzo");
    const cont = el.querySelector(".pd-mapa__mapa");
    const cargando = el.querySelector(".pd-mapa__cargando");
    const chips = [...el.querySelectorAll(".pd-mapa__filtro button")];
    montar(destino, el);

    let filtro = "ALL";
    let mapa = null;
    const marcadores = []; // { van, marker }

    const sinMapa = () => {
      cargando.hidden = true;
      if (lienzo.querySelector(".pd-mapa__sin")) return;
      lienzo.insertAdjacentHTML("beforeend", `<div class="pd-mapa__sin">${ico("map-off")}<b>No se pudo cargar el mapa</b><p>Revisa tu conexión y vuelve a intentarlo.</p></div>`);
      PD.icons();
    };

    const aplicarFiltro = () => {
      chips.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.van === filtro)));
      el.querySelectorAll(".pd-mapa__ley").forEach((l) => l.classList.toggle("is-atenuado", filtro !== "ALL" && l.dataset.van !== filtro));
      marcadores.forEach((m) => (m.marker.getElement().style.opacity = filtro === "ALL" || m.van === filtro ? "" : String(ATENUADO)));
      if (!mapa || !mapa.getLayer("pd-puntos")) return;
      // Las demás rutas se atenúan, no desaparecen
      const op = filtro === "ALL" ? 1 : ["case", ["==", ["get", "van"], filtro], 1, ATENUADO];
      mapa.setPaintProperty("pd-lineas", "line-opacity", op);
      mapa.setPaintProperty("pd-flechas", "icon-opacity", op);
      mapa.setPaintProperty("pd-puntos", "circle-opacity", op);
      mapa.setPaintProperty("pd-puntos", "circle-stroke-opacity", op);
      if (mapa.getLayer("pd-numeros")) mapa.setPaintProperty("pd-numeros", "text-opacity", op);
    };
    function filtrar(van = "ALL") {
      filtro = van || "ALL";
      aplicarFiltro();
    }
    chips.forEach((b) => b.addEventListener("click", () => filtrar(b.dataset.van)));

    const gl = window.maplibregl;
    if (!gl) {
      console.warn("Polydata: PD.mapaRutas necesita maplibre-gl.js y maplibre-gl.css (unpkg, versión fija) antes de polydata.js");
      sinMapa();
      chips.forEach((b) => (b.disabled = true));
      return { el, mapa: null, filtrar };
    }

    /* ---------- GeoJSON ---------- */
    const puntos = { type: "FeatureCollection", features: [] };
    const lineas = { type: "FeatureCollection", features: [] };
    let idPunto = 0;
    conToken.forEach(({ r, token }) => {
      const color = PD.token(token);
      const ps = (r.paradas || []).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon))
        .slice().sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
      ps.forEach((p, j) => puntos.features.push({
        type: "Feature",
        properties: { id: ++idPunto, van: r.vanId, cliente: p.cliente || "Pedido", seq: p.seq ?? j + 1, total: ps.length, color },
        geometry: { type: "Point", coordinates: [p.lon, p.lat] },
      }));
      const coords = ps.map((p) => [p.lon, p.lat]);
      const ini = r.inicio && Number.isFinite(r.inicio.lat) ? [r.inicio.lon, r.inicio.lat] : null;
      if (ini) { coords.unshift(ini); coords.push(ini); }
      if (coords.length >= 2) lineas.features.push({
        type: "Feature", properties: { van: r.vanId, color }, geometry: { type: "LineString", coordinates: coords },
      });
    });

    /* ---------- Mapa ---------- */
    mapa = new gl.Map({ container: cont, style: ESTILO_URL, center: centro, zoom, attributionControl: { compact: true } });
    let numerosHtml = false;
    let listo = false;
    let elegido = 0;

    const encuadrar = () => {
      const cs = [...puntos.features.map((f) => f.geometry.coordinates), ...lineas.features.flatMap((f) => f.geometry.coordinates)];
      if (!cs.length) return;
      const b = cs.reduce((acc, c) => acc.extend(c), new gl.LngLatBounds(cs[0], cs[0]));
      mapa.fitBounds(b, { padding: 48, duration: 0, maxZoom: 15 });
    };

    // Si no cargan las fuentes del mapa, los números van como HTML encima de cada círculo
    const ponerNumerosHtml = () => {
      if (numerosHtml) return;
      numerosHtml = true;
      if (mapa.getLayer("pd-numeros")) mapa.setLayoutProperty("pd-numeros", "visibility", "none");
      puntos.features.forEach((f) => {
        const n = document.createElement("div");
        n.className = "pd-mapa__num";
        n.textContent = f.properties.seq;
        marcadores.push({ van: f.properties.van, marker: new gl.Marker({ element: n, anchor: "center" }).setLngLat(f.geometry.coordinates).addTo(mapa) });
      });
      aplicarFiltro();
    };
    const marcarElegido = (id) => {
      elegido = id;
      if (mapa.getLayer("pd-puntos")) mapa.setPaintProperty("pd-puntos", "circle-stroke-width", ["case", ["==", ["get", "id"], elegido], 4, 2.5]);
    };

    mapa.on("error", (e) => {
      const msg = String((e && e.error && (e.error.message || e.error.url)) || "");
      if (/pbf|glyph|font/i.test(msg)) ponerNumerosHtml();
      else if (!listo && msg.includes("openfreemap") && /style/i.test(msg)) sinMapa();
    });

    mapa.on("load", () => {
      listo = true;
      const ink = PD.token("ink");
      const blanco = PD.token("white");
      mapa.addImage("pd-flecha", flecha(blanco), { pixelRatio: 2 });
      mapa.addSource("pd-puntos", { type: "geojson", data: puntos });
      mapa.addSource("pd-lineas", { type: "geojson", data: lineas });
      mapa.addLayer({
        id: "pd-lineas", type: "line", source: "pd-lineas",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-width": 6, "line-color": ["get", "color"], ...(rectas ? { "line-dasharray": [2, 1.5] } : {}) },
      });
      mapa.addLayer({
        id: "pd-flechas", type: "symbol", source: "pd-lineas",
        layout: {
          "symbol-placement": "line", "symbol-spacing": 90, "icon-image": "pd-flecha", "icon-size": 0.8,
          "icon-allow-overlap": true, "icon-rotation-alignment": "map", "icon-keep-upright": false,
        },
      });
      mapa.addLayer({
        id: "pd-puntos", type: "circle", source: "pd-puntos",
        paint: { "circle-radius": 11, "circle-color": blanco, "circle-stroke-color": ["get", "color"], "circle-stroke-width": 2.5 },
      });
      mapa.addLayer({
        id: "pd-numeros", type: "symbol", source: "pd-puntos",
        layout: { "text-field": ["to-string", ["get", "seq"]], "text-font": FUENTE, "text-size": 12, "text-allow-overlap": true, "text-ignore-placement": true },
        paint: { "text-color": ink },
      });

      // Bodega: cuadro navy con almacén blanco y su nombre
      conToken.forEach(({ r }) => {
        if (!r.inicio || !Number.isFinite(r.inicio.lat)) return;
        const m = html(`<div class="pd-mapa__bodega"><span class="pd-mapa__bodega-ico">${ico("warehouse")}</span><span class="pd-mapa__bodega-txt">${esc(r.bodega || r.vanId)}</span></div>`);
        marcadores.push({ van: r.vanId, marker: new gl.Marker({ element: m, anchor: "top", offset: [0, -14] }).setLngLat([r.inicio.lon, r.inicio.lat]).addTo(mapa) });
      });
      PD.icons();

      // Clic en una parada: Popover con nombre y "VAN-01 · Parada 3 de 6"; la parada engrosa su borde
      mapa.on("click", "pd-puntos", (e) => {
        const f = e.features && e.features[0];
        if (!f) return;
        const p = f.properties;
        marcarElegido(p.id);
        new gl.Popup({ closeButton: false, closeOnClick: true, offset: 16, className: "pd-mapa__pop", maxWidth: "280px" })
          .setLngLat(f.geometry.coordinates)
          .setHTML(`<b>${esc(p.cliente)}</b><span><code>${esc(p.van)}</code> · Parada ${esc(p.seq)} de ${esc(p.total)}</span>`)
          .on("close", () => elegido === p.id && marcarElegido(0))
          .addTo(mapa);
      });
      mapa.on("mouseenter", "pd-puntos", () => (mapa.getCanvas().style.cursor = "pointer"));
      mapa.on("mouseleave", "pd-puntos", () => (mapa.getCanvas().style.cursor = ""));

      mapa.addControl(new gl.NavigationControl({ showCompass: false }), "top-right");
      mapa.addControl(new gl.FullscreenControl({ container: lienzo }), "top-right");
      mapa.addControl(new gl.ScaleControl({ unit: "metric" }), "bottom-right");

      mapa.resize();
      encuadrar();
      aplicarFiltro();
      mapa.once("idle", () => (cargando.hidden = true));
    });

    return { el, mapa, filtrar };
  };
})();

/* ===== Planner graph (pensando) (componentes/planner-graph) ===== */
/* Proceso (design system: Proceso): lo que hace el agente mientras responde. Conserva la API de PD.plannerGraph,
   pero en lugar del grafo animado muestra el paso actual, "Listo · N pasos" o el error, con el registro al abrirlo. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  /** Registro del trabajo del agente. destino: selector o elemento (opcional; si no se pasa,
      el elemento queda sin montar en .el para que lo coloques tú).
      Regresa { el, paso(texto), terminar(), error(texto, comoSeguir), reiniciar() }:
        · paso("Consultando ventas")    agrega un paso y lo muestra como paso actual
                                        (repetir el mismo texto no hace nada; después de terminar, empieza de nuevo)
        · terminar()                    "Listo · N pasos" con palomita
        · error(texto, comoSeguir)      marca el paso en curso como error y abre la alerta:
                                        qué pasó (texto) y cómo seguir (por defecto "Vuelve a intentarlo o cambia la pregunta.")
        · reiniciar()                   borra el registro */
  PD.plannerGraph = (destino) => {
    const el = html(`
      <div class="pd-proceso">
        <div class="pd-proceso__caja" role="status" aria-live="polite">
          <button type="button" class="pd-proceso__cab" aria-expanded="false"></button>
          <ol class="pd-proceso__lista" hidden></ol>
        </div>
        <div class="pd-proceso__alerta" role="alert" hidden>${ico("circle-alert")}<div><b></b><span></span></div></div>
      </div>`);
    const cab = el.querySelector(".pd-proceso__cab");
    const lista = el.querySelector(".pd-proceso__lista");
    const alerta = el.querySelector(".pd-proceso__alerta");

    let pasos = [];           // textos en orden
    let estado = "vacio";     // vacio | trabajando | listo | error
    let abierto = false;

    const nPasos = () => `${pasos.length} ${pasos.length === 1 ? "paso" : "pasos"}`;
    const pintar = () => {
      el.classList.toggle("is-abierto", abierto);
      cab.setAttribute("aria-expanded", String(abierto));
      lista.hidden = !abierto || !pasos.length;
      const flecha = `<span class="pd-proceso__flecha">${ico("chevron-down")}</span>`;
      if (estado === "listo") cab.innerHTML = `<span class="pd-proceso__ok">${ico("check")}</span><span class="pd-proceso__texto">Listo · ${nPasos()}</span>${flecha}`;
      else if (estado === "error") cab.innerHTML = `<span class="pd-proceso__mal">${ico("circle-x")}</span><span class="pd-proceso__texto">Se detuvo · ${nPasos()}</span>${flecha}`;
      else cab.innerHTML = `<span class="pd-proceso__spin" aria-hidden="true"></span><span class="pd-proceso__texto">${esc(pasos[pasos.length - 1] || "Trabajando…")}</span>${pasos.length ? flecha : ""}`;
      lista.innerHTML = pasos.map((p, i) => {
        const ultimo = i === pasos.length - 1;
        if (ultimo && estado === "error") return `<li class="is-error">${ico("circle-x")}<span>${esc(p)}</span><span class="pd-proceso__palabra">Error</span></li>`;
        if (ultimo && estado === "trabajando") return `<li><span class="pd-proceso__spin" aria-hidden="true"></span><span>${esc(p)}</span></li>`;
        return `<li class="is-ok">${ico("check")}<span>${esc(p)}</span></li>`;
      }).join("");
      PD.icons();
    };

    cab.addEventListener("click", () => { abierto = !abierto; pintar(); });

    const ctl = {
      el,
      paso(texto) {
        texto = String(texto ?? "").trim();
        if (!texto) return ctl;
        if (estado === "listo" || estado === "error") ctl.reiniciar();
        if (pasos.includes(texto)) return ctl;
        pasos.push(texto);
        estado = "trabajando";
        pintar();
        return ctl;
      },
      terminar() {
        estado = "listo";
        pintar();
        return ctl;
      },
      error(texto = "No se pudo completar la consulta", comoSeguir = "Vuelve a intentarlo o cambia la pregunta.") {
        estado = "error";
        alerta.hidden = false;
        alerta.querySelector("b").textContent = texto;
        alerta.querySelector("span").textContent = comoSeguir || "";
        pintar();
        return ctl;
      },
      reiniciar() {
        pasos = [];
        estado = "vacio";
        abierto = false;
        alerta.hidden = true;
        pintar();
        return ctl;
      },
    };

    pintar();
    if (destino) montar(destino, el);
    return ctl;
  };
})();

/* ===== Historial de conversaciones (componentes/historial-chat) ===== */
/* HistorialConversaciones (design system: HistorialConversaciones): cajón izquierdo con las conversaciones anteriores
   del agente: buscar, abrir, borrar con confirmación en la fila y empezar una nueva. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html } = PD;

  /** "hace un momento" · "hace 12 min" · "hace 3 h" · "ayer" · "hace 5 días" · "14 oct 2026" */
  PD.tiempoRelativo = (fecha) => {
    const d = fecha instanceof Date ? fecha : new Date(fecha);
    const s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return "hace un momento";
    if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
    if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
    const dias = Math.floor(s / 86400);
    if (dias < 2) return "ayer";
    if (dias < 31) return `hace ${dias} días`;
    return PD.fechaCorta(d);
  };

  const agrupar = (lista) => {
    const g = { Hoy: [], Ayer: [], "Esta semana": [], Antes: [] };
    const ahora = Date.now();
    lista.forEach((c) => {
      const dias = Math.floor((ahora - new Date(c.fecha).getTime()) / 86400000);
      (dias < 1 ? g.Hoy : dias < 2 ? g.Ayer : dias < 7 ? g["Esta semana"] : g.Antes).push(c);
    });
    return g;
  };
  const meta = (c) => {
    const n = c.visualizaciones || 0;
    return `${PD.tiempoRelativo(c.fecha)}${n ? ` · ${n} ${n === 1 ? "gráfica" : "gráficas"}` : ""}`;
  };

  /** Cajón de conversaciones (se agrega a <body>, empieza cerrado).
      conversaciones: [{ id, titulo, fecha: Date, visualizaciones }]
      activa: id de la conversación abierta · top: px desde arriba (bajo el encabezado de la página)
      onAbrir(id) / onBorrar(id) / onNueva(): el cajón se cierra solo al abrir o crear.
      Regresa { el, abrir(), cerrar(), actualizar(lista, activa) }. */
  PD.historialChat = ({ conversaciones = [], activa = null, top = 0, onAbrir, onBorrar, onNueva } = {}) => {
    let lista = conversaciones.slice();
    let idActiva = activa;
    let busqueda = "";
    let confirmando = null; // id de la conversación que pide confirmación

    const overlay = html(`<div class="pd-historial-overlay" aria-hidden="true"></div>`);
    const el = html(`
      <aside class="pd-historial" aria-label="Conversaciones" aria-hidden="true">
        <div class="pd-historial__cab">
          <h3 class="pd-historial__titulo">Conversaciones</h3>
          <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon" data-cerrar aria-label="Cerrar">${ico("x")}</button>
        </div>
        <div class="pd-historial__buscar">
          <label class="pd-historial__caja">${ico("search")}<input type="search" placeholder="Buscar…" aria-label="Buscar conversaciones" /></label>
        </div>
        <div class="pd-historial__lista pd-scroll"></div>
        <div class="pd-historial__pie">
          <button type="button" class="pd-btn pd-btn--primary pd-btn--block" data-nueva>${ico("plus")}Nueva conversación</button>
        </div>
      </aside>`);
    const alto = typeof top === "number" ? `${top}px` : top;
    el.style.setProperty("--pd-historial-top", alto);
    overlay.style.setProperty("--pd-historial-top", alto);
    const cont = el.querySelector(".pd-historial__lista");
    const input = el.querySelector("input");

    const borrar = (id) => {
      confirmando = null;
      lista = lista.filter((c) => c.id !== id);
      if (idActiva === id) idActiva = null;
      pintar();
      onBorrar && onBorrar(id);
    };

    const fila = (c) => {
      if (confirmando === c.id) {
        const caja = html(`
          <div class="pd-historial__confirmar" role="alertdialog" aria-label="Confirmar borrado">
            <p>¿Borrar «${esc(c.titulo)}»? No se puede deshacer.</p>
            <div>
              <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm" data-no>Cancelar</button>
              <button type="button" class="pd-btn pd-btn--danger pd-btn--sm" data-si>Borrar</button>
            </div>
          </div>`);
        caja.querySelector("[data-no]").addEventListener("click", () => { confirmando = null; pintar(); });
        caja.querySelector("[data-si]").addEventListener("click", () => borrar(c.id));
        caja.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); confirmando = null; pintar(); } });
        return caja;
      }
      const item = html(`
        <div class="pd-historial__item${c.id === idActiva ? " is-activo" : ""}" tabindex="0" role="button"${c.id === idActiva ? ` aria-current="true"` : ""}>
          <span class="pd-historial__info">
            <span class="pd-historial__nombre" title="${esc(c.titulo)}">${esc(c.titulo)}</span>
            <span class="pd-historial__meta">${esc(meta(c))}</span>
          </span>
          <button type="button" class="pd-btn pd-btn--ghost pd-btn--sm pd-btn--icon pd-historial__borrar" aria-label="Borrar conversación">${ico("trash-2")}</button>
        </div>`);
      const abrirConv = () => {
        confirmando = null;
        idActiva = c.id;
        ctl.cerrar();
        onAbrir && onAbrir(c.id);
      };
      item.addEventListener("click", abrirConv);
      item.addEventListener("keydown", (e) => { if (e.target === item && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirConv(); } });
      item.querySelector(".pd-historial__borrar").addEventListener("click", (e) => {
        e.stopPropagation();
        confirmando = c.id;
        pintar();
        const no = cont.querySelector("[data-no]");
        no && no.focus();
      });
      return item;
    };

    const pintar = () => {
      const q = busqueda.trim().toLowerCase();
      const filtradas = lista.filter((c) => String(c.titulo || "").toLowerCase().includes(q));
      cont.textContent = "";
      if (!filtradas.length) {
        cont.appendChild(html(q && lista.length
          ? `<div class="pd-historial__vacio">${ico("search-x")}<b>No hay conversaciones con ese título.</b></div>`
          : `<div class="pd-historial__vacio">${ico("message-square")}<b>Aún no hay conversaciones</b><span>Tus preguntas se guardan aquí.</span></div>`));
      } else {
        const grupos = agrupar(filtradas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
        Object.entries(grupos).forEach(([nombre, convs]) => {
          if (!convs.length) return;
          const g = html(`<div><p class="pd-historial__grupo">${esc(nombre)}</p></div>`);
          convs.forEach((c) => g.appendChild(fila(c)));
          cont.appendChild(g);
        });
      }
      PD.icons();
    };

    const tecla = (e) => { if (e.key === "Escape" && el.classList.contains("is-open")) ctl.cerrar(); };

    const ctl = {
      el,
      abrir() {
        confirmando = null;
        pintar();
        overlay.classList.add("is-open");
        el.classList.add("is-open");
        el.setAttribute("aria-hidden", "false");
        document.addEventListener("keydown", tecla);
        setTimeout(() => input.focus({ preventScroll: true }), 200);
        return ctl;
      },
      cerrar() {
        confirmando = null;
        overlay.classList.remove("is-open");
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
        document.removeEventListener("keydown", tecla);
        return ctl;
      },
      actualizar(nueva, activaNueva) {
        if (nueva) lista = nueva.slice();
        if (activaNueva !== undefined) idActiva = activaNueva;
        pintar();
        return ctl;
      },
    };

    overlay.addEventListener("click", () => ctl.cerrar());
    el.querySelector("[data-cerrar]").addEventListener("click", () => ctl.cerrar());
    el.querySelector("[data-nueva]").addEventListener("click", () => {
      idActiva = null;
      ctl.cerrar();
      onNueva && onNueva();
    });
    input.addEventListener("input", () => { busqueda = input.value; confirmando = null; pintar(); });

    document.body.append(overlay, el);
    pintar();
    return ctl;
  };
})();

/* ===== AI Chat (componentes/chat-ia) ===== */
/* AI Chat (design system: Mensajes, CajaTexto, TarjetaPregunta, Proceso y HistorialConversaciones): conversación con el
   agente. Usuario en burbuja surface; agente sin burbuja con el monograma, cifras clave por papel arriba del texto, la gráfica
   o tabla dentro de la respuesta (con "Ampliar" en modal) y el detalle en el desplegable "Cómo lo calculé". El modo panel
   (visualización al centro, botón flotante y cajón derecho), las sugerencias rosas y el fondo decorativo ya no aplican.
   Sin backend: `responder` simula las respuestas. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const relativo = (f) => (PD.tiempoRelativo ? PD.tiempoRelativo(f) : PD.fechaCorta(new Date(f)));

  /* ───────── Piezas sueltas ───────── */

  const listaKpis = (m) => (Array.isArray(m.kpi) ? m.kpi : m.kpi ? [m.kpi] : []);

  /** Valor de una cifra clave: "$86.3 M", "97.4 %", "2,140 pzas". */
  const valorKpi = (k) => {
    if (k.valor === null || k.valor === undefined || k.valor === "") return "—";
    const v = Number(k.valor);
    if (k.tipo === "monetario") return `$${PD.formato(v, Math.abs(v) >= 1e6 ? "compacto" : "num")}`;
    if (k.tipo === "porcentaje") return `${v.toLocaleString("es-MX", { maximumFractionDigits: 1 })} %`;
    return v.toLocaleString("es-MX", { maximumFractionDigits: 1 });
  };
  /** Cifra clave. k: { etiqueta, valor, tipo: "monetario"|"porcentaje"|"unidades", unidad,
      papel: "actual" (por defecto) | "forecast" | "compare" } */
  const kpiHtml = (k) => {
    const papel = ["forecast", "compare"].includes(k.papel) ? ` is-${k.papel}` : "";
    const unidad = k.unidad && k.tipo !== "monetario" && k.tipo !== "porcentaje" ? `<span class="pd-chat-kpi__unidad">${esc(k.unidad)}</span>` : "";
    return `<div class="pd-chat-kpi"><p class="pd-chat-kpi__valor${papel}">${esc(valorKpi(k))}${unidad}</p><p class="pd-chat-kpi__label">${esc(k.etiqueta)}</p></div>`;
  };

  /** Texto de una celda de tabla según su formato. */
  const fmtCelda = (v, tipo) => (v === null || v === undefined ? "—"
    : tipo === "monetario" ? PD.formato(Number(v), "moneda2")
    : tipo === "porcentaje" ? `${Number(v).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`
    : typeof v === "number" ? PD.formato(v, "num") : String(v));

  /** Descarga una tabla { columnas, filas } como CSV. */
  const descargarCsv = (t, nombre = "tabla") => {
    const cel = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const txt = [t.columnas.map((c) => cel(c.label)).join(","), ...t.filas.map((f) => t.columnas.map((c) => cel(f[c.key])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + txt], { type: "text/csv;charset=utf-8" }));
    a.download = `${nombre}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  /** Tabla del chat (usa PD.tablaFiltros si existe; si no, una Tabla mínima). */
  const tabla = (destino, t, modo = "inline") => {
    if (PD.tablaFiltros) return PD.tablaFiltros(destino, { columnas: t.columnas, filas: t.filas, modo });
    const el = html(`
      <div class="pd-chat-ia__tabla"><table class="pd-table" data-pd-managed>
        <thead><tr>${t.columnas.map((c) => `<th>${esc(c.label)}</th>`).join("")}</tr></thead>
        <tbody>${t.filas.map((f) => `<tr>${t.columnas.map((c) => `<td>${esc(fmtCelda(f[c.key], c.formato))}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>`);
    return montar(destino, el);
  };

  /** Tabla con "Ampliar" arriba a la derecha (abre la tabla en un modal casi a pantalla completa). */
  const bloqueTabla = (destino, t) => {
    const el = html(`<div class="pd-chat-ia__bloque">
      <div class="pd-chat-ia__bloque-cab"><span>${PD.formato(t.filas.length)} filas</span>
        <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm">${ico("maximize-2")}Ampliar</button></div>
      <div class="pd-chat-ia__bloque-cuerpo"></div></div>`);
    montar(destino, el);
    tabla(el.querySelector(".pd-chat-ia__bloque-cuerpo"), t, "inline");
    el.querySelector("button").addEventListener("click", () => {
      const caja = html(`<div class="pd-viz-modal"><div class="pd-viz-modal__barra"><span>${PD.formato(t.filas.length)} filas</span><span data-exportar></span></div><div class="pd-viz-modal__graf pd-viz-modal__graf--tabla"></div></div>`);
      PD.modal({ titulo: t.titulo || "Tabla", contenido: caja, acciones: [], ancho: 1100 });
      if (PD.menuExportar) PD.menuExportar(caja.querySelector("[data-exportar]"), { opciones: [{ etiqueta: "CSV", detalle: "Tabla completa", icono: "file-down", onClick: () => descargarCsv(t, t.titulo) }] });
      tabla(caja.querySelector(".pd-viz-modal__graf"), t, "panel");
    });
    return el;
  };

  /** Desplegable final "Cómo lo calculé": el detalle en palabras y, si hay tabla, "Descargar CSV". */
  const desplegable = (destino, texto, t) => {
    const el = html(`
      <div class="pd-chat-ia__det">
        <div class="pd-chat-ia__det-barra">
          <button type="button" class="pd-chat-ia__det-btn" aria-expanded="false">${ico("chevron-right")}Cómo lo calculé</button>
          ${t ? `<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-csv>${ico("download")}Descargar CSV</button>` : ""}
        </div>
        <div class="pd-chat-ia__det-texto" hidden>${esc(texto)}</div>
      </div>`);
    const btn = el.querySelector(".pd-chat-ia__det-btn");
    btn.addEventListener("click", () => {
      const abierto = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(abierto));
      el.querySelector(".pd-chat-ia__det-texto").hidden = !abierto;
    });
    const csv = el.querySelector("[data-csv]");
    if (csv) csv.addEventListener("click", () => descargarCsv(t));
    return montar(destino, el);
  };

  /** Ícono de la tarjeta de pregunta según el tipo de análisis. */
  const iconoPregunta = (q) => {
    const s = q.toLowerCase();
    return /predic|pronóstic|demanda/.test(s) ? "trending-up"
      : /caída|compar|respecto|vs\.?/.test(s) ? "git-compare"
      : /mensual|por mes|año/.test(s) ? "calendar-days"
      : /top|mayores|ranking|\b\d+\b/.test(s) ? "list-ordered"
      : "message-circle-question";
  };

  /** "Hoy, 10:42" · "Ayer, 18:05" · "3 nov 2026, 09:12" */
  const separador = (f) => {
    const d = new Date(f);
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const dia = new Date(d); dia.setHours(0, 0, 0, 0);
    const dias = Math.round((hoy - dia) / 86400000);
    const hora = d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
    return `${dias === 0 ? "Hoy" : dias === 1 ? "Ayer" : PD.fechaCorta(d)}, ${hora}`;
  };

  /* ───────── Respuestas de ejemplo (Replenisher) ───────── */

  const EJ = {
    sucursales: {
      texto: "Las 5 sucursales con mayores ingresos en los últimos 12 meses suman $70.9 M. CDMX-01 Polanco lidera con $18.4 M, 16% por encima de la segunda.",
      viz: { tipo: "barras-h", titulo: "Top 5 sucursales por ingresos", subtitulo: "Últimos 12 meses · MXN", formato: "moneda",
        etiquetas: ["CDMX-01 Polanco", "MTY-03 San Pedro", "GDL-02 Andares", "CDMX-07 Santa Fe", "PUE-01 Angelópolis"],
        series: [{ nombre: "Ingresos", datos: [18420000, 15930000, 14210000, 12780000, 9560000], papel: "actual" }] },
    },
    mensuales: {
      texto: "En lo que va de 2026 las ventas suman $468.2 M, 6.8% más que en el mismo periodo de 2025. Junio fue el mes más alto.",
      detalle: "Se consideran ventas netas (sin devoluciones) de las 24 sucursales activas. Octubre incluye datos hasta el día 21, por eso se ve más bajo.",
      viz: { tipo: "linea", titulo: "Ventas mensuales", subtitulo: "Enero a octubre · 2026 vs. 2025", formato: "moneda",
        etiquetas: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct"],
        series: [
          { nombre: "2026", datos: [44.1, 42.8, 47.5, 48.2, 51.9, 54.3, 50.6, 49.8, 46.7, 32.3].map((v) => v * 1e6), papel: "actual" },
          { nombre: "2025", datos: [41.2, 40.9, 44.0, 45.6, 47.8, 50.1, 48.3, 46.2, 44.9, 46.0].map((v) => v * 1e6), papel: "compare" },
        ] },
    },
    productos: {
      texto: "Estos son los 5 productos con mayor predicción de demanda para noviembre. SKU-1001 y SKU-1047 tendrían cobertura menor a 10 días con el inventario actual.",
      tabla: {
        columnas: [
          { key: "sku", label: "SKU", formato: "texto" }, { key: "producto", label: "Producto", formato: "texto" },
          { key: "categoria", label: "Categoría", formato: "texto" }, { key: "prediccion", label: "Predicción (pzas)", formato: "unidades" },
          { key: "inventario", label: "Inventario actual", formato: "unidades" }, { key: "venta", label: "Venta esperada", formato: "monetario" },
        ],
        filas: [
          { sku: "SKU-1001", producto: "Paracetamol 500 mg 20 tab", categoria: "Analgésicos", prediccion: 12840, inventario: 3920, venta: 513600 },
          { sku: "SKU-1047", producto: "Omeprazol 20 mg 14 cáps", categoria: "Gastro", prediccion: 9310, inventario: 2870, venta: 698250 },
          { sku: "SKU-1112", producto: "Loratadina 10 mg 10 tab", categoria: "Antialérgicos", prediccion: 8650, inventario: 6100, venta: 380600 },
          { sku: "SKU-1203", producto: "Electrolitos orales 625 ml", categoria: "Hidratación", prediccion: 7980, inventario: 8450, venta: 271320 },
          { sku: "SKU-1088", producto: "Ibuprofeno 400 mg 10 tab", categoria: "Analgésicos", prediccion: 7420, inventario: 4010, venta: 333900 },
        ],
      },
    },
    caida: {
      texto: "7 de 24 tiendas venden menos este semestre que en el mismo semestre de 2025. La caída más fuerte es CDMX-12 Tlalpan (−14.2%).",
      detalle: "Se compara mayo–octubre 2026 contra mayo–octubre 2025, solo con tiendas abiertas en ambos periodos (se excluyen 2 aperturas de 2026).",
      dashboard: {
        graficas: [
          { tipo: "barras", titulo: "Ventas por semestre", subtitulo: "Tiendas con caída · MXN", formato: "moneda",
            etiquetas: ["CDMX-12", "TOL-02", "QRO-04", "CDMX-05", "MTY-08", "GDL-06", "VER-01"],
            series: [
              { nombre: "S2 2025", datos: [9.8, 7.4, 8.9, 11.2, 10.1, 6.9, 5.8].map((v) => v * 1e6), papel: "compare" },
              { nombre: "S2 2026", datos: [8.41, 6.5, 8.03, 10.31, 9.42, 6.48, 5.55].map((v) => v * 1e6), papel: "actual" },
            ] },
          { tipo: "barras-h", titulo: "Variación vs. año anterior", subtitulo: "Porcentaje", formato: "pct100",
            etiquetas: ["CDMX-12", "TOL-02", "QRO-04", "CDMX-05", "MTY-08", "GDL-06", "VER-01"],
            series: [{ nombre: "Variación", datos: [-14.2, -12.2, -9.8, -7.9, -6.7, -6.1, -4.3], papel: "actual" }] },
        ],
        kpis: [
          { etiqueta: "Tiendas con caída", valor: 7, tipo: "unidades", unidad: "de 24" },
          { etiqueta: "Caída promedio", valor: -8.74, tipo: "porcentaje" },
          { etiqueta: "Venta perdida", valor: 4870000, tipo: "monetario" },
        ],
        tabla: {
          columnas: [
            { key: "tienda", label: "Tienda", formato: "texto" }, { key: "region", label: "Región", formato: "texto" },
            { key: "ant", label: "S2 2025", formato: "monetario" }, { key: "act", label: "S2 2026", formato: "monetario" },
            { key: "var", label: "Variación", formato: "porcentaje" },
          ],
          filas: [
            ["CDMX-12 Tlalpan", "Centro", 9800000, 8410000, -14.2], ["TOL-02 Metepec", "Centro", 7400000, 6500000, -12.2],
            ["QRO-04 Juriquilla", "Bajío", 8900000, 8030000, -9.8], ["CDMX-05 Coyoacán", "Centro", 11200000, 10310000, -7.9],
            ["MTY-08 Cumbres", "Norte", 10100000, 9420000, -6.7], ["GDL-06 Zapopan", "Occidente", 6900000, 6480000, -6.1],
            ["VER-01 Boca del Río", "Golfo", 5800000, 5550000, -4.3],
          ].map(([tienda, region, ant, act, v]) => ({ tienda, region, ant, act, var: v })),
        },
      },
    },
    fillRate: {
      texto: "El fill rate de la semana del 13 al 19 de octubre fue de 97.4%, 0.6 puntos arriba de la semana anterior.",
      kpi: { etiqueta: "Fill rate semanal", valor: 97.4, tipo: "porcentaje" },
    },
    inventario: {
      texto: "El valor del inventario disponible hoy en las 24 sucursales es de $86.3 M.",
      kpi: { etiqueta: "Valor de inventario", valor: 86312450.5, tipo: "monetario" },
    },
    resumen: {
      texto: "Este es el resumen de abasto de la semana para todas las sucursales.",
      kpi: [
        { etiqueta: "Fill rate", valor: 97.4, tipo: "porcentaje" },
        { etiqueta: "Venta negada", valor: 2140, tipo: "unidades", unidad: "pzas" },
        { etiqueta: "Valor de inventario", valor: 86312450, tipo: "monetario" },
        { etiqueta: "Días de cobertura", valor: 23.5, tipo: "unidades", unidad: "días" },
      ],
    },
    sinDatos: {
      texto: "No encontré ventas registradas para ese período. El histórico disponible empieza en enero de 2021.",
      sinDatos: true,
    },
    dona: {
      texto: "Analgésicos concentran el 31% de la venta del mes; le siguen Gastro (19%) y Antialérgicos (15%).",
      viz: { tipo: "dona", titulo: "Venta por categoría", subtitulo: "Octubre 2026", formato: "moneda",
        etiquetas: ["Analgésicos", "Gastro", "Antialérgicos", "Hidratación", "Vitaminas", "Otros"],
        series: [{ nombre: "Venta", datos: [14.5, 8.9, 7.0, 5.6, 4.7, 6.1].map((v) => v * 1e6) }] },
    },
  };
  const ORDEN = ["fillRate", "sucursales", "productos", "caida", "dona", "resumen"];
  let ciclo = 0;

  /** Respuesta de ejemplo según palabras de la pregunta (o en ciclo). */
  const respuestaEjemplo = (pregunta) => {
    const q = pregunta.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    let k =
      /2019|2018|sin datos/.test(q) ? "sinDatos"
      : /sucursal.*ingres|ingres.*sucursal/.test(q) ? "sucursales"
      : /mensual|por mes/.test(q) ? "mensuales"
      : /prediccion|demanda/.test(q) ? "productos"
      : /caida|semestre/.test(q) ? "caida"
      : /fill rate|nivel de servicio/.test(q) ? "fillRate"
      : /valor.*inventario|cuanto inventario/.test(q) ? "inventario"
      : /resumen|indicadores|kpi/.test(q) ? "resumen"
      : /categoria|mezcla|participacion/.test(q) ? "dona"
      : ORDEN[ciclo++ % ORDEN.length];
    return JSON.parse(JSON.stringify(EJ[k]));
  };

  /** responder simulado: pasos del planner con pausas y luego la respuesta. */
  const responderEjemplo = async (pregunta, { paso }) => {
    const pasos = ["Entendiendo la pregunta", "Consultando datos de inventario", "Calculando métricas", "Armando la visualización"];
    for (const p of pasos) { await esperar(650 + Math.random() * 500); paso(p); }
    await esperar(700);
    return respuestaEjemplo(pregunta);
  };

  /** Conversaciones de ejemplo para el historial. */
  const conversacionesEjemplo = () => {
    const hace = (min) => new Date(Date.now() - min * 60000);
    let n = 0;
    const turno = (pregunta, clave, min) => [
      { id: `ej-${++n}`, rol: "usuario", texto: pregunta, fecha: hace(min) },
      { id: `ej-${++n}`, rol: "ia", fecha: hace(min - 0.2), ...JSON.parse(JSON.stringify(EJ[clave])) },
    ];
    return [
      { id: "conv-1", titulo: "Ventas mensuales 2026", fecha: hace(12), visualizaciones: 2,
        mensajes: [...turno("Ventas mensuales en lo que va del año", "mensuales", 40), ...turno("¿Cuál fue el fill rate de la semana pasada?", "fillRate", 12)] },
      { id: "conv-2", titulo: "Productos con mayor predicción de demanda", fecha: hace(60 * 27), visualizaciones: 1,
        mensajes: turno("¿Qué 5 productos tienen mayor predicción de demanda el próximo mes?", "productos", 60 * 27) },
      { id: "conv-3", titulo: "Caída de ventas por tienda", fecha: hace(60 * 24 * 3), visualizaciones: 3,
        mensajes: [...turno("Top 5 sucursales por ingresos", "sucursales", 60 * 24 * 3 + 30),
          ...turno("¿Qué tiendas presentan una caída en ventas este semestre respecto al mismo semestre del año pasado?", "caida", 60 * 24 * 3)] },
      { id: "conv-4", titulo: "Ventas de CDMX-01 en 2019", fecha: hace(60 * 24 * 11), visualizaciones: 1,
        mensajes: [
          ...turno("Ventas de CDMX-01 en 2019", "sinDatos", 60 * 24 * 11 + 8),
          { id: "ej-v1", rol: "usuario", texto: "Entonces muéstrame 2021 por trimestre", fecha: hace(60 * 24 * 11) },
          { id: "ej-v2", rol: "ia", texto: "Ventas trimestrales de CDMX-01 en 2021: Q4 fue el más alto con $4.9 M.", vizNoDisponible: true, viz: {}, fecha: hace(60 * 24 * 11 - 0.2) },
        ] },
    ];
  };

  /* ───────── Componente principal ───────── */

  /** Conversación con el agente.
      modulo: nombre del módulo (solo informativo)
      sugerencias: 2 a 4 preguntas de ejemplo: "texto" o { texto, icono } (ícono de Lucide del tipo de análisis)
      responder: async (pregunta, { paso, conversacion }) => ({ texto, detalle, kpi, viz, tabla, dashboard, sinDatos, vizNoDisponible, titulo })
        · paso(texto) agrega un paso a Proceso ("Consultando datos de inventario")
        · kpi: { etiqueta, valor, tipo: "monetario"|"porcentaje"|"unidades", unidad, papel } o un arreglo: cifras clave arriba del texto
        · viz: opciones de PD.vizChat · tabla: { columnas: [{ key, label, formato }], filas }
        · dashboard: { graficas: [viz…], kpis: [kpi…], tabla }: todo dentro de la respuesta
        Si no se pasa, usa respuestas simuladas de Replenisher.
      conversaciones: historial [{ id, titulo, fecha, visualizaciones, mensajes }] (por defecto, ejemplos si no hay responder)
      avatar: imagen del monograma "pd" (por defecto "img/IconoPD.png", como Encabezado)
      top: px del encabezado de la página (el cajón del historial empieza debajo) · alto: alto CSS de la conversación.
      Regresa { el, enviar(texto), nueva(), abrirConversacion(id), conversaciones() }. */
  PD.chatIA = (destino, {
    modulo = "",
    sugerencias = [],
    responder,
    conversaciones,
    avatar = "img/IconoPD.png",
    top = 0,
    alto,
  } = {}) => {
    const simulado = !responder;
    const resp = responder || responderEjemplo;
    let convs = (conversaciones || (simulado ? conversacionesEjemplo() : [])).map((c) => ({
      ...c, fecha: new Date(c.fecha), mensajes: (c.mensajes || []).map((m) => ({ ...m, fecha: new Date(m.fecha || c.fecha) })),
    }));
    let activaId = null;
    let cargando = null;            // { convId, fila }
    let cargandoHistorial = false;
    let historial = null;
    const cache = new Map();        // id de mensaje → elemento
    const procesos = new Map();     // id de mensaje → Proceso que lo produjo
    const monograma = `<img class="pd-chat-ia__avatar" src="${esc(avatar)}" alt="Polydata" />`;

    const pregs = sugerencias.slice(0, 4).map((s) => (typeof s === "object" ? { texto: s.texto, icono: s.icono } : { texto: s }));
    const el = html(`
      <div class="pd-chat-ia" data-modulo="${esc(modulo)}">
        <div class="pd-chat-ia__cab">
          <div class="pd-chat-ia__conv" hidden><p class="pd-chat-ia__conv-titulo"></p><p class="pd-chat-ia__conv-meta"></p></div>
          <div class="pd-chat-ia__acciones">
            <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-accion="historial">${ico("list")}Conversaciones</button>
            <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-accion="nueva">${ico("plus")}Nueva conversación</button>
          </div>
        </div>
        <div class="pd-chat-ia__cuerpo pd-scroll">
          <div class="pd-chat-ia__inicio">
            <h2 class="pd-chat-ia__h2">¿Qué quieres explorar hoy?</h2>
            <p class="pd-chat-ia__privacidad">El modelo de lenguaje no accede a los datos de tu empresa, pero sí procesa lo que escribas en el chat: evita incluir información sensible en tus preguntas.</p>
            ${pregs.length ? `<p class="pd-chat-ia__eyebrow">Prueba con</p>
            <div class="pd-preguntas">${pregs.map((p) => `<button type="button" class="pd-pregunta"><span class="pd-pregunta__ic">${ico(p.icono || iconoPregunta(p.texto))}</span><span>${esc(p.texto)}</span></button>`).join("")}</div>` : ""}
          </div>
          <div class="pd-chat-ia__lista" hidden></div>
        </div>
        <div class="pd-chat-ia__entrada">
          <div class="pd-caja-texto">
            <textarea rows="1" aria-label="Pregunta" placeholder="Pregunta sobre tus datos…"></textarea>
            <button type="button" class="pd-btn pd-btn--secondary pd-btn--sm pd-btn--icon" data-enviar aria-label="Enviar" disabled>${ico("arrow-up")}</button>
          </div>
        </div>
      </div>`);
    if (alto) el.style.setProperty("--pd-chat-alto", alto);

    const $ = (s) => el.querySelector(s);
    const lista = $(".pd-chat-ia__lista");
    const cuerpo = $(".pd-chat-ia__cuerpo");
    const ta = $("textarea");
    const btnEnviar = $("[data-enviar]");

    const activa = () => convs.find((c) => c.id === activaId) || null;

    /* ── Mensajes ── */
    const crearMensaje = (m) => {
      if (m.rol === "usuario") return html(`<div class="pd-chat-ia__msg pd-chat-ia__msg--usuario"><div class="pd-chat-ia__burbuja">${esc(m.texto)}</div></div>`);
      // adoptNode: la gráfica (Chart.js) necesita que el nodo sea del documento, no de la plantilla de PD.html
      const fila = document.adoptNode(html(`<div class="pd-chat-ia__msg pd-chat-ia__msg--ia">${monograma}<div class="pd-chat-ia__resp"></div></div>`));
      const r = fila.querySelector(".pd-chat-ia__resp");
      const proceso = procesos.get(m.id);
      if (proceso) r.appendChild(proceso.el);
      const d = m.dashboard || {};
      const kpis = [...listaKpis(m), ...(d.kpis || [])];
      if (kpis.length) r.appendChild(html(`<div class="pd-chat-ia__cifras">${kpis.map(kpiHtml).join("")}</div>`));
      if (m.error) {
        // Sin Proceso que la muestre, la alerta va en lugar del texto
        if (!proceso) r.appendChild(html(`<div class="pd-proceso__alerta" role="alert">${ico("circle-alert")}<div><b>No se pudo completar la consulta</b><span>${esc(m.texto || "Vuelve a intentarlo o cambia la pregunta.")}</span></div></div>`));
      } else if (m.texto) r.appendChild(html(`<div class="pd-chat-ia__texto">${esc(m.texto)}</div>`));
      if (m.sinDatos) r.appendChild(html(`<p class="pd-chat-ia__nota">${ico("search-x")}La consulta no devolvió datos para ese periodo.</p>`));
      if (m.vizNoDisponible) r.appendChild(html(`<p class="pd-chat-ia__nota">${ico("chart-column")}La gráfica de esta respuesta ya no está disponible.</p>`));
      else if (m.viz) PD.vizChat(r, { ...m.viz, modo: "inline" });
      (d.graficas || []).forEach((g) => PD.vizChat(r, { ...g, modo: "inline" }));
      const t = m.tabla || d.tabla;
      if (t) bloqueTabla(r, t);
      if (m.detalle) desplegable(r, m.detalle, t);
      return fila;
    };

    const pintarMensajes = () => {
      const c = activa();
      const nodos = [];
      if (c && cargandoHistorial) {
        nodos.push(html(`<div class="pd-chat-ia__cargando"><span class="pd-proceso__spin"></span>Cargando conversación…</div>`));
      } else if (c) {
        c.mensajes.forEach((m, i, arr) => {
          const prev = arr[i - 1];
          if (!prev || m.fecha - prev.fecha > 5 * 60000) nodos.push(html(`<div class="pd-chat-ia__sep">${esc(separador(m.fecha))}</div>`));
          if (!cache.has(m.id)) cache.set(m.id, crearMensaje(m));
          nodos.push(cache.get(m.id));
        });
        if (cargando && cargando.convId === c.id) nodos.push(cargando.fila);
      }
      lista.replaceChildren(...nodos);
      PD.icons();
    };

    const bajar = () => requestAnimationFrame(() => cuerpo.scrollTo({ top: cuerpo.scrollHeight, behavior: "smooth" }));

    /* ── Render general ── */
    const render = () => {
      const c = activa();
      const conv = $(".pd-chat-ia__conv");
      conv.hidden = !c;
      $(".pd-chat-ia__conv-titulo").textContent = c ? c.titulo : "";
      $(".pd-chat-ia__conv-meta").textContent = c ? `${c.mensajes.length} mensajes · ${relativo(c.fecha)}` : "";
      $("[data-accion='nueva']").hidden = !c;
      $(".pd-chat-ia__inicio").hidden = !!c;
      lista.hidden = !c;
      ta.disabled = !!cargando;
      ta.placeholder = cargando ? "Esperando la respuesta…" : c ? "Haz una pregunta de seguimiento…" : "Pregunta sobre tus datos…";
      btnEnviar.classList.toggle("is-procesando", !!cargando);
      btnEnviar.setAttribute("aria-label", cargando ? "Esperando la respuesta" : "Enviar");
      btnEnviar.innerHTML = cargando ? `<span class="pd-btn__spin"></span>` : ico("arrow-up");
      btnEnviar.disabled = !cargando && !ta.value.trim();
      pintarMensajes();
      historial && historial.actualizar(listaHistorial(), activaId);
    };

    const listaHistorial = () => convs.map((c) => ({ id: c.id, titulo: c.titulo, fecha: c.fecha, visualizaciones: c.visualizaciones }));

    /* ── Acciones ── */
    const enviar = async (texto) => {
      const pregunta = String(texto ?? ta.value).trim();
      if (!pregunta || cargando) return;
      ta.value = "";
      autoAlto();
      let c = activa();
      if (!c) {
        c = { id: PD.uid("conv"), titulo: pregunta.length > 40 ? `${pregunta.slice(0, 40)}…` : pregunta, fecha: new Date(), visualizaciones: 0, mensajes: [] };
        convs.unshift(c);
        activaId = c.id;
      }
      c.mensajes.push({ id: PD.uid("msg"), rol: "usuario", texto: pregunta, fecha: new Date() });
      c.fecha = new Date();
      const proceso = PD.plannerGraph();
      const fila = html(`<div class="pd-chat-ia__msg pd-chat-ia__msg--ia">${monograma}<div class="pd-chat-ia__resp"></div></div>`);
      fila.querySelector(".pd-chat-ia__resp").appendChild(proceso.el);
      proceso.paso("Entendiendo la pregunta");
      cargando = { convId: c.id, fila };
      render();
      bajar();

      let r;
      try {
        r = await resp(pregunta, { paso: (t) => { proceso.paso(t); PD.icons(); }, conversacion: c });
        r = r || { texto: "Sin respuesta." };
        proceso.terminar();
      } catch (err) {
        proceso.error("No se pudo completar la consulta", (err && err.message) || "Vuelve a intentarlo o cambia la pregunta.");
        r = { texto: (err && err.message) || "Ocurrió un error al procesar tu pregunta.", error: true };
      }
      const aiMsg = { id: PD.uid("msg"), rol: "ia", fecha: new Date(), ...r };
      procesos.set(aiMsg.id, proceso);
      c.mensajes.push(aiMsg);
      if (r.titulo) c.titulo = r.titulo;
      if (!r.error && (r.viz || r.tabla || r.dashboard)) c.visualizaciones = (c.visualizaciones || 0) + 1;
      c.fecha = new Date();
      cargando = null;
      render();
      bajar();
      ta.focus({ preventScroll: true });
    };

    const nueva = () => {
      activaId = null;
      historial && historial.cerrar();
      render();
      ta.focus({ preventScroll: true });
    };

    const abrirConversacion = (id) => {
      const c = convs.find((x) => x.id === id);
      if (!c) return;
      activaId = id;
      cargandoHistorial = true;
      render();
      setTimeout(() => {
        cargandoHistorial = false;
        render();
        cuerpo.scrollTop = cuerpo.scrollHeight;
      }, 450);
    };

    const borrar = (id) => {
      convs = convs.filter((c) => c.id !== id);
      if (activaId === id) activaId = null;
      render();
    };

    const abrirHistorial = () => {
      if (!historial) {
        historial = PD.historialChat({
          conversaciones: listaHistorial(), activa: activaId, top,
          onAbrir: abrirConversacion, onBorrar: borrar, onNueva: nueva,
        });
      } else historial.actualizar(listaHistorial(), activaId);
      historial.abrir();
    };

    /* ── Eventos ── */
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-accion]");
      if (!b) return;
      if (b.dataset.accion === "historial") abrirHistorial();
      else if (b.dataset.accion === "nueva") nueva();
    });
    el.querySelectorAll(".pd-pregunta").forEach((b) => b.addEventListener("click", () => {
      // La pregunta pasa a la caja de texto
      ta.value = b.textContent.trim();
      autoAlto();
      btnEnviar.disabled = false;
      ta.focus();
    }));

    // Crece hasta 5 líneas y luego hace scroll
    const autoAlto = () => {
      ta.style.height = "auto";
      ta.style.height = `${Math.min(ta.scrollHeight, 112)}px`;
    };
    ta.addEventListener("input", () => { autoAlto(); btnEnviar.disabled = !ta.value.trim() || !!cargando; });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); enviar(); }
    });
    btnEnviar.addEventListener("click", () => enviar());

    montar(destino, el);
    render();

    return {
      el,
      enviar: (t) => enviar(t),
      nueva,
      abrirConversacion,
      conversaciones: () => convs,
    };
  };

  /** Respuestas simuladas, por si quieres reutilizarlas: PD.chatIA.ejemplo(pregunta). */
  PD.chatIA.ejemplo = respuestaEjemplo;
  /** Cifra clave en HTML: PD.chatIA.kpiHtml({ etiqueta, valor, tipo, unidad, papel }). */
  PD.chatIA.kpiHtml = kpiHtml;
})();

/* Gráfica dentro de una respuesta del chat (design system: Mensajes, reglas de gráficas chicas; Chart.js):
   título fuera del recuadro en title-panel con el periodo en caption, leyenda en una línea dentro, colores por papel
   o series del DS y "Ampliar" que la abre en un modal con MenuExportar. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const TIPOS = { barras: "bar", "barras-h": "bar", linea: "line", dona: "doughnut" };
  const SERIES = ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-8"];
  /** Token de la serie: papel ("actual" | "forecast" | "compare" → data-*-line), color si es un token, o series-N en orden.
      Los colores en hex ya no aplican. */
  const tokenSerie = (s, i) => (["actual", "forecast", "compare"].includes(s.papel) ? `data-${s.papel}-line`
    : typeof s.color === "string" && /^[a-z][a-z0-9-]*$/.test(s.color) ? s.color
    : SERIES[i % SERIES.length]);

  const descargarPng = (chart, nombre) => {
    if (!chart) return;
    const src = chart.canvas;
    const c = document.createElement("canvas");
    c.width = src.width; c.height = src.height;
    const ctx = c.getContext("2d");
    ctx.fillStyle = PD.token("white");
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(src, 0, 0);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${nombre || "grafica"}.png`;
    a.click();
  };

  /** Gráfica con título, leyenda y "Ampliar".
      tipo: "barras" | "linea" | "barras-h" | "dona"
      etiquetas: ["Ene", "Feb", …] · series: [{ nombre, datos: [..], papel?: "actual"|"forecast"|"compare", color?: "series-3" }]
      formato: formato de PD.formato para ejes y tooltip ("num", "moneda", "pct100"…)
      modo: "inline" (en la respuesta, a todo el ancho, alto 300/320) | "panel" (llena su contenedor; lo usa el modal)
      ampliar: true (en inline) pone el botón "Ampliar".
      Regresa { el, chart, destruir() }. */
  PD.vizChat = (destino, {
    tipo = "barras", titulo = "", subtitulo = "", etiquetas = [], series = [], formato = "num", modo = "inline", ampliar = true,
  } = {}) => {
    const panel = modo === "panel";
    const dona = tipo === "dona";
    const horizontal = tipo === "barras-h";
    const ideal = Math.max(280, etiquetas.length * 36 + 80);
    const alto = horizontal ? ideal : tipo === "linea" || series.length > 1 ? 320 : 300;
    const tokens = dona ? etiquetas.map((_, j) => SERIES[j % SERIES.length]) : series.map(tokenSerie);
    const nombres = dona ? etiquetas : series.map((s) => s.nombre || "");
    const leyenda = dona || series.length > 1;

    const el = document.adoptNode(html(`
      <div class="pd-viz pd-viz--${panel ? "panel" : "inline"}">
        ${titulo || (!panel && ampliar) ? `<div class="pd-viz__cab">
          <div>${titulo ? `<h4 class="pd-viz__titulo">${esc(titulo)}</h4>` : ""}${subtitulo ? `<small class="pd-viz__sub">${esc(subtitulo)}</small>` : ""}</div>
          ${!panel && ampliar ? `<button type="button" class="pd-btn pd-btn--secondary pd-btn--sm" data-ampliar>${ico("maximize-2")}Ampliar</button>` : ""}
        </div>` : ""}
        <div class="pd-viz__caja">
          ${leyenda ? `<div class="pd-viz__leyenda">${nombres.map((n, i) => `<span class="pd-viz__ley${tipo === "linea" ? " is-linea" : ""}" style="--c:var(--${tokens[i]})"><i></i>${esc(n)}</span>`).join("")}</div>` : ""}
          <div class="pd-viz__lienzo"><canvas></canvas></div>
        </div>
      </div>`));
    const lienzo = el.querySelector(".pd-viz__lienzo");
    if (!panel) lienzo.style.height = `${alto}px`;
    else if (horizontal) lienzo.style.minHeight = `${ideal}px`;
    montar(destino, el);

    const ctl = { el, chart: null, destruir() { ctl.chart && ctl.chart.destroy(); } };

    const btn = el.querySelector("[data-ampliar]");
    if (btn) btn.addEventListener("click", () => {
      const caja = html(`<div class="pd-viz-modal"><div class="pd-viz-modal__barra"><span>${esc(subtitulo)}</span><span data-exportar></span></div><div class="pd-viz-modal__graf"></div></div>`);
      let grande = null;
      PD.modal({ titulo: titulo || "Gráfica", contenido: caja, acciones: [], ancho: 1100, alCerrar: () => grande && grande.destruir() });
      if (PD.menuExportar) PD.menuExportar(caja.querySelector("[data-exportar]"), {
        opciones: [{ etiqueta: "PNG", detalle: "Imagen de la gráfica", icono: "image", onClick: () => descargarPng(grande && grande.chart, titulo) }],
      });
      grande = PD.vizChat(caja.querySelector(".pd-viz-modal__graf"), { tipo, etiquetas, series, formato, modo: "panel" });
    });

    if (!window.Chart) {
      lienzo.innerHTML = `<p class="pd-viz__sinlib">No se pudo dibujar la gráfica.</p>`;
      console.warn("Polydata: PD.vizChat necesita Chart.js");
      return ctl;
    }

    const color = tokens.map((t) => PD.token(t));
    const tinta = PD.token("ink-muted");
    const linea = PD.token("border-soft");
    const f = (v) => PD.formato(v, formato);
    const datasets = dona
      ? series.slice(0, 1).map((s) => ({ label: s.nombre, data: s.datos, borderWidth: 2, borderColor: PD.token("white"), backgroundColor: color }))
      : series.map((s, i) => (tipo === "linea"
        ? { label: s.nombre, data: s.datos, borderColor: color[i], backgroundColor: color[i], fill: false, tension: 0.3, borderWidth: 2,
            borderDash: s.papel === "forecast" ? [6, 4] : [], pointRadius: 0, pointHoverRadius: 4 }
        : { label: s.nombre, data: s.datos, backgroundColor: color[i], borderRadius: 3, maxBarThickness: horizontal ? 22 : 36 }));

    const fuente = { family: getComputedStyle(document.documentElement).getPropertyValue("--font-text").trim() || "system-ui", size: 12 };
    const ejeValor = { beginAtZero: true, grid: { color: linea }, border: { display: false },
      ticks: { color: tinta, font: fuente, callback: (v) => (String(formato).startsWith("moneda") ? `$${PD.formato(v, "compacto")}`
        : formato === "num" ? PD.formato(v, "compacto") : PD.formato(v, formato)) } };
    const ejeCat = { grid: { display: false }, border: { color: linea }, ticks: { color: tinta, font: fuente, autoSkip: !horizontal } };

    ctl.chart = new window.Chart(el.querySelector("canvas"), {
      type: TIPOS[tipo] || "bar",
      data: { labels: etiquetas, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        indexAxis: horizontal ? "y" : "x",
        cutout: dona ? "60%" : undefined,
        interaction: { mode: dona ? "nearest" : "index", intersect: dona },
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: PD.token("navy"), titleColor: PD.token("white"), bodyColor: PD.token("white"), padding: 10, cornerRadius: 4,
            titleFont: { ...fuente, weight: "600" }, bodyFont: fuente,
            callbacks: { label: (ctx) => {
              const v = dona ? ctx.parsed : horizontal ? ctx.parsed.x : ctx.parsed.y;
              return ` ${dona ? ctx.label : ctx.dataset.label || ""}: ${f(v)}`;
            } } },
        },
        scales: dona ? {} : horizontal ? { x: ejeValor, y: ejeCat } : { x: ejeCat, y: ejeValor },
      },
    });

    return ctl;
  };
})();

/* ===== Tarjeta de filtros (componentes/filtros) ===== */
/* Filtros (design system: Filtros): tarjeta con un Multiselect por filtro, el resumen de lo elegido,
   "Limpiar" (solo si hay algo elegido) y Exportar. Cada cambio se avisa al aplicar el Multiselect. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico } = PD;

  /** campos: [{ id, etiqueta, icono, opciones, placeholder, seleccion, resumen }]
      resumen: cómo se nombra lo elegido en la línea de abajo ("categorías" → "2 de 4 categorías").
      exportar: [{ etiqueta, detalle, icono, onClick }] y exportarQue: { titulo, alcance } → MenuExportar.
      onCambio(estado) recibe { [id]: [valores] } cada vez que se aplica un filtro.
      columnas ya no aplica: la cuadrícula acomoda columnas de 200 px como mínimo.
      incrustado: true cuando va dentro de otra tarjeta (el panel que abre el botón "Filtros" de una Tabla,
        entre el encabezado y la tabla): sin caja ni encabezado propios; el resumen lleva "Limpiar" a su
        derecha. Sin onLimpiar no hay botón (quien lo usa lo pone en otro lado, junto al botón que abre
        el panel). exportar no aplica.
      enColumna: true en una columna lateral de 260 px junto a la tabla (desde 1280 px): un filtro debajo de otro,
        tarjeta compacta (encabezado de 20 px, rótulos de 18 px, campos de 32 px) y sin el renglón de resumen
        (quien lo usa lo muestra en otro lado, por ejemplo con PD.loQueVes). Abajo de 1280 px vuelve a la cuadrícula.
      dosColumnas: true fija los filtros en 2 columnas (cuando la tarjeta comparte fila con otros controles).
      extra: HTML o nodo que va después del resumen, separado por una línea en la columna (por ejemplo "Lo que ves");
        también se puede montar después con PD.loQueVes(filtros.extra, …).
      Regresa { el, extra, estado(), limpiar(), fijar(id, valores) }. */
  PD.filtros = (destino, { campos = [], exportar = [], exportarQue, onCambio, onLimpiar, incrustado = false, enColumna = false, dosColumnas = false, extra } = {}) => {
    const estado = Object.fromEntries(campos.map((c) => [c.id, [...(c.seleccion || [])]]));
    const total = Object.fromEntries(campos.map((c) => [c.id, (c.opciones || []).length]));
    const botonLimpiar = () => `<button type="button" class="pd-btn pd-btn--ghost pd-btn--sm" data-limpiar hidden>${ico("filter-x")}Limpiar</button>`;
    const cabecera = incrustado ? "" : `
        <div class="pd-filtros__cab">
          <p class="pd-filtros__titulo">Filtros</p>
          <div class="pd-filtros__acciones">
            ${botonLimpiar()}
            <span data-exportar></span>
          </div>
        </div>`;
    const pie = incrustado
      ? `<div class="pd-filtros__resumen"><span data-resumen></span>${onLimpiar ? botonLimpiar() : ""}</div>`
      : enColumna ? "" : `<p class="pd-filtros__resumen" data-resumen></p>`;
    const panel = PD.html(`
      <section class="pd-filtros${incrustado ? " pd-filtros--incrustado" : ""}${enColumna ? " pd-filtros--columna" : ""}">${cabecera}
        <div class="pd-filtros__campos${dosColumnas ? " pd-filtros__campos--2" : ""}${enColumna ? " pd-filtros__campos--1" : ""}">
          ${campos.map((c) => `
            <div class="pd-field">
              <div class="pd-field__top"><span class="pd-field__label">${c.icono ? ico(c.icono) : ""}${esc(c.etiqueta)}</span></div>
              ${PD.multiselectHtml(c)}
            </div>`).join("")}
        </div>
        ${pie}
        <div class="pd-filtros__extra" data-extra></div>
      </section>`);
    const zonaExtra = panel.querySelector("[data-extra]");
    if (extra) typeof extra === "string" ? (zonaExtra.innerHTML = extra) : zonaExtra.appendChild(extra);
    const resumen = () => {
      const txt = panel.querySelector("[data-resumen]");
      if (txt) txt.textContent = campos.map((c) => {
        const n = estado[c.id].length;
        const nombre = (c.resumen || c.etiqueta).toLowerCase();
        // Sin nada elegido se usa el placeholder ("Todas las categorías"), que ya trae el género correcto
        return n ? `${n} de ${total[c.id]} ${nombre}` : c.placeholder || `Sin filtro de ${nombre}`;
      }).join(" · ");
      const bl = panel.querySelector("[data-limpiar]");
      if (bl) bl.hidden = !campos.some((c) => estado[c.id].length);
    };
    panel.addEventListener("pd:change", (e) => {
      const sel = e.target.closest(".pd-select");
      if (!sel) return;
      estado[sel.dataset.id] = e.detail.values;
      resumen();
      onCambio && onCambio({ ...estado });
    });
    if (!incrustado && exportar.length && PD.menuExportar) PD.menuExportar(panel.querySelector("[data-exportar]"), { opciones: exportar, que: exportarQue });
    PD.montar(destino, panel);
    const limpiar = () => {
      panel.querySelectorAll(".pd-select").forEach((s) => s.pdFijar && s.pdFijar([]));
      onLimpiar && onLimpiar();
    };
    const bl = panel.querySelector("[data-limpiar]");
    if (bl) bl.addEventListener("click", limpiar);
    /** Pone los valores de un solo filtro (por ejemplo, el que quita un chip de FiltrosActivos). */
    const fijar = (id, valores = []) => {
      const s = panel.querySelector(`.pd-select[data-id="${CSS.escape(id)}"]`);
      if (s && s.pdFijar) s.pdFijar(valores);
    };
    resumen();
    return { el: panel, extra: zonaExtra, estado: () => ({ ...estado }), limpiar, fijar };
  };

  const MAX_VALORES = 2;

  /** Filtros puestos como Chip de "quitar" (design system: Filtros, «Filtros puestos»): uno por filtro con algo
      elegido y su rótulo ("Categoría: Abarrotes, Bebidas +3"); la X en status-error lo quita sin abrir los filtros.
      campos: [{ id, etiqueta, valores: [..], nombre(valor) → texto }]  (nombre: cuando los valores son IDs)
      onQuitar(id): se llama al quitar un chip; quien lo usa actualiza sus filtros (con PD.filtros: filtros.fijar(id, [])).
      onLimpiar(): con dos o más filtros, al final "Limpiar filtros" (sin onLimpiar no va; ponlo en otro lado).
      textoVacio: texto cuando no hay filtros ("Sin filtros"): el renglón no desaparece y lo de abajo no se mueve.
      rotulo: texto antes de los chips ("Plan calculado con estos filtros:"); no va con textoVacio.
      Regresa { el, actualizar(campos) }: con PD.filtros, actualizar desde su onCambio. */
  PD.filtrosActivos = (destino, { campos = [], onQuitar, onLimpiar, textoVacio, rotulo } = {}) => {
    const el = PD.html(`<div class="pd-filtros-activos"></div>`);
    const pintar = (lista) => {
      const activos = lista.filter((c) => (c.valores || []).length > 0);
      el.innerHTML = "";
      if (!activos.length) {
        if (textoVacio) el.innerHTML = `<span class="pd-filtros-activos__vacio">${esc(textoVacio)}</span>`;
        return;
      }
      if (rotulo) el.insertAdjacentHTML("beforeend", `<span class="pd-filtros-activos__rotulo">${esc(rotulo)}</span>`);
      activos.forEach((c) => {
        const resto = c.valores.length - MAX_VALORES;
        // Con nombres: el chip lleva el nombre y el tooltip "Nombre (ID)"
        const corto = (v) => (c.nombre && c.nombre(v)) || v;
        const largo = (v) => (c.nombre && c.nombre(v) ? `${c.nombre(v)} (${v})` : v);
        const chip = PD.html(`<span class="pd-chip" title="${esc(`${c.etiqueta}: ${c.valores.map(largo).join(", ")}`)}">
          <span class="pd-chip__t">${esc(c.etiqueta)}: ${esc(c.valores.slice(0, MAX_VALORES).map(corto).join(", "))}${resto > 0 ? ` +${resto}` : ""}</span>
          <button type="button" aria-label="Quitar el filtro de ${esc(c.etiqueta.toLowerCase())}">${ico("x")}</button></span>`);
        chip.querySelector("button").addEventListener("click", () => onQuitar && onQuitar(c.id));
        el.appendChild(chip);
      });
      if (onLimpiar && activos.length > 1) {
        const b = PD.html(`<button type="button" class="pd-btn pd-btn--ghost pd-btn--sm">${ico("filter-x")}Limpiar filtros</button>`);
        b.addEventListener("click", () => onLimpiar());
        el.appendChild(b);
      }
      PD.icons();
    };
    pintar(campos);
    PD.montar(destino, el);
    PD.icons();
    return { el, actualizar: pintar };
  };
})();

/* ===== Lo que ves (componentes/lo-que-ves) ===== */
/* Lo que ves (design system: LoQueVes): cuántos quedan a la vista con los filtros puestos, uno por dimensión
   (categorías, productos, regiones, sucursales o CEDIS), cada uno con una barra chica de qué parte del total es.
   Va en un solo lugar por pestaña: en la columna de filtros o a la derecha del título de la sección. */
(function () {
  "use strict";
  const PD = window.PD;
  const { esc, ico, html, montar } = PD;

  const FORMAS = ["columna", "2x2", "encabezado"];
  const cifra = (n) => (Number(n) || 0).toLocaleString("es-MX");
  // palabra: ["región", "regiones"] o una sola ("CEDIS") si no cambia
  const palabraDe = (p, n) => (Array.isArray(p) ? (Number(n) === 1 ? p[0] : p[1] ?? p[0]) : String(p ?? ""));
  // Sin total (o sin filtros) la barra va llena
  const pctDe = ({ cifra: n, total }) => {
    const t = Number(total);
    if (!(t > 0)) return 100;
    return Math.max(0, Math.min(100, ((Number(n) || 0) / t) * 100));
  };

  const item = (c) => `
    <li class="pd-lqv__item">
      <span class="pd-lqv__linea">${ico(c.icono, 'aria-hidden="true"')}<b>${cifra(c.cifra)}</b><span>${esc(palabraDe(c.palabra, c.cifra))}</span></span>
      <div class="pd-progress pd-progress--sm" aria-hidden="true"><div class="pd-progress__track"><div class="pd-progress__fill" style="--pct:${pctDe(c).toFixed(1)}%"></div></div></div>
    </li>`;

  /** Tira de conteos de lo seleccionado.
      conteos: [{ icono (Lucide: "folder-tree", "package", "map-pin", "store", "warehouse"), cifra (cuántos quedan),
                  total (cuántos hay sin filtros; sin total la barra va llena), palabra: ["región", "regiones"] o "CEDIS" }]
      forma: "columna" (uno por renglón, bajo los filtros) | "2x2" (en columna, de dos en dos y sin ícono) |
             "encabezado" (en fila a la derecha del título; móntalo en el [data-derecha] de PD.seccion).
      titulo: el de las formas en columna ("Lo que ves").
      Regresa { el, actualizar(conteos) }. */
  PD.loQueVes = (destino, { conteos = [], forma = "columna", titulo = "Lo que ves" } = {}) => {
    const f = FORMAS.includes(forma) ? forma : "columna";
    const enColumna = f !== "encabezado";
    const el = enColumna
      ? html(`<section class="pd-lqv pd-lqv--columna pd-lqv--${f}"><h3 class="pd-lqv__titulo">${esc(titulo)}</h3><ul class="pd-lqv__tira"></ul></section>`)
      : html(`<div class="pd-lqv pd-lqv--encabezado"><ul class="pd-lqv__tira" aria-label="${esc(titulo)}"></ul></div>`);
    if (enColumna) {
      const id = PD.uid("pd-lqv");
      el.querySelector(".pd-lqv__titulo").id = id;
      el.setAttribute("aria-labelledby", id);
    }
    const tira = el.querySelector(".pd-lqv__tira");
    let actuales = [];

    const pintar = (nuevos) => {
      const lis = tira.children;
      // Mismos conteos: se cambian cifra, palabra y barra en su lugar (la barra se mueve, la cifra no cuenta desde 0)
      if (nuevos.length === actuales.length && nuevos.every((c, i) => c.icono === actuales[i].icono)) {
        nuevos.forEach((c, i) => {
          const li = lis[i];
          li.querySelector("b").textContent = cifra(c.cifra);
          li.querySelector(".pd-lqv__linea > span").textContent = palabraDe(c.palabra, c.cifra);
          li.querySelector(".pd-progress__fill").style.setProperty("--pct", `${pctDe(c).toFixed(1)}%`);
        });
      } else {
        tira.innerHTML = nuevos.map(item).join("");
        if (el.isConnected) PD.icons();
      }
      actuales = nuevos.slice();
    };
    pintar(conteos);
    montar(destino, el);
    return { el, actualizar(nuevos = []) { pintar(nuevos); } };
  };
})();

window.PD = window.PD || {}; window.PD.version = "1.1.0"; window.PD.fuente = "d56b8535"; /*PD-VERSION*/
