/**
 * 好時光遊戲盒｜主控程式
 * 負責：動態渲染遊戲清單、分類篩選、上次遊玩紀錄、字體縮放、
 *       全螢幕切換、PWA 安裝引導與 Service Worker 註冊。
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    textSize: 'goodTimeHub_textSize',
    lastPlayed: 'goodTimeHub_lastPlayed'
  };

  const state = {
    games: Array.isArray(window.GOOD_TIME_GAMES) ? window.GOOD_TIME_GAMES : [],
    activeCategory: '全部',
    deferredInstallPrompt: null,
    textSize: 'normal',
    lastPlayedId: '',
    toastTimerId: null
  };

  const el = {};

  function cacheElements() {
    el.body = document.body;
    el.btnRefresh = document.getElementById('btn-refresh');
    el.iconRefresh = document.getElementById('icon-refresh');
    el.labelRefresh = document.getElementById('label-refresh');
    el.btnTextSize = document.getElementById('btn-text-size');
    el.labelTextSize = document.getElementById('label-text-size');
    el.btnInstall = document.getElementById('btn-install');
    el.labelInstall = document.getElementById('label-install');
    el.btnFullscreen = document.getElementById('btn-fullscreen');
    el.iconFullscreen = document.getElementById('icon-fullscreen');
    el.labelFullscreen = document.getElementById('label-fullscreen');
    el.statusToast = document.getElementById('status-toast');

    el.greetingText = document.getElementById('greeting-text');
    el.categoryBar = document.getElementById('category-bar');
    el.gamesGrid = document.getElementById('games-grid');
    el.footerPwaTip = document.getElementById('footer-pwa-tip');
    el.btnOpenGuideInline = document.getElementById('btn-open-guide-inline');
    el.footerCount = document.getElementById('footer-count');

    el.installModal = document.getElementById('install-modal');
    el.btnCloseModal = document.getElementById('btn-close-modal');
    el.btnModalOk = document.getElementById('btn-modal-ok');
    el.nativeInstallBox = document.getElementById('native-install-box');
    el.btnTriggerInstall = document.getElementById('btn-trigger-install');
    el.tabIos = document.getElementById('tab-ios');
    el.tabAndroid = document.getElementById('tab-android');
    el.guideIos = document.getElementById('guide-ios');
    el.guideAndroid = document.getElementById('guide-android');
  }

  function safeStorageGet(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      // 忽略無痕模式儲存限制
    }
  }

  function isStandaloneMode() {
    return Boolean(
      window.navigator.standalone === true ||
      (window.matchMedia && (
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: standalone)').matches
      ))
    );
  }

  function isIOSDevice() {
    const ua = navigator.userAgent || '';
    const iOS = /iPad|iPhone|iPod/i.test(ua);
    const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return iOS || iPadOS;
  }

  function setTimeGreeting() {
    const hour = new Date().getHours();
    let prefix = '歡迎回來';
    if (hour >= 5 && hour < 12) prefix = '早安';
    else if (hour >= 12 && hour < 18) prefix = '午安';
    else prefix = '晚安';
    el.greetingText.textContent = `${prefix}！今天想玩哪一款遊戲呢？`;
  }

  /* ==================== 字體大小 ==================== */
  function applyTextSize(size) {
    state.textSize = size === 'large' ? 'large' : 'normal';
    const isLarge = state.textSize === 'large';
    el.body.setAttribute('data-text-size', state.textSize);
    el.btnTextSize.classList.toggle('is-active', isLarge);
    el.btnTextSize.setAttribute('aria-pressed', String(isLarge));
    el.labelTextSize.textContent = isLarge ? '標準字' : '特大字';
    safeStorageSet(STORAGE_KEYS.textSize, state.textSize);
  }

  /* ==================== 全螢幕切換 ==================== */
  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement
    );
  }

  function syncFullscreenUI() {
    if (isStandaloneMode()) {
      // 已從主畫面全螢幕開啟時，隱藏多餘的安裝與全螢幕按鈕
      el.btnInstall.classList.add('hidden');
      el.footerPwaTip.classList.add('hidden');
      el.btnFullscreen.classList.add('hidden');
      return;
    }

    const active = isFullscreenActive();
    el.btnFullscreen.classList.toggle('is-active', active);
    el.btnFullscreen.setAttribute('aria-pressed', String(active));
    el.iconFullscreen.textContent = active ? '⤢' : '⛶';
    el.labelFullscreen.textContent = active ? '退出全螢幕' : '全螢幕';
  }

  function toggleFullscreen() {
    const docEl = document.documentElement;
    if (isFullscreenActive()) {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (exitFn) Promise.resolve(exitFn.call(document)).catch(function () {});
      return;
    }

    const reqFn = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
    if (!reqFn) {
      openInstallModal();
      return;
    }

    try {
      const res = reqFn.call(docEl);
      if (res && typeof res.catch === 'function') {
        res.catch(function () {
          openInstallModal();
        });
      }
    } catch (err) {
      openInstallModal();
    }
  }

  /* ==================== 安裝引導彈窗 ==================== */
  function selectGuidePlatform(platform) {
    const isIos = platform === 'ios';
    el.tabIos.classList.toggle('is-active', isIos);
    el.tabIos.setAttribute('aria-selected', String(isIos));
    el.tabAndroid.classList.toggle('is-active', !isIos);
    el.tabAndroid.setAttribute('aria-selected', String(!isIos));
    el.guideIos.classList.toggle('hidden', !isIos);
    el.guideAndroid.classList.toggle('hidden', isIos);
  }

  function openInstallModal() {
    selectGuidePlatform(isIOSDevice() ? 'ios' : 'android');
    el.nativeInstallBox.classList.toggle('hidden', !state.deferredInstallPrompt);
    el.installModal.classList.remove('hidden');
  }

  function closeInstallModal() {
    el.installModal.classList.add('hidden');
  }

  function triggerNativeInstall() {
    if (!state.deferredInstallPrompt) {
      openInstallModal();
      return;
    }
    const promptEvent = state.deferredInstallPrompt;
    promptEvent.prompt();
    promptEvent.userChoice
      .then(function () {
        state.deferredInstallPrompt = null;
        el.nativeInstallBox.classList.add('hidden');
        closeInstallModal();
      })
      .catch(function () {});
  }

  /* ==================== 分類與卡片渲染 ==================== */
  function getCategories() {
    const set = [];
    state.games.forEach(function (g) {
      if (g.category && set.indexOf(g.category) === -1) {
        set.push(g.category);
      }
    });
    return set;
  }

  function renderCategories() {
    const categories = getCategories();
    el.categoryBar.innerHTML = '';

    // 只有 1 個分類以下時不需顯示篩選列
    if (categories.length < 2) {
      el.categoryBar.classList.add('hidden');
      return;
    }

    el.categoryBar.classList.remove('hidden');
    const items = ['全部'].concat(categories);

    items.forEach(function (cat) {
      const count = cat === '全部'
        ? state.games.length
        : state.games.filter(function (g) { return g.category === cat; }).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.activeCategory === cat ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.activeCategory === cat));
      btn.textContent = `${cat} (${count})`;
      btn.addEventListener('click', function () {
        state.activeCategory = cat;
        renderCategories();
        renderGames();
      });
      el.categoryBar.appendChild(btn);
    });
  }

  function buildCoverArt(game) {
    if (game.coverType === 'tianjiu') {
      return `
        <div class="cover-art-stage" aria-hidden="true">
          <div class="mini-domino mini-domino--left">
            <div class="mini-domino__half">
              <span class="pip pip--red"></span><span class="pip pip--red"></span>
              <span class="pip pip--dark"></span><span class="pip pip--dark"></span>
              <span class="pip pip--dark"></span><span class="pip pip--dark"></span>
            </div>
            <div class="mini-domino__divider"></div>
            <div class="mini-domino__half">
              <span class="pip pip--red"></span><span class="pip pip--red"></span>
              <span class="pip pip--dark"></span><span class="pip pip--dark"></span>
              <span class="pip pip--dark"></span><span class="pip pip--dark"></span>
            </div>
          </div>
          <div class="mini-domino mini-domino--right">
            <div class="mini-domino__half">
              <span class="pip pip--red"></span>
            </div>
            <div class="mini-domino__divider"></div>
            <div class="mini-domino__half">
              <span class="pip pip--red"></span>
            </div>
          </div>
        </div>
      `;
    }

    if (game.coverType === 'mahjong') {
      return `
        <div class="cover-art-stage" aria-hidden="true">
          <div class="mini-mj mini-mj--1">中</div>
          <div class="mini-mj mini-mj--2">發</div>
          <div class="mini-mj mini-mj--3"><span>九</span><span>萬</span></div>
        </div>
      `;
    }

    if (game.coverType === 'sudoku') {
      return `
        <div class="cover-art-stage" aria-hidden="true">
          <div class="mini-sudoku">
            <span class="mini-sudoku__cell">4</span>
            <span class="mini-sudoku__cell mini-sudoku__cell--user">9</span>
            <span class="mini-sudoku__cell">2</span>
            <span class="mini-sudoku__cell mini-sudoku__cell--user">3</span>
            <span class="mini-sudoku__cell mini-sudoku__cell--gold">5</span>
            <span class="mini-sudoku__cell">7</span>
            <span class="mini-sudoku__cell">8</span>
            <span class="mini-sudoku__cell">1</span>
            <span class="mini-sudoku__cell mini-sudoku__cell--user">6</span>
          </div>
        </div>
      `;
    }

    if (game.coverType === 'image' && game.coverImage) {
      return `
        <img class="game-card__cover-img" src="${game.coverImage}" alt="${game.coverAlt || game.title}" loading="lazy" draggable="false" />
        <div class="game-card__cover-scrim" aria-hidden="true"></div>
      `;
    }

    return `
      <div class="cover-emoji-badge" aria-hidden="true">${game.icon || '🎮'}</div>
    `;
  }

  function isLocalFolderContext() {
    if (window.location.protocol === 'file:') return true;
    try {
      const p = decodeURIComponent(window.location.pathname);
      return p.indexOf('/首頁-好時光遊戲盒/') !== -1 || p.indexOf('/好時光遊戲盒/') !== -1;
    } catch (err) {
      return false;
    }
  }

  function resolveGameUrl(game) {
    if (isLocalFolderContext() && game.localUrl) {
      return game.localUrl;
    }
    return game.url;
  }

  function renderGames() {
    const filtered = state.activeCategory === '全部'
      ? state.games
      : state.games.filter(function (g) { return g.category === state.activeCategory; });

    el.gamesGrid.innerHTML = '';

    filtered.forEach(function (game) {
      const targetUrl = resolveGameUrl(game);
      const theme = game.theme || 'emerald';
      const isWarm = theme === 'warm';
      const isRecent = state.lastPlayedId && state.lastPlayedId === game.id;
      const playBtnClass = theme === 'warm'
        ? 'play-btn play-btn--warm'
        : theme === 'indigo'
          ? 'play-btn play-btn--indigo'
          : theme === 'plum'
            ? 'play-btn play-btn--plum'
            : 'play-btn';

      const card = document.createElement('a');
      card.className = 'game-card';
      card.href = targetUrl;
      card.setAttribute('aria-label', `開始遊玩 ${game.title}：${game.subtitle || ''}`);

      const tagsHtml = (game.tags || [])
        .map(function (tag) { return `<span class="feature-tag">${tag}</span>`; })
        .join('');

      card.innerHTML = `
        <div class="game-card__cover game-card__cover--${theme}">
          <div class="game-card__badges">
            <span class="cover-badge ${isWarm ? 'cover-badge--light' : ''}">${game.badge || game.category || '精選遊戲'}</span>
            ${isRecent ? '<span class="recent-badge">★ 上次遊玩</span>' : ''}
          </div>
          ${buildCoverArt(game)}
        </div>
        <div class="game-card__body">
          <div class="game-card__head">
            <h2 class="game-card__title">${game.title}</h2>
            ${game.subtitle ? `<span class="game-card__subtitle">${game.subtitle}</span>` : ''}
          </div>
          <p class="game-card__desc">${game.description || ''}</p>
          ${tagsHtml ? `<div class="game-card__tags">${tagsHtml}</div>` : ''}
          <div class="game-card__cta">
            <span class="${playBtnClass}">
              <span>開始遊玩</span>
              <span aria-hidden="true">→</span>
            </span>
          </div>
        </div>
      `;

      card.addEventListener('click', function (ev) {
        safeStorageSet(STORAGE_KEYS.lastPlayed, game.id);
        // 在 iOS 主畫面獨立模式下使用 location.href 確保不跳出全螢幕視窗
        if (window.navigator.standalone === true) {
          ev.preventDefault();
          window.location.href = targetUrl;
        }
      });

      el.gamesGrid.appendChild(card);
    });

    el.footerCount.textContent = `好時光遊戲盒・目前共收錄 ${state.games.length} 款精選遊戲，未來將陸續新增`;
  }

  /* ==================== 提示訊息與強制重新整理 ==================== */
  function showToast(message, durationMs) {
    if (!el.statusToast) return;
    if (state.toastTimerId) {
      clearTimeout(state.toastTimerId);
      state.toastTimerId = null;
    }
    el.statusToast.textContent = message;
    el.statusToast.classList.remove('hidden');
    state.toastTimerId = setTimeout(function () {
      el.statusToast.classList.add('hidden');
      state.toastTimerId = null;
    }, durationMs || 2600);
  }

  function handlePostRefreshFeedback() {
    if (window.location.protocol === 'file:') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('_refresh')) {
        url.searchParams.delete('_refresh');
        const cleanUrl = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
        window.history.replaceState(null, '', cleanUrl);
        showToast('已更新到最新版本 ✨', 2800);
      }
    } catch (err) {
      // 忽略網址處理例外
    }
  }

  async function forceRefreshPage() {
    if (navigator.onLine === false) {
      showToast('目前為離線狀態，請連線後再重新整理', 3000);
      return;
    }

    if (el.btnRefresh) el.btnRefresh.disabled = true;
    if (el.iconRefresh) el.iconRefresh.classList.add('is-spinning');
    if (el.labelRefresh) el.labelRefresh.textContent = '更新中…';

    try {
      // 清除舊的 PWA 快取，確保讀取伺服器最新版本
      if ('caches' in window && window.caches && typeof window.caches.keys === 'function') {
        const keys = await window.caches.keys();
        await Promise.all(keys.map(function (key) { return window.caches.delete(key); }));
      }
    } catch (err) {
      // 忽略快取存取限制
    }

    try {
      // 通知 Service Worker 檢查最新腳本
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(function (reg) {
          return reg.update().catch(function () {});
        }));
      }
    } catch (err) {
      // 忽略 Service Worker 更新例外
    }

    if (window.location.protocol === 'file:') {
      window.location.reload();
      return;
    }

    try {
      const freshUrl = new URL(window.location.href);
      freshUrl.searchParams.set('_refresh', String(Date.now()));
      window.location.replace(freshUrl.toString());
    } catch (err) {
      window.location.reload();
    }
  }

  /* ==================== PWA Service Worker 註冊 ==================== */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isSecure =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isSecure) return;

    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
    });
  }

  /* ==================== 事件綁定 ==================== */
  function bindEvents() {
    if (el.btnRefresh) {
      el.btnRefresh.addEventListener('click', forceRefreshPage);
    }

    el.btnTextSize.addEventListener('click', function () {
      applyTextSize(state.textSize === 'large' ? 'normal' : 'large');
    });

    el.btnFullscreen.addEventListener('click', toggleFullscreen);

    el.btnInstall.addEventListener('click', function () {
      if (state.deferredInstallPrompt) {
        triggerNativeInstall();
      } else {
        openInstallModal();
      }
    });

    el.btnOpenGuideInline.addEventListener('click', openInstallModal);
    el.btnCloseModal.addEventListener('click', closeInstallModal);
    el.btnModalOk.addEventListener('click', closeInstallModal);
    el.btnTriggerInstall.addEventListener('click', triggerNativeInstall);

    el.installModal.addEventListener('click', function (ev) {
      if (ev.target === el.installModal) closeInstallModal();
    });

    el.tabIos.addEventListener('click', function () { selectGuidePlatform('ios'); });
    el.tabAndroid.addEventListener('click', function () { selectGuidePlatform('android'); });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !el.installModal.classList.contains('hidden')) {
        closeInstallModal();
      }
    });

    document.addEventListener('fullscreenchange', syncFullscreenUI);
    document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      state.deferredInstallPrompt = ev;
      el.labelInstall.textContent = '安裝到主畫面';
    });

    window.addEventListener('appinstalled', function () {
      state.deferredInstallPrompt = null;
      el.btnInstall.classList.add('hidden');
      el.footerPwaTip.classList.add('hidden');
      closeInstallModal();
    });

    // 停用長按／右鍵選單與圖片拖曳，避免手機／平板誤觸下載或預覽選單
    document.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
    });

    document.addEventListener('dragstart', function (ev) {
      ev.preventDefault();
    });
  }

  /* ==================== 初始化 ==================== */
  function init() {
    cacheElements();
    state.lastPlayedId = safeStorageGet(STORAGE_KEYS.lastPlayed, '');
    applyTextSize(safeStorageGet(STORAGE_KEYS.textSize, 'normal'));
    setTimeGreeting();
    renderCategories();
    renderGames();
    bindEvents();
    syncFullscreenUI();
    handlePostRefreshFeedback();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
