// ===== CONFIGURAÇÃO: altere aqui e vale para o site todo =====
const CONFIG = {
    whatsapp: "5519984207814",      // DDI + DDD + número, só dígitos
    telefone: "(19) 98420-7814"     // como aparece no site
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

// Animações de scroll
AOS.init({ once: true, offset: 80, duration: 700, easing: "ease-out", disable: reduzMovimento });

// Carrossel de serviços
new Swiper(".mySwiper", {
    slidesPerView: 1,
    spaceBetween: 24,
    autoplay: reduzMovimento ? false : { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: false },
    pagination: { el: ".swiper-pagination", clickable: true },
    breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3, autoplay: false } }
});

// Header: sombra/compacto ao rolar + menu mobile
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
    document.body.classList.toggle("sem-scroll", aberto);
}
btn.addEventListener("click", () => alternarMenu());
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => alternarMenu(false)));
document.addEventListener("keydown", e => e.key === "Escape" && alternarMenu(false));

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