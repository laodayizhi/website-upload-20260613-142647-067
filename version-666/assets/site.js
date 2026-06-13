(function() {
  var menuButton = document.querySelector("[data-menu-toggle]");
  var mobilePanel = document.querySelector("[data-mobile-panel]");

  if (menuButton && mobilePanel) {
    menuButton.addEventListener("click", function() {
      mobilePanel.classList.toggle("is-open");
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
  var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
  var currentSlide = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(function(slide, slideIndex) {
      slide.classList.toggle("is-active", slideIndex === currentSlide);
    });

    dots.forEach(function(dot, dotIndex) {
      dot.classList.toggle("is-active", dotIndex === currentSlide);
    });
  }

  dots.forEach(function(dot, dotIndex) {
    dot.addEventListener("click", function() {
      showSlide(dotIndex);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function() {
      showSlide(currentSlide + 1);
    }, 5200);
  }

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  var filterInputs = Array.prototype.slice.call(document.querySelectorAll("[data-filter-input]"));

  filterInputs.forEach(function(input) {
    var scope = input.closest("[data-filter-scope]") || document;
    var cards = Array.prototype.slice.call(scope.querySelectorAll("[data-movie-card]"));

    input.addEventListener("input", function() {
      var keyword = normalize(input.value);

      cards.forEach(function(card) {
        var haystack = normalize(card.getAttribute("data-search"));
        card.classList.toggle("is-filtered-out", keyword && haystack.indexOf(keyword) === -1);
      });
    });
  });

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderSearchCard(movie) {
    var tags = (movie.tags || []).slice(0, 4).map(function(tag) {
      return "<span>" + escapeHtml(tag) + "</span>";
    }).join("");

    return "<article class=\"movie-card\">" +
      "<a href=\"" + escapeHtml(movie.url) + "\" aria-label=\"" + escapeHtml(movie.title) + "\">" +
      "<figure class=\"poster-wrap\"><img src=\"" + escapeHtml(movie.cover) + "\" alt=\"" + escapeHtml(movie.title) + "\" loading=\"lazy\"></figure>" +
      "<div class=\"movie-card-body\">" +
      "<div class=\"movie-meta-line\"><span>" + escapeHtml(movie.year) + "</span><span>" + escapeHtml(movie.region) + "</span><span>" + escapeHtml(movie.type) + "</span></div>" +
      "<h3>" + escapeHtml(movie.title) + "</h3>" +
      "<p>" + escapeHtml(movie.oneLine) + "</p>" +
      "<div class=\"tag-row\">" + tags + "</div>" +
      "</div></a></article>";
  }

  var searchResults = document.getElementById("searchResults");
  var searchTitle = document.getElementById("searchResultTitle");
  var searchInput = document.getElementById("searchPageInput");

  if (searchResults && window.MOVIE_SEARCH_DATA) {
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q") || "";

    if (searchInput) {
      searchInput.value = query;
    }

    var keyword = normalize(query);
    var resultData = window.MOVIE_SEARCH_DATA.filter(function(movie) {
      if (!keyword) {
        return true;
      }

      var haystack = normalize([
        movie.title,
        movie.year,
        movie.region,
        movie.type,
        movie.genre,
        movie.category,
        (movie.tags || []).join(" "),
        movie.oneLine
      ].join(" "));

      return haystack.indexOf(keyword) !== -1;
    });

    if (searchTitle) {
      searchTitle.textContent = keyword ? "搜索结果" : "影片检索";
    }

    if (resultData.length) {
      searchResults.innerHTML = resultData.map(renderSearchCard).join("");
    } else {
      searchResults.innerHTML = "<div class=\"empty-state\">没有找到相关影片</div>";
    }
  }
})();
