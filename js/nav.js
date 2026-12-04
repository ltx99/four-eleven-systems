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

    // Bind Mobile Menu Interactions
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const closeMenuBtn = document.getElementById("closeMenuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    const mobileLinks = document.querySelectorAll(".mobile-nav-link");

    const toggleMenu = () => {
        if (mobileMenu) {
            mobileMenu.classList.toggle("hidden");
            mobileMenu.classList.toggle("flex");
            document.body.classList.toggle("overflow-hidden");
        }
    };

    if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", toggleMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener("click", toggleMenu);

    mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
            if (mobileMenu) {
                mobileMenu.classList.add("hidden");
                mobileMenu.classList.remove("flex");
                document.body.classList.remove("overflow-hidden");
            }
        });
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
