(function () {
  'use strict';

  const state = {
    zhuyinOn: false,
    rate: 1.0,
    isSpeaking: false,
    getSpeechText: null
  };

  function toggleZhuyin() {
    state.zhuyinOn = !state.zhuyinOn;
    document.body.classList.toggle('zhuyin-on', state.zhuyinOn);
    const btn = document.getElementById('btn-zhuyin');
    const label = document.getElementById('zhuyin-label');
    if (btn) btn.setAttribute('aria-pressed', String(state.zhuyinOn));
    if (label) label.textContent = state.zhuyinOn ? '注音：開' : '注音：關';
  }

  function toggleRate() {
    state.rate = state.rate === 1.0 ? 0.7 : 1.0;
    const btn = document.getElementById('btn-tts-rate');
    const label = document.getElementById('tts-rate-label');
    if (btn) btn.dataset.rate = String(state.rate);
    if (label) label.textContent = state.rate === 0.7 ? '0.7x 慢速' : '1.0x 正常';

    if (state.isSpeaking) {
      stopSpeak();
      speakCurrent();
    }
  }

  function stopSpeak() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    updatePlayButton();
  }

  function updatePlayButton() {
    const btn = document.getElementById('btn-tts-play');
    const label = document.getElementById('tts-play-label');
    if (btn) btn.setAttribute('aria-pressed', String(state.isSpeaking));
    if (label) label.textContent = state.isSpeaking ? '停止朗讀' : '朗讀題目';
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) {
      alert('此瀏覽器不支援語音朗讀功能，請改用 Chrome、Edge 或 Safari。');
      return;
    }
    stopSpeak();
    if (!text) return;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = state.rate;
    utter.pitch = 1.0;

    // 優先挑選繁體中文語音
    const voices = window.speechSynthesis.getVoices();
    const twVoice = voices.find((v) => v.lang === 'zh-TW' || v.lang === 'zh_TW')
      || voices.find((v) => v.lang && v.lang.startsWith('zh'));
    if (twVoice) utter.voice = twVoice;

    utter.onend = function () {
      state.isSpeaking = false;
      updatePlayButton();
    };
    utter.onerror = function () {
      state.isSpeaking = false;
      updatePlayButton();
    };

    state.isSpeaking = true;
    updatePlayButton();
    window.speechSynthesis.speak(utter);
  }

  function speakCurrent() {
    if (state.isSpeaking) {
      stopSpeak();
      return;
    }
    const text = typeof state.getSpeechText === 'function' ? state.getSpeechText() : '';
    speakText(text);
  }

  function init(options) {
    state.getSpeechText = options && options.getSpeechText ? options.getSpeechText : null;

    const btnZhuyin = document.getElementById('btn-zhuyin');
    const btnPlay = document.getElementById('btn-tts-play');
    const btnRate = document.getElementById('btn-tts-rate');

    if (btnZhuyin) btnZhuyin.addEventListener('click', toggleZhuyin);
    if (btnPlay) btnPlay.addEventListener('click', speakCurrent);
    if (btnRate) btnRate.addEventListener('click', toggleRate);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }

  window.TtsRuby = {
    init,
    speakText,
    stopSpeak
  };
})();
