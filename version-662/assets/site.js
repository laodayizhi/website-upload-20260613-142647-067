(function() {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  ready(function() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.site-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function() {
        nav.classList.toggle('is-open');
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
    if (slides.length && dots.length) {
      var current = 0;
      var show = function(index) {
        current = index;
        slides.forEach(function(slide, i) {
          slide.classList.toggle('active', i === index);
        });
        dots.forEach(function(dot, i) {
          dot.classList.toggle('active', i === index);
        });
      };
      dots.forEach(function(dot, i) {
        dot.addEventListener('click', function() {
          show(i);
        });
      });
      setInterval(function() {
        show((current + 1) % slides.length);
      }, 5200);
    }

    var params = new URLSearchParams(window.location.search);
    var q = params.get('q');
    var inputs = Array.prototype.slice.call(document.querySelectorAll('.movie-filter-input'));
    if (q && inputs.length) {
      inputs[0].value = q;
      filterCards(q);
    }
    inputs.forEach(function(input) {
      input.addEventListener('input', function() {
        filterCards(input.value);
      });
    });
  });

  function filterCards(value) {
    var term = String(value || '').trim().toLowerCase();
    var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));
    cards.forEach(function(card) {
      var text = (card.getAttribute('data-filter') || card.textContent || '').toLowerCase();
      card.classList.toggle('is-filter-hidden', Boolean(term) && text.indexOf(term) === -1);
    });
  }

  window.initPlayer = function(streamUrl) {
    var video = document.querySelector('[data-player]');
    var cover = document.querySelector('[data-cover]');
    if (!video || !cover || !streamUrl) {
      return;
    }
    var attached = false;
    var start = function() {
      cover.classList.add('is-hidden');
      if (!attached) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = streamUrl;
        } else if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({
            maxBufferLength: 30,
            enableWorker: true
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
        } else {
          video.src = streamUrl;
        }
        attached = true;
      }
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function() {});
      }
    };
    cover.addEventListener('click', start);
    video.addEventListener('click', function() {
      if (video.paused) {
        start();
      }
    });
  };
})();
