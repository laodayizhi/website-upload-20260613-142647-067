(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function normalize(value) {
        return String(value || "").toLowerCase().replace(/\s+/g, "");
    }

    ready(function () {
        var body = document.body;
        var menuButton = document.querySelector("[data-menu-button]");
        var mobilePanel = document.querySelector("[data-mobile-panel]");

        if (menuButton && mobilePanel) {
            menuButton.addEventListener("click", function () {
                var open = mobilePanel.classList.toggle("is-open");
                body.classList.toggle("menu-open", open);
                menuButton.setAttribute("aria-expanded", open ? "true" : "false");
            });
        }

        document.querySelectorAll("[data-search-input]").forEach(function (input) {
            var targetSelector = input.getAttribute("data-search-input");
            var cards = Array.prototype.slice.call(document.querySelectorAll(targetSelector));
            var empty = document.querySelector(input.getAttribute("data-empty-target") || "");

            function applySearch() {
                var query = normalize(input.value);
                var shown = 0;
                cards.forEach(function (card) {
                    var matched = normalize(card.textContent).indexOf(query) !== -1;
                    card.style.display = matched ? "" : "none";
                    if (matched) {
                        shown += 1;
                    }
                });
                if (empty) {
                    empty.style.display = shown === 0 ? "block" : "none";
                }
            }

            input.addEventListener("input", applySearch);
            applySearch();
        });

        document.querySelectorAll("[data-filter-group]").forEach(function (group) {
            var targetSelector = group.getAttribute("data-filter-target");
            var cards = Array.prototype.slice.call(document.querySelectorAll(targetSelector));
            var buttons = Array.prototype.slice.call(group.querySelectorAll("[data-filter-value]"));

            buttons.forEach(function (button) {
                button.addEventListener("click", function () {
                    var value = button.getAttribute("data-filter-value");
                    buttons.forEach(function (item) {
                        item.classList.toggle("is-active", item === button);
                    });
                    cards.forEach(function (card) {
                        var text = card.getAttribute("data-filter-text") || card.textContent;
                        var matched = value === "all" || text.indexOf(value) !== -1;
                        card.style.display = matched ? "" : "none";
                    });
                });
            });
        });

        document.querySelectorAll("[data-hero-carousel]").forEach(function (carousel) {
            var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
            var dots = Array.prototype.slice.call(carousel.querySelectorAll(".hero-dot"));
            var index = 0;
            var timer = null;

            function show(nextIndex) {
                if (!slides.length) {
                    return;
                }
                index = (nextIndex + slides.length) % slides.length;
                slides.forEach(function (slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === index);
                });
                dots.forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === index);
                });
            }

            function play() {
                window.clearInterval(timer);
                timer = window.setInterval(function () {
                    show(index + 1);
                }, 5200);
            }

            dots.forEach(function (dot, dotIndex) {
                dot.addEventListener("click", function () {
                    show(dotIndex);
                    play();
                });
            });

            carousel.addEventListener("mouseenter", function () {
                window.clearInterval(timer);
            });
            carousel.addEventListener("mouseleave", play);
            show(0);
            play();
        });
    });
})();
