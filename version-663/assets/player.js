import { H as UploadedHls } from './hls-core.js';

function initializeHlsPlayer(wrapper) {
  var video = wrapper.querySelector('video[data-src]');
  var playButton = wrapper.querySelector('[data-play-button]');
  var status = wrapper.querySelector('[data-player-status]');
  var source = video ? video.getAttribute('data-src') : '';
  var hls = null;
  var attached = false;

  if (!video || !source) {
    return;
  }

  function setStatus(message) {
    if (status) {
      status.textContent = message;
    }
  }

  function attachSource() {
    if (attached) {
      return Promise.resolve();
    }

    attached = true;
    setStatus('正在初始化 HLS 播放源...');

    if (UploadedHls && UploadedHls.isSupported()) {
      hls = new UploadedHls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });

      hls.loadSource(source);
      hls.attachMedia(video);

      hls.on(UploadedHls.Events.MANIFEST_PARSED, function () {
        setStatus('播放源已就绪，正在播放。');
      });

      hls.on(UploadedHls.Events.ERROR, function (event, data) {
        if (data && data.fatal) {
          setStatus('播放源加载异常，请刷新页面或稍后重试。');
        }
      });

      return Promise.resolve();
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      setStatus('浏览器原生 HLS 已启用，正在播放。');
      return Promise.resolve();
    }

    setStatus('当前浏览器不支持 HLS 播放。');
    return Promise.reject(new Error('HLS is not supported'));
  }

  function playVideo() {
    attachSource()
      .then(function () {
        return video.play();
      })
      .then(function () {
        if (playButton) {
          playButton.classList.add('is-hidden');
        }
      })
      .catch(function () {
        setStatus('播放未自动开始，请再次点击视频控件。');
      });
  }

  if (playButton) {
    playButton.addEventListener('click', playVideo);
  }

  video.addEventListener('play', function () {
    if (!attached) {
      attachSource();
    }

    if (playButton) {
      playButton.classList.add('is-hidden');
    }
  });

  video.addEventListener('pause', function () {
    if (playButton) {
      playButton.classList.remove('is-hidden');
    }
  });

  video.addEventListener('ended', function () {
    if (playButton) {
      playButton.classList.remove('is-hidden');
    }
  });

  window.addEventListener('pagehide', function () {
    if (hls) {
      hls.destroy();
      hls = null;
    }
  });
}

document.querySelectorAll('[data-hls-player]').forEach(initializeHlsPlayer);
