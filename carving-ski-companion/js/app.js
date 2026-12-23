/**
 * 刻滑雪伴 — 主介面控制器
 * 串聯四大分頁、長野基地橫向 PK 看板、全球搜尋、GPS 定位、刻滑技能樹與打卡日誌
 */
(function () {
  const { BASE_HUBS, RESORTS, CARVING_STAGES, TROUBLESHOOTING_CARDS, Weather, Tracker } = window.SkiApp;

  const SNOW_FEEL_OPTIONS = ['極品麵條雪', '乾冷硬實', '新雪偏軟', '午後亂雪', '微濕思樂冰'];
  const FATIGUE_OPTIONS = [
    { id: 'fresh', label: '💪 精神飽滿' },
    { id: 'moderate', label: '🦵 大腿微酸' },
    { id: 'heavy', label: '🔥 鐵腿警戒' }
  ];

  let currentGuideResortId = 'sugadaira';
  let latestWeatherMap = {}; // resortId -> weather object
  let userGpsCoords = null;  // { lat, lon }
  let toastTimer = null;

  function showToast(text) {
    const el = document.getElementById('toastMsg');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAllResorts() {
    const custom = Tracker.getState().customResorts || [];
    return [...RESORTS, ...custom];
  }

  function getResortById(id) {
    return getAllResorts().find((r) => r.id === id) || RESORTS[0];
  }

  function renderStars(count) {
    const n = Math.max(1, Math.min(5, Math.round(count || 4)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  // ==================== 主題深淺色切換 ====================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('themeIcon');
    const label = document.getElementById('themeLabel');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (theme === 'light') {
      icon.textContent = '🌙';
      label.textContent = '深色版';
      if (metaTheme) metaTheme.setAttribute('content', '#eef3f9');
    } else {
      icon.textContent = '☀️';
      label.textContent = '強光版';
      if (metaTheme) metaTheme.setAttribute('content', '#09101d');
    }
  }

  // ==================== 底部導覽分頁切換 ====================
  function switchTab(tabId) {
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === tabId);
    });
    document.querySelectorAll('.nav-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tabId === 'tab-guide') {
      renderGuideDetail();
    } else if (tabId === 'tab-skills') {
      renderSkillsTree();
    } else if (tabId === 'tab-log') {
      renderLogTab();
    }
  }

  // ==================== 分頁一：今日選場橫向 PK 看板 ====================
  function populateBaseHubSelect() {
    const state = Tracker.getState();
    const sel = document.getElementById('selectBaseHub');
    sel.innerHTML = BASE_HUBS.map(
      (h) => `<option value="${h.id}" ${h.id === state.activeBaseHub ? 'selected' : ''}>${escapeHtml(h.name)}（${escapeHtml(h.subtitle)}）</option>`
    ).join('');
    updateHeaderSubtitle();
  }

  function updateHeaderSubtitle() {
    const state = Tracker.getState();
    const hub = BASE_HUBS.find((h) => h.id === state.activeBaseHub) || BASE_HUBS[0];
    document.getElementById('headerHubSubtitle').textContent = `${hub.name}・單板日式刻滑`;
  }

  function updateModeSwitchUI() {
    const mode = Tracker.getState().decisionMode;
    const btnCarve = document.getElementById('btnModeCarving');
    const btnPowder = document.getElementById('btnModePowder');
    const hint = document.getElementById('radarSortHint');

    btnCarve.classList.toggle('active-carve', mode === 'carving');
    btnPowder.classList.toggle('active-powder', mode === 'powder');

    if (mode === 'carving') {
      hint.textContent = '🔪 目前按「刻滑適滑度」排序：優先推薦微風穩定、視線清晰、零下緊實壓雪道雪場';
    } else {
      hint.textContent = '❄️ 目前按「追粉指數」排序：優先推薦新降雪豐沛、低溫乾粉且未達停纜車風速雪場';
    }
  }

  function getActiveHubResorts() {
    const state = Tracker.getState();
    const all = getAllResorts();
    if (state.activeBaseHub === 'favorites') {
      return state.customResorts || [];
    }
    return all.filter((r) => r.hub === state.activeBaseHub);
  }

  async function loadAndRenderRadar(forceRefresh = false) {
    const container = document.getElementById('radarResortList');
    const state = Tracker.getState();
    updateModeSwitchUI();

    const targetResorts = getActiveHubResorts();
    if (targetResorts.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:26px 16px;">
          <p style="font-weight:800; margin:0 0 6px;">目前「我的全球收藏」尚無自訂雪場</p>
          <p class="muted-note">請點擊上方「🌍 搜尋全球雪場」輸入世界各地雪場或山區名稱加入收藏！</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="card" style="text-align:center; padding:24px;">
        <p style="margin:0; font-weight:700;">❄️ 正在同步 ${targetResorts.length} 座雪場即時海拔氣象與風速...</p>
      </div>
    `;

    const pairs = await Weather.fetchBatchResortsWeather(targetResorts, forceRefresh);
    pairs.forEach(({ resort, weather }) => {
      latestWeatherMap[resort.id] = weather;
    });

    renderRadarCards(pairs);
  }

  function renderRadarCards(pairs) {
    const container = document.getElementById('radarResortList');
    const mode = Tracker.getState().decisionMode;

    const sorted = [...pairs].sort((a, b) => {
      const scoreA = mode === 'carving' ? a.weather.carvingScore : a.weather.powderScore;
      const scoreB = mode === 'carving' ? b.weather.carvingScore : b.weather.powderScore;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (a.resort.transitFromBase?.durationMin || 99) - (b.resort.transitFromBase?.durationMin || 99);
    });

    container.innerHTML = sorted
      .map(({ resort, weather }, idx) => {
        const rank = idx + 1;
        const isCarve = mode === 'carving';
        const score = isCarve ? weather.carvingScore : weather.powderScore;
        const stars = isCarve ? weather.carvingStars : weather.powderStars;
        const verdict = isCarve ? weather.carvingVerdict : weather.powderVerdict;
        const scoreTitle = isCarve ? '刻滑適滑' : '追粉推薦';

        const riskClass =
          weather.liftRisk.level === 'low'
            ? 'pill-ok'
            : weather.liftRisk.level === 'medium'
            ? 'pill-warn'
            : 'pill-danger';

        const durationText = resort.transitFromBase?.durationMin
          ? `距${resort.transitFromBase.hubName}約 ${resort.transitFromBase.durationMin} 分鐘`
          : '自訂地點';

        const gpsDistText = userGpsCoords
          ? `・距目前定位 ${Weather.haversineKm(userGpsCoords.lat, userGpsCoords.lon, resort.lat, resort.lon)} 公里`
          : '';

        const removeBtnHtml = resort.isCustom
          ? `<button type="button" class="icon-pill-btn btn-remove-custom" data-id="${escapeHtml(resort.id)}" style="margin-top:8px; width:100%; justify-content:center; color:var(--status-danger);">🗑️ 從收藏移除此雪場</button>`
          : '';

        return `
          <article class="card ${rank === 1 ? 'card-featured' : ''}">
            <div class="resort-pk-header">
              <div>
                <span class="rank-badge ${rank <= 2 ? 'rank-top' : 'rank-normal'}">
                  ${rank === 1 ? '👑 今日首選推薦 #1' : rank === 2 ? '⭐ 熱門備案 #2' : `推薦順位 #${rank}`}
                </span>
                <h3 class="resort-name-title">${escapeHtml(resort.name)}</h3>
                <div class="resort-meta-line">
                  ${escapeHtml(resort.regionLabel)}・${escapeHtml(durationText)}${escapeHtml(gpsDistText)}
                </div>
              </div>
              <div class="score-box">
                <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${scoreTitle}</div>
                <div class="score-num">${score}<span style="font-size:0.75rem;">分</span></div>
                <div class="score-stars">${renderStars(stars)}</div>
              </div>
            </div>

            <div class="tag-row">
              <span class="status-pill ${riskClass}">🚡 ${escapeHtml(weather.liftRisk.label)}</span>
              <span class="status-pill pill-info">❄️ ${escapeHtml(weather.snowQualityLabel)}</span>
              ${weather.isOfflineFallback ? '<span class="status-pill pill-warn">離線快取資料</span>' : ''}
            </div>

            <div class="metrics-grid">
              <div class="metric-cell">
                <span class="metric-label">天氣與能見度（海拔 ${weather.queriedElevation} 公尺）</span>
                <span class="metric-val">${weather.weatherMeta.icon} ${escapeHtml(weather.weatherMeta.text)}</span>
              </div>
              <div class="metric-cell">
                <span class="metric-label">即時氣溫／體感</span>
                <span class="metric-val">${weather.temp}°C（體感 ${weather.feelsLike}°C）</span>
              </div>
              <div class="metric-cell">
                <span class="metric-label">今日降雪／目前積雪</span>
                <span class="metric-val">新雪 ${weather.todaySnowCm} 公分｜積雪 ${weather.snowDepthCm} 公分</span>
              </div>
              <div class="metric-cell">
                <span class="metric-label">風向風速（最大陣風）</span>
                <span class="metric-val">${escapeHtml(weather.windDirText)} ${weather.windSpeed}（陣風 ${weather.windGust}）公里/時</span>
              </div>
            </div>

            <div class="verdict-banner">
              <strong>今日建議：</strong>${escapeHtml(verdict)}
              ${resort.transitFromBase?.boardingSpot ? `<br/><span style="font-size:0.81rem; color:var(--text-muted);">🚌 乘車處：${escapeHtml(resort.transitFromBase.boardingSpot)}</span>` : ''}
            </div>

            <div class="card-action-row">
              <button type="button" class="secondary-btn btn-open-guide" data-id="${escapeHtml(resort.id)}">
                🏔️ 雪道與交通攻略
              </button>
              <button type="button" class="primary-btn btn-set-today-resort" data-id="${escapeHtml(resort.id)}">
                🎯 設為今日目標
              </button>
            </div>
            ${removeBtnHtml}
          </article>
        `;
      })
      .join('');
  }

  // ==================== GPS 定位最近雪場 ====================
  function handleGpsLocate() {
    const banner = document.getElementById('gpsStatusBanner');
    banner.style.display = 'block';

    if (!navigator.geolocation) {
      banner.innerHTML = '⚠️ 你的瀏覽器目前不支援定位功能，請直接從上方下拉選單切換雪區或使用全球搜尋。';
      return;
    }

    banner.innerHTML = '📡 正在取得你的目前衛星定位與最近雪場距離...';
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        userGpsCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        const all = getAllResorts();
        const withDist = all
          .map((r) => ({
            resort: r,
            distKm: Weather.haversineKm(userGpsCoords.lat, userGpsCoords.lon, r.lat, r.lon)
          }))
          .sort((a, b) => a.distKm - b.distKm);

        const nearest = withDist[0];
        // 同步查詢目前定位點本身的即時氣溫
        const hereTempResort = {
          id: 'gps_current_spot',
          lat: userGpsCoords.lat,
          lon: userGpsCoords.lon
        };
        const hereWeather = await Weather.fetchResortWeather(hereTempResort, true);

        banner.innerHTML = `
          📍 <strong>定位成功！</strong>你目前位置氣溫 <strong>${hereWeather.temp}°C</strong>（${escapeHtml(hereWeather.weatherMeta.text)}）。<br/>
          距離最近的內建／收藏雪場為：<strong>${escapeHtml(nearest.resort.name)}</strong>（直線距離約 ${nearest.distKm} 公里）。
        `;

        // 若最近雪場屬於某個基地，自動切換過去並重新顯示距離標籤
        if (nearest.distKm <= 300 && nearest.resort.hub) {
          Tracker.updatePreferences({ activeBaseHub: nearest.resort.hub });
          populateBaseHubSelect();
        }
        loadAndRenderRadar(false);
      },
      () => {
        banner.innerHTML = 'ℹ️ 未取得定位權限（若人在室內或台灣規劃行程，可直接選擇「長野車站基地」或使用「搜尋全球雪場」查看即時雪況！）。';
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  // ==================== 全球任意雪場搜尋 ====================
  async function handleGlobalSearch() {
    const input = document.getElementById('inputGlobalSearch');
    const listEl = document.getElementById('globalSearchResults');
    const q = (input.value || '').trim();
    if (!q) {
      showToast('請先輸入想查詢的雪場或地區名稱');
      return;
    }

    listEl.innerHTML = '<div class="muted-note">🔍 正在搜尋全球地理與山區資料庫...</div>';
    try {
      const results = await Weather.searchGlobalLocations(q);
      if (results.length === 0) {
        listEl.innerHTML = '<div class="muted-note">找不到符合的地點，建議嘗試輸入所在城市或著名山區名稱（例如：白馬、二世谷、留壽都、策馬特、惠斯勒）。</div>';
        return;
      }

      listEl.innerHTML = results
        .map(
          (loc, i) => `
          <div class="search-result-item">
            <div>
              <div style="font-weight:800; font-size:0.95rem;">${escapeHtml(loc.name)}</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">
                ${escapeHtml(loc.country)}${loc.admin1 ? '・' + escapeHtml(loc.admin1) : ''}｜海拔約 ${loc.elevation} 公尺
              </div>
            </div>
            <button type="button" class="primary-btn btn-add-global-loc" data-idx="${i}" style="padding:8px 12px; font-size:0.82rem; flex-shrink:0;">
              ＋ 收藏看雪況
            </button>
          </div>
        `
        )
        .join('');

      listEl.querySelectorAll('.btn-add-global-loc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const loc = results[Number(btn.getAttribute('data-idx'))];
          const added = Tracker.addCustomResort(loc);
          Tracker.updatePreferences({ activeBaseHub: 'favorites' });
          populateBaseHubSelect();
          populateResortDropdowns();
          document.getElementById('globalSearchDrawer').classList.remove('open');
          showToast(added ? `已將「${loc.name}」加入全球收藏！` : `「${loc.name}」已在你的收藏清單中`);
          loadAndRenderRadar(true);
        });
      });
    } catch (e) {
      listEl.innerHTML = '<div class="muted-note">目前無法連線至搜尋服務，請檢查網路連線後再試。</div>';
    }
  }

  // ==================== 分頁二：雪場深度攻略與交通導航 ====================
  function populateResortDropdowns() {
    const all = getAllResorts();
    const state = Tracker.getState();

    const guideSel = document.getElementById('selectGuideResort');
    const todaySel = document.getElementById('selectTodayResort');

    const optionsHtml = all
      .map(
        (r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}（${escapeHtml(r.regionLabel)}）</option>`
      )
      .join('');

    guideSel.innerHTML = optionsHtml;
    if (all.some((r) => r.id === currentGuideResortId)) {
      guideSel.value = currentGuideResortId;
    }

    todaySel.innerHTML = optionsHtml;
    if (all.some((r) => r.id === state.todayGoal.resortId)) {
      todaySel.value = state.todayGoal.resortId;
    }
  }

  async function renderGuideDetail() {
    const resort = getResortById(currentGuideResortId);
    const container = document.getElementById('guideDetailContainer');
    document.getElementById('selectGuideResort').value = resort.id;

    let weather = latestWeatherMap[resort.id];
    if (!weather) {
      container.innerHTML = '<div class="card"><p style="margin:0;">正在載入雪場詳細天氣與三日預報...</p></div>';
      weather = await Weather.fetchResortWeather(resort, false);
      latestWeatherMap[resort.id] = weather;
    }

    // 組裝 Google 地圖大眾運輸／自駕路線連結
    const baseHubObj = BASE_HUBS.find((h) => h.id === resort.hub);
    const originParam = userGpsCoords
      ? `${userGpsCoords.lat},${userGpsCoords.lon}`
      : baseHubObj && resort.hub !== 'favorites'
      ? `${baseHubObj.lat},${baseHubObj.lon}`
      : '';
    const mapsUrl = originParam
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originParam)}&destination=${resort.lat},${resort.lon}&travelmode=transit`
      : `https://www.google.com/maps/search/?api=1&query=${resort.lat},${resort.lon}`;

    const forecastHtml =
      weather.forecastDays && weather.forecastDays.length > 0
        ? `
        <div class="forecast-3day-grid">
          ${weather.forecastDays
            .map((fd, i) => {
              const dayTitle = i === 0 ? '今日' : i === 1 ? '明日' : '後日';
              return `
                <div class="forecast-day-box">
                  <div style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">${dayTitle}</div>
                  <div style="font-size:1.4rem; margin:4px 0;">${fd.icon}</div>
                  <div style="font-size:0.8rem; font-weight:700;">${fd.min}° ~ ${fd.max}°C</div>
                  <div style="font-size:0.77rem; color:var(--accent-primary); margin-top:3px;">降雪 ${fd.snowCm} 公分</div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
        : '';

    container.innerHTML = `
      <div class="card card-featured">
        <div class="resort-pk-header">
          <div>
            <span class="status-pill pill-info">${escapeHtml(resort.regionLabel)}</span>
            <h2 class="resort-name-title" style="margin-top:6px; font-size:1.28rem;">${escapeHtml(resort.name)}</h2>
            <div class="resort-meta-line">
              山頂海拔 ${resort.elevationTop} 公尺 ／ 山麓 ${resort.elevationBase} 公尺（落差 ${resort.elevationTop - resort.elevationBase} 公尺）
            </div>
          </div>
        </div>

        <div class="tag-row" style="margin-top:8px;">
          <span class="status-pill pill-ok">🔪 刻滑友善度 ${renderStars(resort.carvingRating)}</span>
          <span class="status-pill pill-info">❄️ 粉雪潛力 ${renderStars(resort.powderRating)}</span>
        </div>

        <div class="verdict-banner" style="margin-top:10px;">
          <strong>雪場刻滑亮點：</strong>${escapeHtml(resort.carvingHighlight)}
        </div>

        <h3 class="section-title" style="font-size:0.98rem; margin-top:14px;">🏂 必滑壓雪練功道點名</h3>
        <ul class="trail-list">
          ${(resort.bestTrails || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>

        <div class="verdict-banner" style="margin-top:14px; border-left-color:var(--accent-carve);">
          <strong>🌬️ 風向與抗風備案筆記：</strong>${escapeHtml(resort.windNote)}
        </div>

        <button type="button" class="primary-btn" id="btnGuideSetToday" style="width:100%; margin-top:4px;">
          🎯 決定今天去這間！設為今日打卡雪場
        </button>
      </div>

      <div class="card">
        <h3 class="section-title">🚌 出發交通與早鳥搶麵條雪指南</h3>
        <div class="transit-kv">
          <div class="transit-item">
            <strong>出發基地與交通方式</strong>
            <span>從「${escapeHtml(resort.transitFromBase?.hubName || '住宿點')}」出發：${escapeHtml(resort.transitFromBase?.method || '')}</span>
          </div>
          <div class="transit-item">
            <strong>乘車月台／巴士站牌位置</strong>
            <span>${escapeHtml(resort.transitFromBase?.boardingSpot || '請參考當地站內指標')}</span>
          </div>
          <div class="transit-item">
            <strong>⏰ 早鳥搶第一趟壓雪（黃金兩小時）建議</strong>
            <span>${escapeHtml(resort.transitFromBase?.firstDepartureTip || '')}</span>
          </div>
        </div>

        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="secondary-btn" style="width:100%; text-decoration:none; padding:12px;">
          🗺️ 開啟地圖大眾運輸／自駕路線導航
        </a>
      </div>

      <div class="card">
        <h3 class="section-title">🌨️ 未來三日雪況與氣溫趨勢</h3>
        <p class="muted-note">結冰高度：約海拔 ${weather.freezingLevel != null ? weather.freezingLevel + ' 公尺' : '零下全山結冰'}｜未來三日累計降雪預估：${weather.next3DaysSnowCm} 公分</p>
        ${forecastHtml}
      </div>
    `;

    document.getElementById('btnGuideSetToday').addEventListener('click', () => {
      setResortAsTodayGoal(resort.id);
    });
  }

  function setResortAsTodayGoal(resortId) {
    const resort = getResortById(resortId);
    Tracker.updateTodayGoal({
      resortId: resort.id,
      resortName: resort.name
    });
    populateResortDropdowns();
    showToast(`已將「${resort.name}」設為今日目標雪場！`);
    switchTab('tab-log');
  }

  // ==================== 分頁三：白話體感刻滑技能樹 ＆ 卡關急救包 ====================
  function renderSkillsTree() {
    const state = Tracker.getState();
    const stats = Tracker.getSeasonStats();
    const pct = stats.totalSkills > 0 ? Math.round((stats.masteredCount / stats.totalSkills) * 100) : 0;

    document.getElementById('skillMasteryText').textContent =
      `已掌握 ${stats.masteredCount}・練習中 ${stats.practicingCount} ／ 共 ${stats.totalSkills} 項`;
    document.getElementById('skillMasteryBar').style.width = `${pct}%`;

    const statusMeta = {
      none: { label: '⚪ 未開始（點此切換）', cls: 'st-none' },
      practicing: { label: '🔥 練習中', cls: 'st-practicing' },
      mastered: { label: '✅ 已穩定掌握', cls: 'st-mastered' }
    };

    const focusIds = state.todayGoal.focusSkillIds || [];

    const container = document.getElementById('skillsStageContainer');
    container.innerHTML = CARVING_STAGES.map(
      (stage) => `
        <div class="card">
          <h3 class="section-title">${escapeHtml(stage.name)}</h3>
          <p class="muted-note">${escapeHtml(stage.summary)}</p>
          ${stage.skills
            .map((sk) => {
              const st = state.skillProgress[sk.id] || 'none';
              const meta = statusMeta[st] || statusMeta.none;
              const isFocus = focusIds.includes(sk.id);
              return `
                <div class="skill-item-card">
                  <div class="skill-top-row">
                    <h4 class="skill-title">${escapeHtml(sk.title)}</h4>
                    <button type="button" class="skill-status-btn ${meta.cls} btn-cycle-skill" data-id="${escapeHtml(sk.id)}">
                      ${meta.label}
                    </button>
                  </div>
                  <div class="skill-detail-block">
                    <strong>💡 白話體感口訣：</strong>${escapeHtml(sk.cue)}
                  </div>
                  <div class="skill-detail-block">
                    <strong>🔍 雪道自我驗收：</strong>${escapeHtml(sk.check)}
                  </div>
                  <div class="skill-pitfall">
                    <strong>⚠️ 常見失誤：</strong>${escapeHtml(sk.pitfall)}
                  </div>
                  <div style="margin-top:9px; display:flex; justify-content:flex-end;">
                    <button type="button" class="icon-pill-btn btn-toggle-focus-from-tree" data-id="${escapeHtml(sk.id)}"
                      style="${isFocus ? 'border-color:var(--accent-primary); color:var(--accent-primary); background:var(--accent-primary-bg);' : ''}">
                      ${isFocus ? '🎯 已列入今日專注課題' : '＋ 列入今日專注課題'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
    ).join('');
  }

  function renderTroubleshooting() {
    const container = document.getElementById('troubleshootingContainer');
    container.innerHTML = TROUBLESHOOTING_CARDS.map(
      (item, idx) => `
        <details class="trouble-card" ${idx === 0 ? 'open' : ''}>
          <summary class="trouble-summary">
            <span>❓ ${escapeHtml(item.symptom)}</span>
            <span style="color:var(--accent-primary); font-size:0.85rem; flex-shrink:0;">展開處方 ▾</span>
          </summary>
          <div class="trouble-body">
            <p style="margin:10px 0 8px;"><strong>🔎 為什麼會這樣：</strong>${escapeHtml(item.cause)}</p>
            <div class="verdict-banner" style="margin:0; border-left-color:var(--status-ok);">
              <strong>✅ 下一趟立刻這樣調：</strong>${escapeHtml(item.fixNextRun)}
            </div>
          </div>
        </details>
      `
    ).join('');
  }

  // ==================== 分頁四：每日打卡、固定器角度設定與賽季日誌 ====================
  function renderLogTab() {
    const state = Tracker.getState();
    const g = state.todayGoal;
    const skillsMap = Tracker.getAllSkillsMap();

    document.getElementById('todayDateBadge').textContent = `日期：${g.date}`;
    populateResortDropdowns();

    // 1. 今日專注課題與纜車 10 秒口訣
    const focusListEl = document.getElementById('todayFocusList');
    if (!g.focusSkillIds || g.focusSkillIds.length === 0) {
      focusListEl.innerHTML = '<div class="muted-note">尚未勾選今日專注課題，點右上角「＋ 挑選課題」選 1～2 個今天想突破的動作吧！</div>';
    } else {
      focusListEl.innerHTML = g.focusSkillIds
        .map((id) => {
          const sk = skillsMap[id];
          if (!sk) return '';
          return `
            <div class="focus-cue-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <strong style="color:var(--accent-carve);">🎯 ${escapeHtml(sk.title)}</strong>
                <button type="button" class="icon-pill-btn btn-remove-focus" data-id="${escapeHtml(sk.id)}" style="padding:3px 9px; font-size:0.74rem;">移除</button>
              </div>
              <div style="margin-top:4px; color:var(--text-secondary);">${escapeHtml(sk.cue)}</div>
            </div>
          `;
        })
        .join('');
    }

    // 內嵌課題挑選器內容
    const pickerEl = document.getElementById('inlineSkillPicker');
    pickerEl.innerHTML = CARVING_STAGES.map(
      (st) => `
        <div style="margin-bottom:8px;">
          <div style="font-size:0.78rem; font-weight:800; color:var(--accent-primary); margin-bottom:5px;">${escapeHtml(st.name)}</div>
          <div class="chip-group">
            ${st.skills
              .map((sk) => {
                const selected = (g.focusSkillIds || []).includes(sk.id);
                return `<button type="button" class="choice-chip ${selected ? 'selected' : ''} btn-pick-focus" data-id="${escapeHtml(sk.id)}">${escapeHtml(sk.title)}</button>`;
              })
              .join('')}
          </div>
        </div>
      `
    ).join('');

    // 2. 纜車趟數進度
    updateRunsUI();

    // 3. 雪質與疲勞度選項
    document.getElementById('snowFeelChips').innerHTML = SNOW_FEEL_OPTIONS.map(
      (opt) =>
        `<button type="button" class="choice-chip ${g.snowFeel === opt ? 'selected' : ''} btn-snow-chip" data-val="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`
    ).join('');

    document.getElementById('fatigueChips').innerHTML = FATIGUE_OPTIONS.map(
      (opt) =>
        `<button type="button" class="choice-chip ${g.fatigue === opt.id ? 'selected' : ''} btn-fatigue-chip" data-val="${opt.id}">${escapeHtml(opt.label)}</button>`
    ).join('');

    const stats = Tracker.getSeasonStats();
    document.getElementById('fatigueWarningBox').style.display = stats.recentFatigueHigh ? 'block' : 'none';

    // 筆記與目前綁定角度提示
    document.getElementById('textareaTodayNote').value = g.note || '';
    const activeSetup = Tracker.getActiveSetup();
    document.getElementById('boundSetupHint').textContent = activeSetup
      ? `🔧 目前使用角度設定：${activeSetup.name}（前腳 ${activeSetup.frontAngle} ／ 後腳 ${activeSetup.rearAngle}・站距 ${activeSetup.stanceWidth}）`
      : '';

    // 4. 固定器角度清單
    renderSetupList();

    // 5. 賽季 15~20 天儀表板與歷史日誌
    renderSeasonDashboardAndLogs(stats);
  }

  function updateRunsUI() {
    const g = Tracker.getState().todayGoal;
    const done = g.completedRuns || 0;
    const target = Math.max(1, g.targetRuns || 10);
    const pct = Math.min(100, Math.round((done / target) * 100));

    document.getElementById('runsCountDisplay').textContent = `${done} / ${target} 趟`;
    document.getElementById('runsProgressBar').style.width = `${pct}%`;

    const hintEl = document.getElementById('runsProgressHint');
    if (done === 0) {
      hintEl.textContent = '上纜車準備開滑！每專注滑完一趟就按下方大按鈕打卡';
    } else if (done < target) {
      hintEl.textContent = `太棒了！已完成 ${pct}%，還差 ${target - done} 趟達成今日目標！`;
    } else {
      hintEl.textContent = '🎉 今日刻滑專注目標圓滿達成！記得保留體力安全下山、儲存今日體感筆記！';
    }
  }

  function renderSetupList() {
    const state = Tracker.getState();
    const container = document.getElementById('setupListContainer');
    container.innerHTML = state.setups
      .map((s) => {
        const isActive = s.id === state.activeSetupId;
        return `
          <div class="setup-item ${isActive ? 'active-setup' : ''}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <strong style="font-size:0.96rem;">${escapeHtml(s.name)}</strong>
                ${isActive ? '<span class="status-pill pill-ok" style="margin-left:6px;">目前使用中</span>' : ''}
                <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">
                  前腳 <strong>${escapeHtml(s.frontAngle)}</strong> ／ 後腳 <strong>${escapeHtml(s.rearAngle)}</strong> ｜ 站距 ${escapeHtml(s.stanceWidth)} ｜ 背板前傾 ${escapeHtml(s.forwardLean)}
                </div>
                ${s.note ? `<div class="muted-note">備註：${escapeHtml(s.note)}</div>` : ''}
              </div>
              <div style="display:flex; flex-direction:column; gap:5px; flex-shrink:0;">
                ${
                  !isActive
                    ? `<button type="button" class="icon-pill-btn btn-use-setup" data-id="${escapeHtml(s.id)}">套用</button>`
                    : ''
                }
                ${
                  state.setups.length > 1
                    ? `<button type="button" class="icon-pill-btn btn-del-setup" data-id="${escapeHtml(s.id)}" style="color:var(--text-muted); font-size:0.75rem;">刪除</button>`
                    : ''
                }
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderSeasonDashboardAndLogs(stats) {
    const state = Tracker.getState();
    document.getElementById('inputSeasonTarget').value = stats.seasonTargetDays;
    const dayPct = Math.min(100, Math.round((stats.daysSkied / Math.max(1, stats.seasonTargetDays)) * 100));
    document.getElementById('seasonDaysBar').style.width = `${dayPct}%`;

    document.getElementById('seasonStatsGrid').innerHTML = `
      <div class="stat-tile">
        <div class="stat-big">第 ${stats.daysSkied} <span style="font-size:0.85rem; color:var(--text-muted);">/ ${stats.seasonTargetDays} 天</span></div>
        <div class="metric-label">本季累計滑行天數</div>
      </div>
      <div class="stat-tile">
        <div class="stat-big">${stats.totalRuns} <span style="font-size:0.85rem; color:var(--text-muted);">趟</span></div>
        <div class="metric-label">累計刻滑專注趟數</div>
      </div>
      <div class="stat-tile">
        <div class="stat-big">${stats.uniqueResorts} <span style="font-size:0.85rem; color:var(--text-muted);">座</span></div>
        <div class="metric-label">本季解鎖雪場數</div>
      </div>
      <div class="stat-tile">
        <div class="stat-big">${stats.masteredCount} <span style="font-size:0.85rem; color:var(--text-muted);">/ ${stats.totalSkills} 項</span></div>
        <div class="metric-label">已穩定掌握刻滑課題</div>
      </div>
    `;

    const logsContainer = document.getElementById('savedLogsContainer');
    const fatigueLabelMap = { fresh: '精神飽滿', moderate: '大腿微酸', heavy: '鐵腿警戒' };

    if (!state.logs || state.logs.length === 0) {
      logsContainer.innerHTML = '<div class="muted-note">尚無已儲存的日誌。滑完後點擊上方「💾 儲存今日滑行日誌」即可累積你的 15～20 天雪季足跡！</div>';
      return;
    }

    logsContainer.innerHTML = state.logs
      .map(
        (log) => `
        <div class="log-entry-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <strong style="color:var(--accent-primary);">${escapeHtml(log.date)}</strong>
              <strong style="margin-left:6px; font-size:1rem;">${escapeHtml(log.resortName)}</strong>
            </div>
            <button type="button" class="icon-pill-btn btn-del-log" data-id="${escapeHtml(log.id)}" style="padding:3px 9px; font-size:0.74rem; color:var(--text-muted);">刪除</button>
          </div>
          <div class="tag-row" style="margin-top:6px; margin-bottom:6px;">
            <span class="status-pill pill-ok">完成 ${log.completedRuns} / ${log.targetRuns} 趟</span>
            <span class="status-pill pill-info">${escapeHtml(log.snowFeel)}</span>
            <span class="status-pill ${log.fatigue === 'heavy' ? 'pill-warn' : 'pill-info'}">${escapeHtml(fatigueLabelMap[log.fatigue] || '正常')}</span>
          </div>
          ${
            log.focusTitles && log.focusTitles.length
              ? `<div style="font-size:0.83rem; color:var(--text-secondary);"><strong>專注課題：</strong>${escapeHtml(log.focusTitles.join('、'))}</div>`
              : ''
          }
          <div style="font-size:0.81rem; color:var(--text-muted); margin-top:3px;">🔧 ${escapeHtml(log.setupSnapshot)}</div>
          ${
            log.note
              ? `<div style="margin-top:7px; padding-top:7px; border-top:1px dashed var(--border-color); font-size:0.88rem;">📝 ${escapeHtml(log.note)}</div>`
              : ''
          }
        </div>
      `
      )
      .join('');
  }

  // ==================== 事件委派與初始化 ====================
  function bindEvents() {
    // 底部四大分頁切換
    document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    // 深淺色抗炫光主題切換
    document.getElementById('btnToggleTheme').addEventListener('click', () => {
      const cur = Tracker.getState().theme;
      const next = cur === 'dark' ? 'light' : 'dark';
      Tracker.updatePreferences({ theme: next });
      applyTheme(next);
      showToast(next === 'light' ? '已切換為雪地強光高對比明亮版' : '已切換為深色抗炫光省電版');
    });

    // 基地切換與重新整理天氣
    document.getElementById('selectBaseHub').addEventListener('change', (e) => {
      Tracker.updatePreferences({ activeBaseHub: e.target.value });
      updateHeaderSubtitle();
      loadAndRenderRadar(false);
    });

    document.getElementById('btnRefreshWeather').addEventListener('click', () => {
      showToast('正在重新抓取最新氣象與風速...');
      loadAndRenderRadar(true);
    });

    // 刻滑優先 vs 追粉優先
    document.getElementById('btnModeCarving').addEventListener('click', () => {
      Tracker.updatePreferences({ decisionMode: 'carving' });
      loadAndRenderRadar(false);
    });
    document.getElementById('btnModePowder').addEventListener('click', () => {
      Tracker.updatePreferences({ decisionMode: 'powder' });
      loadAndRenderRadar(false);
    });

    // GPS 定位與全球搜尋開關
    document.getElementById('btnLocateGps').addEventListener('click', handleGpsLocate);
    document.getElementById('btnToggleGlobalSearch').addEventListener('click', () => {
      const drawer = document.getElementById('globalSearchDrawer');
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open')) {
        document.getElementById('inputGlobalSearch').focus();
      }
    });
    document.getElementById('btnExecGlobalSearch').addEventListener('click', handleGlobalSearch);
    document.getElementById('inputGlobalSearch').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleGlobalSearch();
    });

    // 雪場 PK 清單按鈕事件委派
    document.getElementById('radarResortList').addEventListener('click', (e) => {
      const guideBtn = e.target.closest('.btn-open-guide');
      if (guideBtn) {
        currentGuideResortId = guideBtn.getAttribute('data-id');
        switchTab('tab-guide');
        return;
      }
      const setBtn = e.target.closest('.btn-set-today-resort');
      if (setBtn) {
        setResortAsTodayGoal(setBtn.getAttribute('data-id'));
        return;
      }
      const remBtn = e.target.closest('.btn-remove-custom');
      if (remBtn) {
        Tracker.removeCustomResort(remBtn.getAttribute('data-id'));
        populateResortDropdowns();
        loadAndRenderRadar(false);
        showToast('已從收藏移除該雪場');
      }
    });

    // 分頁二：切換雪場下拉選單
    document.getElementById('selectGuideResort').addEventListener('change', (e) => {
      currentGuideResortId = e.target.value;
      renderGuideDetail();
    });

    // 分頁三：刻滑子分頁切換與技能狀態點擊
    document.getElementById('btnSubtabTree').addEventListener('click', () => {
      document.getElementById('btnSubtabTree').classList.add('active');
      document.getElementById('btnSubtabTrouble').classList.remove('active');
      document.getElementById('subpanelTree').style.display = 'block';
      document.getElementById('subpanelTrouble').style.display = 'none';
    });
    document.getElementById('btnSubtabTrouble').addEventListener('click', () => {
      document.getElementById('btnSubtabTrouble').classList.add('active');
      document.getElementById('btnSubtabTree').classList.remove('active');
      document.getElementById('subpanelTrouble').style.display = 'block';
      document.getElementById('subpanelTree').style.display = 'none';
    });

    document.getElementById('skillsStageContainer').addEventListener('click', (e) => {
      const cycleBtn = e.target.closest('.btn-cycle-skill');
      if (cycleBtn) {
        const next = Tracker.cycleSkillStatus(cycleBtn.getAttribute('data-id'));
        const msgMap = { none: '已重設為未開始', practicing: '已標記為「練習中」🔥', mastered: '恭喜！已標記為「穩定掌握」✅' };
        showToast(msgMap[next]);
        renderSkillsTree();
        return;
      }
      const focusBtn = e.target.closest('.btn-toggle-focus-from-tree');
      if (focusBtn) {
        const list = Tracker.toggleFocusSkill(focusBtn.getAttribute('data-id'));
        const added = list.includes(focusBtn.getAttribute('data-id'));
        showToast(added ? '已加入今日專注課題！' : '已從今日專注課題移除');
        renderSkillsTree();
      }
    });

    // 分頁四：今日雪場、專注課題、趟數打卡、固定器角度與日誌儲存
    document.getElementById('selectTodayResort').addEventListener('change', (e) => {
      const r = getResortById(e.target.value);
      Tracker.updateTodayGoal({ resortId: r.id, resortName: r.name });
      showToast(`今日滑行雪場已切換為：${r.name}`);
    });

    document.getElementById('btnToggleSkillPicker').addEventListener('click', () => {
      document.getElementById('inlineSkillPicker').classList.toggle('open');
    });

    document.getElementById('inlineSkillPicker').addEventListener('click', (e) => {
      const chip = e.target.closest('.btn-pick-focus');
      if (chip) {
        Tracker.toggleFocusSkill(chip.getAttribute('data-id'));
        renderLogTab();
      }
    });

    document.getElementById('todayFocusList').addEventListener('click', (e) => {
      const rem = e.target.closest('.btn-remove-focus');
      if (rem) {
        Tracker.toggleFocusSkill(rem.getAttribute('data-id'));
        renderLogTab();
      }
    });

    document.getElementById('btnPlusOneRun').addEventListener('click', () => {
      const count = Tracker.adjustRuns(1);
      if (navigator.vibrate) navigator.vibrate(35);
      updateRunsUI();
      showToast(`打卡成功！今日累積第 ${count} 趟 🏂`);
    });

    document.getElementById('btnMinusOneRun').addEventListener('click', () => {
      Tracker.adjustRuns(-1);
      updateRunsUI();
    });

    document.getElementById('btnTargetMinus').addEventListener('click', () => {
      const cur = Tracker.getState().todayGoal.targetRuns || 10;
      Tracker.updateTodayGoal({ targetRuns: Math.max(1, cur - 1) });
      updateRunsUI();
    });

    document.getElementById('btnTargetPlus').addEventListener('click', () => {
      const cur = Tracker.getState().todayGoal.targetRuns || 10;
      Tracker.updateTodayGoal({ targetRuns: Math.min(50, cur + 1) });
      updateRunsUI();
    });

    document.getElementById('snowFeelChips').addEventListener('click', (e) => {
      const chip = e.target.closest('.btn-snow-chip');
      if (chip) {
        Tracker.updateTodayGoal({ snowFeel: chip.getAttribute('data-val') });
        renderLogTab();
      }
    });

    document.getElementById('fatigueChips').addEventListener('click', (e) => {
      const chip = e.target.closest('.btn-fatigue-chip');
      if (chip) {
        Tracker.updateTodayGoal({ fatigue: chip.getAttribute('data-val') });
        renderLogTab();
      }
    });

    document.getElementById('textareaTodayNote').addEventListener('input', (e) => {
      Tracker.updateTodayGoal({ note: e.target.value });
    });

    document.getElementById('btnSaveTodayLog').addEventListener('click', () => {
      const saved = Tracker.saveTodayToLogs();
      renderLogTab();
      showToast(`已儲存 ${saved.date}（${saved.resortName}）滑行日誌！`);
    });

    // 固定器角度設定新增與切換
    document.getElementById('btnToggleSetupForm').addEventListener('click', () => {
      document.getElementById('newSetupDrawer').classList.toggle('open');
    });

    document.getElementById('btnCreateSetup').addEventListener('click', () => {
      const name = document.getElementById('inputSetupName').value.trim();
      const frontAngle = document.getElementById('inputFrontAngle').value.trim() || '+21°';
      const rearAngle = document.getElementById('inputRearAngle').value.trim() || '+6°';
      const stanceWidth = document.getElementById('inputStanceWidth').value.trim() || '52 公分';
      const forwardLean = document.getElementById('inputForwardLean').value.trim() || '前 2 格／後 2 格';
      const note = document.getElementById('inputSetupNote').value.trim();

      if (!name) {
        showToast('請輸入這組角度設定的名稱');
        return;
      }

      Tracker.addOrUpdateSetup({ name, frontAngle, rearAngle, stanceWidth, forwardLean, note });
      document.getElementById('inputSetupName').value = '';
      document.getElementById('inputSetupNote').value = '';
      document.getElementById('newSetupDrawer').classList.remove('open');
      renderLogTab();
      showToast(`已新增並套用「${name}」角度設定！`);
    });

    document.getElementById('setupListContainer').addEventListener('click', (e) => {
      const useBtn = e.target.closest('.btn-use-setup');
      if (useBtn) {
        Tracker.setActiveSetup(useBtn.getAttribute('data-id'));
        renderLogTab();
        showToast('已切換目前使用的固定器角度設定');
        return;
      }
      const delBtn = e.target.closest('.btn-del-setup');
      if (delBtn) {
        Tracker.deleteSetup(delBtn.getAttribute('data-id'));
        renderLogTab();
        showToast('已刪除該組角度設定');
      }
    });

    // 賽季目標天數、刪除日誌與備份匯出入
    document.getElementById('inputSeasonTarget').addEventListener('change', (e) => {
      const val = Math.max(1, Math.min(100, Number(e.target.value) || 18));
      Tracker.updatePreferences({ seasonTargetDays: val });
      renderLogTab();
      showToast(`本季預計滑行目標已更新為 ${val} 天`);
    });

    document.getElementById('savedLogsContainer').addEventListener('click', (e) => {
      const delBtn = e.target.closest('.btn-del-log');
      if (delBtn) {
        Tracker.deleteLog(delBtn.getAttribute('data-id'));
        renderLogTab();
        showToast('已刪除該筆日誌紀錄');
      }
    });

    document.getElementById('btnExportBackup').addEventListener('click', () => {
      Tracker.exportBackupJson();
      showToast('已匯出你的滑雪進度備份檔！');
    });

    document.getElementById('btnTriggerImport').addEventListener('click', () => {
      document.getElementById('inputImportFile').click();
    });

    document.getElementById('inputImportFile').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const restored = Tracker.importBackupJson(String(reader.result));
          applyTheme(restored.theme || 'dark');
          populateBaseHubSelect();
          populateResortDropdowns();
          renderLogTab();
          loadAndRenderRadar(false);
          showToast('✅ 備份檔案還原成功！');
        } catch (err) {
          showToast('⚠️ 備份檔格式無法辨識，請確認檔案是否正確');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    const state = Tracker.getState();
    applyTheme(state.theme || 'dark');
    populateBaseHubSelect();
    populateResortDropdowns();
    renderTroubleshooting();
    bindEvents();
    registerServiceWorker();
    loadAndRenderRadar(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
