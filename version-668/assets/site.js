(function () {
  var toggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('[data-search-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = form.querySelector('input[name="q"]');
      var target = form.getAttribute('data-search-target') || 'search.html';
      var query = input ? input.value.trim() : '';
      window.location.href = query ? target + '?q=' + encodeURIComponent(query) : target;
    });
  });

  document.querySelectorAll('[data-local-search]').forEach(function (form) {
    var input = form.querySelector('[data-search-input]');
    var cards = document.querySelectorAll('[data-search-card]');

    function filterCards() {
      var query = input ? input.value.trim().toLowerCase() : '';
      cards.forEach(function (card) {
        var haystack = (card.getAttribute('data-search') || '').toLowerCase();
        card.hidden = query !== '' && haystack.indexOf(query) === -1;
      });
    }

    if (input) {
      var params = new URLSearchParams(window.location.search);
      var initial = params.get('q');
      if (initial) {
        input.value = initial;
      }
      input.addEventListener('input', filterCards);
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        filterCards();
      });
      filterCards();
    }
  });

  var slider = document.querySelector('[data-hero-slider]');
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
      });
    });

    if (slides.length > 1) {
      window.setInterval(function () {
        showSlide(current + 1);
      }, 5600);
    }
  }
})();
