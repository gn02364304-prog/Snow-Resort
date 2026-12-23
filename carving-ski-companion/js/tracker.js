/**
 * 每日目標打卡、固定器角度紀錄 ＆ 15～20 天長賽季追蹤管理員
 * 資料自動持久化於 localStorage，並支援 JSON 備份匯出與匯入
 */
window.SkiApp = window.SkiApp || {};

(function () {
  const STORAGE_KEY = 'carving_ski_companion_state_v1';

  function getTodayDateStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function createDefaultState() {
    return {
      seasonTargetDays: 18,
      activeBaseHub: 'nagano',
      decisionMode: 'carving', // 'carving' 刻滑優先 | 'powder' 追粉優先
      theme: 'dark', // 'dark' 深色雪山抗反光 | 'light' 雪地強光高對比
      customResorts: [],
      skillProgress: {
        s1_stance: 'practicing',
        s1_toe_j: 'practicing'
      },
      setups: [
        {
          id: 'setup_default_1',
          name: '微順向全山刻滑組',
          frontAngle: '+21°',
          rearAngle: '+6°',
          stanceWidth: '52 公分',
          forwardLean: '前 2 格／後 2 格',
          note: '兼顧早場壓雪走刃與下午不平整地形靈活度'
        },
        {
          id: 'setup_default_2',
          name: '日式純順向高立刃組',
          frontAngle: '+27°',
          rearAngle: '+12°',
          stanceWidth: '50 公分',
          forwardLean: '前 2 格／後 3 格',
          note: '骨盆極好轉向板頭，適合寬廣壓雪道大角度立刃與摸雪'
        }
      ],
      activeSetupId: 'setup_default_1',
      todayGoal: {
        date: getTodayDateStr(),
        resortId: 'sugadaira',
        resortName: '菅平高原滑雪場',
        focusSkillIds: ['s1_stance', 's2_early_edge'],
        targetRuns: 10,
        completedRuns: 0,
        fatigue: 'fresh', // 'fresh' | 'moderate' | 'heavy'
        snowFeel: '緊實壓雪',
        note: ''
      },
      logs: []
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const merged = {
        ...def,
        ...parsed,
        todayGoal: {
          ...def.todayGoal,
          ...(parsed.todayGoal || {})
        }
      };
      // 若跨日開啟，自動保留昨日未存之設定但將今日日期更新、趟數歸零
      const today = getTodayDateStr();
      if (merged.todayGoal.date !== today) {
        merged.todayGoal.date = today;
        merged.todayGoal.completedRuns = 0;
        merged.todayGoal.note = '';
      }
      return merged;
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('儲存進度失敗', e);
    }
  }

  function getState() {
    return state;
  }

  function updatePreferences(patch) {
    state = { ...state, ...patch };
    saveState();
    return state;
  }

  // ==================== 全球自訂收藏雪場 ====================
  function addCustomResort(loc) {
    const exists = state.customResorts.some((r) => r.id === loc.id);
    if (exists) return false;
    const newResort = {
      id: loc.id,
      hub: 'favorites',
      isCustom: true,
      name: `${loc.name}（${loc.country}）`,
      regionLabel: `${loc.country}${loc.admin1 ? '・' + loc.admin1 : ''}`,
      direction: '全球自訂收藏',
      lat: loc.lat,
      lon: loc.lon,
      elevationTop: (loc.elevation || 800) + 500,
      elevationBase: loc.elevation || 800,
      carvingRating: 4.5,
      powderRating: 4.5,
      windResistance: 4.0,
      carvingHighlight: '你自訂收藏的全球雪場，已自動串接當地海拔即時降雪、風速與刻滑適滑度評估。',
      bestTrails: ['建議早晨優先挑選中級寬幅壓雪主道熱身找雪感'],
      windNote: '出發前請留意上方即時陣風數據與當地纜車營運公告。',
      transitFromBase: {
        hubName: '目前位置／當地住宿',
        method: '點擊下方地圖導航按鈕查看當地大眾運輸或自駕路線',
        boardingSpot: '依當地交通路線規劃',
        firstDepartureTip: '建議於雪場開門前 15 分鐘抵達纜車站搶第一趟壓雪',
        durationMin: null
      }
    };
    state.customResorts.unshift(newResort);
    saveState();
    return newResort;
  }

  function removeCustomResort(resortId) {
    state.customResorts = state.customResorts.filter((r) => r.id !== resortId);
    saveState();
  }

  // ==================== 技能樹狀態切換 ====================
  function cycleSkillStatus(skillId) {
    const order = ['none', 'practicing', 'mastered'];
    const current = state.skillProgress[skillId] || 'none';
    const next = order[(order.indexOf(current) + 1) % order.length];
    state.skillProgress[skillId] = next;
    saveState();
    return next;
  }

  function setSkillStatus(skillId, status) {
    state.skillProgress[skillId] = status;
    saveState();
  }

  // ==================== 今日目標與纜車趟數打卡 ====================
  function updateTodayGoal(patch) {
    state.todayGoal = {
      ...state.todayGoal,
      ...patch
    };
    saveState();
    return state.todayGoal;
  }

  function toggleFocusSkill(skillId) {
    const list = [...(state.todayGoal.focusSkillIds || [])];
    const idx = list.indexOf(skillId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      if (list.length >= 3) {
        list.shift(); // 最多保留 3 項專注課題，避免雪場分心
      }
      list.push(skillId);
    }
    state.todayGoal.focusSkillIds = list;
    saveState();
    return list;
  }

  function adjustRuns(delta) {
    const next = Math.max(0, (state.todayGoal.completedRuns || 0) + delta);
    state.todayGoal.completedRuns = next;
    saveState();
    return next;
  }

  // ==================== 固定器角度設定管理 ====================
  function addOrUpdateSetup(setupData) {
    if (setupData.id) {
      const idx = state.setups.findIndex((s) => s.id === setupData.id);
      if (idx >= 0) {
        state.setups[idx] = { ...state.setups[idx], ...setupData };
      }
    } else {
      const newSetup = {
        ...setupData,
        id: 'setup_' + Date.now()
      };
      state.setups.push(newSetup);
      state.activeSetupId = newSetup.id;
    }
    saveState();
  }

  function deleteSetup(setupId) {
    if (state.setups.length <= 1) return false;
    state.setups = state.setups.filter((s) => s.id !== setupId);
    if (state.activeSetupId === setupId) {
      state.activeSetupId = state.setups[0].id;
    }
    saveState();
    return true;
  }

  function setActiveSetup(setupId) {
    state.activeSetupId = setupId;
    saveState();
  }

  function getActiveSetup() {
    return state.setups.find((s) => s.id === state.activeSetupId) || state.setups[0];
  }

  // ==================== 儲存當日滑行日誌 ====================
  function saveTodayToLogs() {
    const g = state.todayGoal;
    const activeSetup = getActiveSetup();
    const allSkills = getAllSkillsMap();
    const focusTitles = (g.focusSkillIds || []).map((id) => (allSkills[id] ? allSkills[id].title : id));

    const entry = {
      id: 'log_' + g.date,
      date: g.date,
      resortId: g.resortId,
      resortName: g.resortName || '自選雪場',
      focusSkillIds: [...(g.focusSkillIds || [])],
      focusTitles,
      completedRuns: g.completedRuns || 0,
      targetRuns: g.targetRuns || 10,
      fatigue: g.fatigue || 'fresh',
      snowFeel: g.snowFeel || '緊實壓雪',
      note: (g.note || '').trim(),
      setupSnapshot: activeSetup
        ? `${activeSetup.name}（前 ${activeSetup.frontAngle}／後 ${activeSetup.rearAngle}・站距 ${activeSetup.stanceWidth}）`
        : '預設角度',
      savedAt: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    };

    const existingIdx = state.logs.findIndex((l) => l.date === g.date);
    if (existingIdx >= 0) {
      state.logs[existingIdx] = entry;
    } else {
      state.logs.unshift(entry);
      state.logs.sort((a, b) => (a.date < b.date ? 1 : -1));
    }
    saveState();
    return entry;
  }

  function deleteLog(logId) {
    state.logs = state.logs.filter((l) => l.id !== logId);
    saveState();
  }

  function getAllSkillsMap() {
    const map = {};
    (window.SkiApp.CARVING_STAGES || []).forEach((st) => {
      st.skills.forEach((sk) => {
        map[sk.id] = sk;
      });
    });
    return map;
  }

  // ==================== 賽季 15~20 天統計與疲勞預警 ====================
  function getSeasonStats() {
    const logs = state.logs || [];
    const daysSkied = logs.length;
    const totalRuns = logs.reduce((sum, l) => sum + (Number(l.completedRuns) || 0), 0);
    const uniqueResorts = new Set(logs.map((l) => l.resortName)).size;

    const allSkills = Object.keys(getAllSkillsMap());
    let masteredCount = 0;
    let practicingCount = 0;
    allSkills.forEach((id) => {
      const st = state.skillProgress[id];
      if (st === 'mastered') masteredCount++;
      else if (st === 'practicing') practicingCount++;
    });

    // 檢查最近兩筆日誌加上今日是否連續鐵腿高疲勞
    const recentFatigueHigh =
      state.todayGoal.fatigue === 'heavy' ||
      (logs.length >= 2 && logs[0].fatigue === 'heavy' && logs[1].fatigue === 'heavy');

    return {
      daysSkied,
      seasonTargetDays: state.seasonTargetDays || 18,
      totalRuns,
      uniqueResorts,
      totalSkills: allSkills.length,
      masteredCount,
      practicingCount,
      recentFatigueHigh
    };
  }

  // ==================== 備份匯出與匯入 ====================
  function exportBackupJson() {
    const payload = {
      appName: '日式刻滑隨身助手備份檔',
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `滑雪刻滑進度備份_${getTodayDateStr()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const importedState = parsed.state || parsed;
    if (!importedState || typeof importedState !== 'object') {
      throw new Error('備份檔案格式不正確');
    }
    const def = createDefaultState();
    state = {
      ...def,
      ...importedState,
      todayGoal: {
        ...def.todayGoal,
        ...(importedState.todayGoal || {})
      }
    };
    saveState();
    return state;
  }

  window.SkiApp.Tracker = {
    getState,
    updatePreferences,
    addCustomResort,
    removeCustomResort,
    cycleSkillStatus,
    setSkillStatus,
    updateTodayGoal,
    toggleFocusSkill,
    adjustRuns,
    addOrUpdateSetup,
    deleteSetup,
    setActiveSetup,
    getActiveSetup,
    saveTodayToLogs,
    deleteLog,
    getAllSkillsMap,
    getSeasonStats,
    exportBackupJson,
    importBackupJson,
    getTodayDateStr
  };
})();
