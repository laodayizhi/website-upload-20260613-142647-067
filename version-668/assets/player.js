(function () {
  function begin(shell) {
    var video = shell.querySelector('video');
    var stream = shell.getAttribute('data-stream');

    if (!video || !stream) {
      return;
    }

    function playVideo() {
      shell.classList.add('is-playing');
      var request = video.play();
      if (request && typeof request.catch === 'function') {
        request.catch(function () {});
      }
    }

    if (shell.getAttribute('data-ready') === 'true') {
      playVideo();
      return;
    }

    shell.setAttribute('data-ready', 'true');

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = stream;
      video.addEventListener('loadedmetadata', playVideo, { once: true });
      video.load();
      playVideo();
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({ enableWorker: true });
      hls.loadSource(stream);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, playVideo);
      return;
    }

    video.src = stream;
    video.load();
    playVideo();
  }

  document.querySelectorAll('.player-shell').forEach(function (shell) {
    var button = shell.querySelector('.player-start');
    var video = shell.querySelector('video');

    if (button) {
      button.addEventListener('click', function () {
        begin(shell);
      });
    }

    if (video) {
      video.addEventListener('click', function () {
        begin(shell);
      });
    }
  });
})();
