(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function initializeMobileMenu() {
    var button = document.querySelector('[data-mobile-menu-button]');
    var nav = document.querySelector('[data-mobile-nav]');

    if (!button || !nav) {
      return;
    }

    button.addEventListener('click', function () {
      nav.classList.toggle('is-open');
    });
  }

  function initializeHeroSlider() {
    var slider = document.querySelector('[data-hero-slider]');

    if (!slider) {
      return;
    }

    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var previous = slider.querySelector('[data-hero-prev]');
    var next = slider.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5600);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')));
        start();
      });
    });

    if (previous) {
      previous.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);

    show(0);
    start();
  }

  function initializeCardFilters() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-filter-section]'));

    sections.forEach(function (section) {
      var searchInput = section.querySelector('[data-card-search]');
      var yearFilter = section.querySelector('[data-year-filter]');
      var typeFilter = section.querySelector('[data-type-filter]');
      var regionFilter = section.querySelector('[data-region-filter]');
      var cards = Array.prototype.slice.call(section.querySelectorAll('[data-movie-card]'));
      var count = section.querySelector('[data-result-count]');
      var empty = section.querySelector('[data-empty-state]');

      function apply() {
        var keyword = normalize(searchInput && searchInput.value);
        var year = normalize(yearFilter && yearFilter.value);
        var type = normalize(typeFilter && typeFilter.value);
        var region = normalize(regionFilter && regionFilter.value);
        var visible = 0;

        cards.forEach(function (card) {
          var cardText = normalize(card.getAttribute('data-search'));
          var cardYear = normalize(card.getAttribute('data-year'));
          var cardType = normalize(card.getAttribute('data-type'));
          var cardRegion = normalize(card.getAttribute('data-region'));
          var matched = true;

          if (keyword && cardText.indexOf(keyword) === -1) {
            matched = false;
          }

          if (year && cardYear !== year) {
            matched = false;
          }

          if (type && cardType !== type) {
            matched = false;
          }

          if (region && cardRegion !== region) {
            matched = false;
          }

          card.hidden = !matched;

          if (matched) {
            visible += 1;
          }
        });

        if (count) {
          count.textContent = '显示 ' + visible + ' 部影片';
        }

        if (empty) {
          empty.hidden = visible !== 0;
        }
      }

      [searchInput, yearFilter, typeFilter, regionFilter].forEach(function (control) {
        if (control) {
          control.addEventListener('input', apply);
          control.addEventListener('change', apply);
        }
      });

      apply();
    });
  }

  function movieCardTemplate(movie) {
    var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
      return '<span>' + escapeHtml(tag) + '</span>';
    }).join('');

    var text = movie.one_line || movie.summary || '';
    var shortText = text.length > 80 ? text.slice(0, 79) + '…' : text;

    return [
      '<article class="movie-card">',
      '  <a class="poster" href="movies/' + movie.id + '.html" data-title="' + escapeHtml(movie.title) + '">',
      '    <img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy" onerror="this.closest(\'.poster\').classList.add(\'poster-missing\'); this.remove();">',
      '    <span class="poster-shade"></span>',
      '    <span class="year-badge">' + escapeHtml(movie.year) + '</span>',
      '    <span class="play-badge">播放</span>',
      '  </a>',
      '  <div class="movie-card-body">',
      '    <a class="movie-title" href="movies/' + movie.id + '.html">' + escapeHtml(movie.title) + '</a>',
      '    <div class="movie-meta">',
      '      <span>' + escapeHtml(movie.region) + '</span>',
      '      <span>' + escapeHtml(movie.type) + '</span>',
      '      <span>' + escapeHtml(movie.genre) + '</span>',
      '    </div>',
      '    <p>' + escapeHtml(shortText) + '</p>',
      '    <div class="tag-row">' + tags + '</div>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initializeSearchPage() {
    var page = document.querySelector('[data-search-page]');

    if (!page || !window.MOVIE_DATA) {
      return;
    }

    var form = page.querySelector('[data-search-form]');
    var input = page.querySelector('[data-search-input]');
    var category = page.querySelector('[data-search-category]');
    var year = page.querySelector('[data-search-year]');
    var type = page.querySelector('[data-search-type]');
    var count = page.querySelector('[data-search-count]');
    var results = page.querySelector('[data-search-results]');
    var params = new URLSearchParams(window.location.search);

    if (params.get('q')) {
      input.value = params.get('q');
    }

    function render() {
      var keyword = normalize(input.value);
      var selectedCategory = normalize(category.value);
      var selectedYear = normalize(year.value);
      var selectedType = normalize(type.value);

      var matched = window.MOVIE_DATA.filter(function (movie) {
        var text = normalize([
          movie.title,
          movie.region,
          movie.type,
          movie.year,
          movie.genre,
          movie.category_name,
          movie.one_line,
          movie.summary,
          (movie.tags || []).join(' ')
        ].join(' '));

        if (keyword && text.indexOf(keyword) === -1) {
          return false;
        }

        if (selectedCategory && normalize(movie.category_slug) !== selectedCategory) {
          return false;
        }

        if (selectedYear && normalize(movie.year) !== selectedYear) {
          return false;
        }

        if (selectedType && normalize(movie.type) !== selectedType) {
          return false;
        }

        return true;
      });

      var display = matched.slice(0, 120);
      results.innerHTML = display.map(movieCardTemplate).join('');

      if (count) {
        if (matched.length === 0) {
          count.textContent = '没有找到匹配影片';
        } else if (matched.length > display.length) {
          count.textContent = '找到 ' + matched.length + ' 部影片，当前显示前 ' + display.length + ' 部';
        } else {
          count.textContent = '找到 ' + matched.length + ' 部影片';
        }
      }
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        render();
      });
    }

    [input, category, year, type].forEach(function (control) {
      if (control) {
        control.addEventListener('input', render);
        control.addEventListener('change', render);
      }
    });

    render();
  }

  ready(function () {
    initializeMobileMenu();
    initializeHeroSlider();
    initializeCardFilters();
    initializeSearchPage();
  });
}());
