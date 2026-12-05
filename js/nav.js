/**
 * Four Eleven Systems - Navigation Behavior
 * Nav markup now lives statically in each page's HTML (for crawlability,
 * tap-to-call/tap-to-navigate without JS, and so search engines can see it).
 * This file only binds interactive behavior for the nav.
 */

document.addEventListener("DOMContentLoaded", () => {
    // Re-render Lucide icons used in the nav (harmless no-op if a page already did this)
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Desktop Services dropdown: opens on hover (CSS) and on click/Enter/Space for keyboard users
    const servicesBtn = document.getElementById("servicesMenuBtn");
    const servicesWrap = servicesBtn ? servicesBtn.closest(".nav-dropdown") : null;
    if (servicesBtn && servicesWrap && !servicesWrap.dataset.bound) {
        servicesWrap.dataset.bound = "1";
        const setOpen = (open) => {
            servicesWrap.classList.toggle("open", open);
            servicesBtn.setAttribute("aria-expanded", open ? "true" : "false");
        };
        servicesBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            setOpen(!servicesWrap.classList.contains("open"));
        });
        servicesWrap.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && servicesWrap.classList.contains("open")) {
                setOpen(false);
                servicesBtn.focus();
            }
        });
        // Close when focus or a click moves outside the dropdown
        servicesWrap.addEventListener("focusout", (e) => {
            if (!servicesWrap.contains(e.relatedTarget)) setOpen(false);
        });
        document.addEventListener("click", (e) => {
            if (!servicesWrap.contains(e.target)) setOpen(false);
        });
    }

    // Mobile menu: open/close, Escape to close, focus handling
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const closeMenuBtn = document.getElementById("closeMenuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (!mobileMenu || mobileMenu.dataset.bound) return;
    mobileMenu.dataset.bound = "1";

    const isOpen = () => !mobileMenu.classList.contains("hidden");

    const openMenu = () => {
        mobileMenu.classList.remove("hidden");
        mobileMenu.classList.add("flex");
        mobileMenu.scrollTop = 0;
        document.body.classList.add("overflow-hidden");
        if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
        if (closeMenuBtn) closeMenuBtn.focus();
    };

    const closeMenu = (returnFocus) => {
        mobileMenu.classList.add("hidden");
        mobileMenu.classList.remove("flex");
        document.body.classList.remove("overflow-hidden");
        if (mobileMenuBtn) {
            mobileMenuBtn.setAttribute("aria-expanded", "false");
            if (returnFocus) mobileMenuBtn.focus();
        }
    };

    if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", () => (isOpen() ? closeMenu(true) : openMenu()));
    if (closeMenuBtn) closeMenuBtn.addEventListener("click", () => closeMenu(true));

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
        link.addEventListener("click", () => closeMenu(false));
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen()) closeMenu(true);
    });

    // If the screen gets wide enough for the desktop nav, drop the open menu
    window.addEventListener("resize", () => {
        if (isOpen() && window.innerWidth >= 1280) closeMenu(false);
    });
});
/* Scroll fade-in for sections (skipped when the visitor prefers reduced motion) */
(function () {
    try {
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var secs = Array.prototype.slice.call(document.querySelectorAll('section')).slice(1);
        if (!secs.length) return;
        document.documentElement.classList.add('motion-ok');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
        secs.forEach(function (s) { s.classList.add('reveal'); io.observe(s); });
        // safety net: never leave content hidden
        setTimeout(function () { secs.forEach(function (s) { s.classList.add('in'); }); }, 6000);
    } catch (err) {}
})();
