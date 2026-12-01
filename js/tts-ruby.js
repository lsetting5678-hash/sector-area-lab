(function () {
  'use strict';

  const state = {
    zhuyinOn: false,
    rate: 1.0,
    isSpeaking: false,
    lastText: '',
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

    if (state.isSpeaking && state.lastText) {
      speakText(state.lastText);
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
    if (label) label.textContent = state.isSpeaking ? '停止' : '朗讀';
  }

  function showTextFallbackNotice(text) {
    const box = document.getElementById('translator-box');
    if (!box) return;
    box.textContent = `🔇 此裝置目前無離線中文語音引擎，請看文字提示：${text}`;
    box.hidden = false;
  }

  function speakText(text) {
    stopSpeak();
    if (!text) return;
    state.lastText = text;

    if (!('speechSynthesis' in window)) {
      showTextFallbackNotice(text);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const twVoice = voices.find((v) => v.lang === 'zh-TW' || v.lang === 'zh_TW')
      || voices.find((v) => v.lang && v.lang.startsWith('zh'));

    // 若離線且裝置完全無中文語音引擎，提供清楚文字替代提示
    if (!navigator.onLine && voices.length > 0 && !twVoice) {
      showTextFallbackNotice(text);
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = state.rate;
    utter.pitch = 1.0;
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

  function replayCurrent() {
    const text = (typeof state.getSpeechText === 'function' ? state.getSpeechText() : '') || state.lastText;
    speakText(text);
  }

  function init(options) {
    state.getSpeechText = options && options.getSpeechText ? options.getSpeechText : null;

    const btnZhuyin = document.getElementById('btn-zhuyin');
    const btnPlay = document.getElementById('btn-tts-play');
    const btnReplay = document.getElementById('btn-tts-replay');
    const btnRate = document.getElementById('btn-tts-rate');

    if (btnZhuyin) btnZhuyin.addEventListener('click', toggleZhuyin);
    if (btnPlay) btnPlay.addEventListener('click', speakCurrent);
    if (btnReplay) btnReplay.addEventListener('click', replayCurrent);
    if (btnRate) btnRate.addEventListener('click', toggleRate);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }

  window.TtsRuby = {
    init,
    speakText,
    stopSpeak,
    replayCurrent
  };
})();
