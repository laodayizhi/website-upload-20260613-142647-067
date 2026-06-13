(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function initNavigation() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav = document.querySelector('[data-nav]');
    if (!toggle || !nav) {
      return;
    }
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function initHero() {
    var slider = document.querySelector('[data-hero-slider]');
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    if (!slides.length) {
      return;
    }
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function normalize(text) {
    return (text || '').toString().trim().toLowerCase();
  }

  function initFilters() {
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));
    panels.forEach(function (panel) {
      var root = panel.closest('[data-filter-root]') || document;
      var input = panel.querySelector('[data-search-input]');
      var yearSelect = panel.querySelector('[data-year-select]');
      var typeSelect = panel.querySelector('[data-type-select]');
      var chips = Array.prototype.slice.call(panel.querySelectorAll('[data-filter-chip]'));
      var cards = Array.prototype.slice.call(root.querySelectorAll('[data-movie-card]'));
      var empty = root.querySelector('[data-empty-state]');
      var activeChip = '';

      function apply() {
        var query = normalize(input ? input.value : '');
        var year = yearSelect ? yearSelect.value : '';
        var type = typeSelect ? typeSelect.value : '';
        var visibleCount = 0;

        cards.forEach(function (card) {
          var search = normalize(card.getAttribute('data-search'));
          var cardYear = card.getAttribute('data-year') || '';
          var cardType = card.getAttribute('data-type') || '';
          var matched = true;

          if (query && search.indexOf(query) === -1) {
            matched = false;
          }
          if (year && cardYear !== year) {
            matched = false;
          }
          if (type && cardType !== type) {
            matched = false;
          }
          if (activeChip && search.indexOf(activeChip) === -1) {
            matched = false;
          }

          card.classList.toggle('hidden-by-filter', !matched);
          if (matched) {
            visibleCount += 1;
          }
        });

        if (empty) {
          empty.style.display = visibleCount ? 'none' : 'block';
        }
      }

      if (input) {
        input.addEventListener('input', apply);
      }
      if (yearSelect) {
        yearSelect.addEventListener('change', apply);
      }
      if (typeSelect) {
        typeSelect.addEventListener('change', apply);
      }
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var value = normalize(chip.getAttribute('data-filter-chip'));
          if (activeChip === value) {
            activeChip = '';
            chip.classList.remove('active');
          } else {
            activeChip = value;
            chips.forEach(function (item) {
              item.classList.remove('active');
            });
            chip.classList.add('active');
          }
          apply();
        });
      });
      apply();
    });
  }

  function initPlayer() {
    var player = document.querySelector('[data-player]');
    if (!player) {
      return;
    }
    var video = player.querySelector('video[data-stream]');
    var cover = player.querySelector('[data-play]');
    if (!video || !cover) {
      return;
    }
    var stream = video.getAttribute('data-stream');
    var started = false;
    var hlsInstance = null;

    function attachStream() {
      if (started) {
        return;
      }
      started = true;
      cover.classList.add('is-hidden');
      video.setAttribute('controls', 'controls');

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
        video.play().catch(function () {});
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(function () {});
        });
        return;
      }

      video.src = stream;
      video.play().catch(function () {});
    }

    cover.addEventListener('click', attachStream);
    video.addEventListener('click', function () {
      if (!started) {
        attachStream();
      }
    });
    window.addEventListener('pagehide', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }

  ready(function () {
    initNavigation();
    initHero();
    initFilters();
    initPlayer();
  });
})();
