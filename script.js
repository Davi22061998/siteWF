// ===== CONFIGURAÇÃO: altere aqui e vale para o site todo =====
const CONFIG = {
    whatsapp: "5519984207814",      // DDI + DDD + número, só dígitos
    telefone: "(19) 98420-7814"     // como aparece no site
};

// ===== GALERIA "Conheça nosso trabalho" =====
// Coloque as fotos em image/trabalhos/ com os nomes 01.jpg, 02.jpg ... 10.jpg.
// O site mostra só as que existirem. Legenda e categoria são opcionais
// (ex.: legenda: "Troca de quadro de distribuição", categoria: "Residencial").
// Para ter mais de 10 fotos, é só copiar uma linha e trocar o número.
const GALERIA = [
    { foto: "image/trabalhos/01.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/02.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/03.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/04.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/05.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/06.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/07.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/08.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/09.jpg", legenda: "", categoria: "" },
    { foto: "image/trabalhos/10.jpg", legenda: "", categoria: "" },
];

// ===== FUNDO DO MAPA (sem chave de API) =====
// usar: "auto"  -> mapa real (OpenStreetMap) quando o site estiver publicado na internet
//                  e fundo limpo próprio quando aberto direto do arquivo no PC
//       true    -> sempre tenta o mapa real
//       false   -> sempre usa o fundo limpo próprio (nunca depende de servidor externo)
const MAPA_FUNDO = {
    usar: "auto",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    atribuicao: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
};

const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Botões de WhatsApp (mensagem vem do atributo data-wpp)
document.querySelectorAll("[data-wpp]").forEach(a => {
    const msg = a.dataset.wpp || "Olá! Gostaria de solicitar um orçamento.";
    a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
});

// Telefone
document.querySelectorAll("[data-fone]").forEach(a => {
    a.href = "tel:+" + CONFIG.whatsapp;
    a.querySelector("[data-fone-texto]").textContent = CONFIG.telefone;
});

// Ano no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();

// Animações de scroll
AOS.init({ once: true, offset: 80, duration: 700, easing: "ease-out", disable: reduzMovimento });

// ===== Galeria =====
const slidesEl = document.getElementById("galeriaSlides");
const galeriaWrap = document.querySelector(".galeria-wrap");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let FOTOS = [];   // só as fotos que realmente existem

const existe = f => new Promise(ok => {
    const img = new Image();
    img.onload = () => ok(f);
    img.onerror = () => ok(null);
    img.src = f.foto;
});

Promise.all(GALERIA.map(existe)).then(lista => {
    FOTOS = lista.filter(Boolean);

    if (FOTOS.length) {
        slidesEl.innerHTML = FOTOS.map((f, i) => `
            <div class="swiper-slide">
                <button class="foto-card" data-indice="${i}" aria-label="Ampliar foto${f.legenda ? ": " + esc(f.legenda) : ""}">
                    <img src="${esc(f.foto)}" alt="${esc(f.legenda || "Trabalho realizado pela WF Elétrica")}" loading="lazy">
                    ${f.categoria ? `<span class="foto-tag">${esc(f.categoria)}</span>` : ""}
                    <span class="foto-zoom"><i class="fas fa-magnifying-glass-plus"></i></span>
                    ${f.legenda ? `<span class="foto-legenda">${esc(f.legenda)}</span>` : ""}
                </button>
            </div>`).join("");
    } else {
        slidesEl.innerHTML = ["fa-house", "fa-building", "fa-industry"].map(ic => `
            <div class="swiper-slide">
                <div class="foto-vazia">
                    <i class="fas ${ic}"></i>
                    <strong>Fotos em breve</strong>
                    <span>Estamos reunindo registros dos nossos serviços.</span>
                </div>
            </div>`).join("");
        galeriaWrap.classList.add("sem-nav");
    }

    new Swiper(".galeria", {
        slidesPerView: 1.08,
        spaceBetween: 18,
        loop: FOTOS.length > 3,
        autoplay: (reduzMovimento || !FOTOS.length) ? false : { delay: 4500, pauseOnMouseEnter: true, disableOnInteraction: false },
        pagination: { el: ".galeria .swiper-pagination", clickable: true },
        navigation: { prevEl: ".galeria-prev", nextEl: ".galeria-next" },
        breakpoints: { 640: { slidesPerView: 2, spaceBetween: 22 }, 1024: { slidesPerView: 3, spaceBetween: 26 } }
    });
});

// Lightbox (foto ampliada)
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbLegenda = document.getElementById("lbLegenda");
let atual = 0, ultimoFoco = null;

function mostrar(i) {
    atual = (i + FOTOS.length) % FOTOS.length;
    const f = FOTOS[atual];
    lbImg.src = f.foto;
    lbImg.alt = f.legenda || "Trabalho realizado pela WF Elétrica";
    lbLegenda.textContent = [f.categoria, f.legenda].filter(Boolean).join(" · ");
}
function abrirLb(i) {
    ultimoFoco = document.activeElement;
    mostrar(i);
    lb.hidden = false;
    document.body.classList.add("sem-scroll");
    lb.querySelector(".lb-fechar").focus();
}
function fecharLb() {
    lb.hidden = true;
    document.body.classList.remove("sem-scroll");
    ultimoFoco?.focus();
}
slidesEl.addEventListener("click", e => {
    const card = e.target.closest(".foto-card");
    if (card) abrirLb(+card.dataset.indice);
});
lb.querySelector(".lb-fechar").addEventListener("click", fecharLb);
lb.querySelector(".lb-prev").addEventListener("click", () => mostrar(atual - 1));
lb.querySelector(".lb-next").addEventListener("click", () => mostrar(atual + 1));
lb.addEventListener("click", e => { if (e.target === lb) fecharLb(); });
document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") fecharLb();
    if (e.key === "ArrowRight") mostrar(atual + 1);
    if (e.key === "ArrowLeft") mostrar(atual - 1);
});
// Deslizar no celular
let toqueX = null;
lb.addEventListener("touchstart", e => { toqueX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
    toqueX = null;
});

// ===== Mapa interativo das cidades atendidas =====
const CIDADES = {
    "indaiatuba":   { nome: "Indaiatuba",   coord: [-23.0904, -47.2181], sede: true },
    "campinas":     { nome: "Campinas",     coord: [-22.9056, -47.0608] },
    "salto":        { nome: "Salto",        coord: [-23.2003, -47.2869], rotulo: "direita" },
    "itu":          { nome: "Itu",          coord: [-23.2642, -47.2992] },
    "elias-fausto": { nome: "Elias Fausto", coord: [-23.0428, -47.3736] },
    "monte-mor":    { nome: "Monte Mor",    coord: [-22.9450, -47.3158] }
};

function iniciarMapa() {
    const el = document.getElementById("mapaWF");
    if (!el || typeof L === "undefined") return;

    const toque = window.matchMedia("(pointer: coarse)").matches;
    const mapa = L.map(el, {
        scrollWheelZoom: false,          // não "prende" a rolagem da página
        dragging: !toque,                // no celular, arrastar com 2 dedos
        tap: false,
        zoomControl: true,
        attributionControl: true
    });

    // O OpenStreetMap bloqueia pedidos sem endereço de site (arquivo aberto com dois cliques).
    const comFundoReal = MAPA_FUNDO.usar === true ||
        (MAPA_FUNDO.usar === "auto" && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname));
    if (comFundoReal) {
        L.tileLayer(MAPA_FUNDO.url, { maxZoom: 18, attribution: MAPA_FUNDO.atribuicao }).addTo(mapa);
    } else {
        el.classList.add("fundo-limpo");
        mapa.setMinZoom(9);
        mapa.setMaxZoom(12);
        mapa.attributionControl.setPrefix(false);
    }
    const zoomCidade = comFundoReal ? 12 : 11;

    const sede = CIDADES["indaiatuba"].coord;
    const limites = L.latLngBounds(Object.values(CIDADES).map(c => c.coord));
    const enquadrar = (animar = true) => mapa.flyToBounds(limites, { padding: [50, 50], duration: animar ? .9 : 0 });
    mapa.fitBounds(limites, { padding: [50, 50] });

    // Área de cobertura ao redor da sede
    L.circle(sede, { radius: 30000, color: "#FF5A00", weight: 1, opacity: .4, fillColor: "#FF5A00", fillOpacity: .06, interactive: false }).addTo(mapa);

    const marcadores = {};
    const botoes = document.querySelectorAll("#listaCidades button");

    Object.entries(CIDADES).forEach(([id, c]) => {
        // Rota animada saindo da sede
        if (!c.sede) {
            L.polyline([sede, c.coord], { color: "#FF5A00", weight: 2.5, opacity: .75, className: reduzMovimento ? "" : "rota", interactive: false }).addTo(mapa);
        }
        const distancia = c.sede ? null : Math.round(mapa.distance(sede, c.coord) / 1000);
        const icone = L.divIcon({
            className: "",
            html: `<div class="pino ${c.sede ? "pino-sede" : ""}" data-pino="${id}">
                     ${reduzMovimento ? "" : '<span class="pino-onda"></span>'}
                     <div class="pino-corpo"><i class="fas ${c.sede ? "fa-bolt" : "fa-location-dot"}"></i></div>
                     <span class="pino-nome ${c.rotulo || ""}">${c.nome}</span>
                   </div>`,
            iconSize: [34, 44], iconAnchor: [17, 34], popupAnchor: [0, -34]
        });
        const msg = `Olá! Vim pelo site e gostaria de um orçamento em ${c.nome}.`;
        const m = L.marker(c.coord, { icon: icone, title: c.nome, riseOnHover: true }).addTo(mapa)
            .bindPopup(`<div class="popup-cidade">
                <h4>${c.nome}</h4>
                <p class="popup-info">${c.sede ? "Sede da WF Elétrica" : `Cerca de ${distancia} km da sede (em linha reta)`}</p>
                <a href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp"></i> Orçamento em ${c.nome}</a>
            </div>`);
        m.on("popupopen", () => marcar(id));
        m.on("popupclose", () => marcar(null));
        marcadores[id] = m;
    });

    function marcar(id) {
        botoes.forEach(b => b.classList.toggle("ativa", b.dataset.cidade === id));
        el.querySelectorAll(".pino").forEach(p => p.classList.toggle("ativo", p.dataset.pino === id));
    }

    let observadorIntro = null;
    botoes.forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.cidade;
        observadorIntro?.disconnect();
        mapa.flyTo(CIDADES[id].coord, zoomCidade, { duration: reduzMovimento ? 0 : 1 });
        mapa.once("moveend", () => marcadores[id].openPopup());
        if (window.innerWidth <= 768) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }));

    document.getElementById("mapaReset").addEventListener("click", () => { mapa.closePopup(); enquadrar(); });

    // Zoom com a roda só depois de clicar no mapa; aviso ao tentar rolar
    const aviso = document.createElement("div");
    aviso.className = "mapa-aviso";
    aviso.textContent = toque ? "Use dois dedos para mover o mapa" : "Clique no mapa para usar o zoom com a rolagem";
    el.parentElement.appendChild(aviso);
    let timerAviso;
    const mostrarAviso = () => { aviso.classList.add("visivel"); clearTimeout(timerAviso); timerAviso = setTimeout(() => aviso.classList.remove("visivel"), 1400); };
    el.addEventListener("wheel", () => { if (!mapa.scrollWheelZoom.enabled()) mostrarAviso(); }, { passive: true });
    mapa.on("click", () => mapa.scrollWheelZoom.enable());
    mapa.on("mouseout", () => mapa.scrollWheelZoom.disable());
    if (toque) {
        el.addEventListener("touchstart", e => {
            if (e.touches.length > 1) { mapa.dragging.enable(); aviso.classList.remove("visivel"); }
            else { mapa.dragging.disable(); mostrarAviso(); }
        }, { passive: true });
    }

    // Abertura animada: só quando o mapa aparece na tela
    if (!reduzMovimento) {
        mapa.setView(sede, 8, { animate: false });
        observadorIntro = new IntersectionObserver((ent, o) => {
            if (ent[0].isIntersecting) { enquadrar(); o.disconnect(); }
        }, { threshold: .4 });
        observadorIntro.observe(el);
    }
}
iniciarMapa();

// ===== Header: compacto ao rolar + menu mobile =====
const header = document.getElementById("topo");
const menu = document.getElementById("menu");
const btn = document.getElementById("menuBtn");

const aoRolar = () => header.classList.toggle("rolado", window.scrollY > 40);
aoRolar();
window.addEventListener("scroll", aoRolar, { passive: true });

function alternarMenu(abrir) {
    const aberto = abrir ?? !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", aberto);
    btn.classList.toggle("ativo", aberto);
    btn.setAttribute("aria-expanded", aberto);
    btn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("sem-scroll", aberto);
}
btn.addEventListener("click", () => alternarMenu());
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => alternarMenu(false)));
document.addEventListener("keydown", e => e.key === "Escape" && lb.hidden && alternarMenu(false));

// Destaca no menu a seção visível
const links = [...menu.querySelectorAll('a[href^="#"]:not(.nav-cta)')];
const secoes = links.map(l => document.querySelector(l.getAttribute("href"))).filter(Boolean);
const obs = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
        if (e.isIntersecting) {
            links.forEach(l => l.classList.toggle("ativo", l.getAttribute("href") === "#" + e.target.id));
        }
    });
}, { rootMargin: "-45% 0px -50% 0px" });
secoes.forEach(s => obs.observe(s));
