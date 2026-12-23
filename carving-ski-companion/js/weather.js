/**
 * 多雪場即時氣象引擎 ＆「刻滑優先／追粉優先」雙模式智慧評分系統
 * 串接免費免金鑰 Open-Meteo 氣象與全球地理搜尋服務（支援離線快取回退）
 */
window.SkiApp = window.SkiApp || {};

(function () {
  const CACHE_KEY = 'ski_companion_weather_cache_v1';
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 分鐘快取

  const WMO_MAP = {
    0: { text: '晴朗無雲', icon: '☀️', light: 'high' },
    1: { text: '大致晴朗', icon: '🌤️', light: 'high' },
    2: { text: '晴時多雲', icon: '⛅', light: 'high' },
    3: { text: '陰天（留意平光）', icon: '☁️', light: 'medium' },
    45: { text: '濃霧視線差', icon: '🌫️', light: 'flat_light' },
    48: { text: '霧淞濃霧', icon: '🌫️', light: 'flat_light' },
    51: { text: '毛毛細雨', icon: '🌦️', light: 'flat_light' },
    53: { text: '濕冷細雨', icon: '🌧️', light: 'flat_light' },
    55: { text: '持續細雨', icon: '🌧️', light: 'flat_light' },
    56: { text: '凍雨結冰', icon: '🌧️', light: 'flat_light' },
    57: { text: '強凍雨', icon: '🌧️', light: 'flat_light' },
    61: { text: '小雨（雪質偏濕）', icon: '🌧️', light: 'flat_light' },
    63: { text: '中雨（雪質濕黏）', icon: '🌧️', light: 'flat_light' },
    65: { text: '大雨警報', icon: '🌧️', light: 'flat_light' },
    66: { text: '冰雨', icon: '🌧️', light: 'flat_light' },
    67: { text: '強冰雨', icon: '🌧️', light: 'flat_light' },
    71: { text: '小雪飄落', icon: '🌨️', light: 'medium' },
    73: { text: '穩定中雪', icon: '❄️', light: 'flat_light' },
    75: { text: '大雪紛飛', icon: '❄️', light: 'flat_light' },
    77: { text: '細雪粒', icon: '🌨️', light: 'medium' },
    80: { text: '陣雨', icon: '🌦️', light: 'flat_light' },
    81: { text: '較強陣雨', icon: '🌧️', light: 'flat_light' },
    82: { text: '強陣雨', icon: '🌧️', light: 'flat_light' },
    85: { text: '陣雪', icon: '🌨️', light: 'medium' },
    86: { text: '強陣雪（粉雪補充）', icon: '❄️', light: 'flat_light' },
    95: { text: '雷雪暴', icon: '⛈️', light: 'flat_light' },
    96: { text: '雷雨雪伴冰雹', icon: '⛈️', light: 'flat_light' },
    99: { text: '強烈暴風雪', icon: '⛈️', light: 'flat_light' }
  };

  function getWeatherMeta(code) {
    return WMO_MAP[code] || { text: '多雲時陰', icon: '⛅', light: 'medium' };
  }

  function degToChineseWind(deg) {
    if (deg === undefined || deg === null || isNaN(deg)) return '微風';
    const dirs = ['北風', '東北風', '東風', '東南風', '南風', '西南風', '西風', '西北風'];
    const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
    return dirs[idx];
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveCache(cacheObj) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObj));
    } catch (e) {
      // 忽略容量限制錯誤
    }
  }

  /**
   * 評估今日「刻滑適滑度」與「追粉推薦度」
   */
  function evaluateSkiConditions(resort, parsed) {
    const temp = parsed.temp;
    const wind = parsed.windSpeed;
    const gust = parsed.windGust;
    const todaySnow = parsed.todaySnowCm;
    const meta = parsed.weatherMeta;
    const windRes = resort.windResistance || 3.8;
    const baseCarve = (resort.carvingRating || 4.2) * 10; // 42 ~ 50
    const basePowder = (resort.powderRating || 4.0) * 8;  // 32 ~ 40

    // 1. 纜車風速風險評估（結合雪場本身抗風能力）
    const effectiveGust = gust - (windRes - 3.5) * 6;
    let liftRisk = { level: 'low', label: '微風穩定・纜車正常' };
    if (effectiveGust >= 46 || wind >= 32) {
      liftRisk = { level: 'high', label: '強風警戒・山頂纜車易停駛' };
    } else if (effectiveGust >= 32 || wind >= 22) {
      liftRisk = { level: 'medium', label: '陣風偏強・留意高處減速' };
    }

    // 2. 雪質預判
    let snowQualityLabel = '緊實好咬刃壓雪';
    if (todaySnow >= 18 && temp <= -2) {
      snowQualityLabel = '深厚乾粉雪覆蓋';
    } else if (todaySnow >= 8 && temp <= 0) {
      snowQualityLabel = '表層新雪＋底層壓雪';
    } else if (temp > 2.5) {
      snowQualityLabel = '偏軟微濕思樂冰';
    } else if (temp >= -11 && temp <= -1.5) {
      snowQualityLabel = '極品乾冷緊實麵條雪';
    } else if (temp < -14) {
      snowQualityLabel = '極寒硬脆雪面';
    }

    // 3. 刻滑優先評分 (滿分 100)
    let carveScore = baseCarve; // 基礎雪道基因 (最高50)
    // 氣溫影響（-12 ~ -1.5 最理想咬刃）
    if (temp >= -12 && temp <= -1.5) carveScore += 22;
    else if (temp > -1.5 && temp <= 1.5) carveScore += 14;
    else if (temp < -12) carveScore += 15;
    else carveScore += 3; // 高溫濕黏不利走刃

    // 光照能見度（刻滑極看重雪面反差，避免平光看不清高低起伏）
    if (meta.light === 'high') carveScore += 18;
    else if (meta.light === 'medium') carveScore += 10;
    else carveScore -= 8; // 濃霧或大雪平光

    // 降雪量對刻滑的影響（無新雪或微雪 0~6cm 壓雪最硬實持久；大暴雪 20cm+ 壓雪道很快變鬆雪堆）
    if (todaySnow <= 5) carveScore += 10;
    else if (todaySnow <= 14) carveScore += 4;
    else carveScore -= 10;

    // 風速懲罰
    if (liftRisk.level === 'high') carveScore -= 24;
    else if (liftRisk.level === 'medium') carveScore -= 8;

    carveScore = Math.max(20, Math.min(99, Math.round(carveScore)));
    const carvingStars = carveScore >= 86 ? 5 : carveScore >= 74 ? 4 : carveScore >= 60 ? 3 : carveScore >= 45 ? 2 : 1;

    // 刻滑白話建議
    let carvingVerdict = '';
    if (liftRisk.level === 'high') {
      carvingVerdict = '今日陣風強勁，山頂纜車停駛風險高，建議優先選擇林間或下部抗風雪場。';
    } else if (carveScore >= 85) {
      carvingVerdict = '黃金刻滑日！能見度佳且雪質緊實咬刃，極適合早鳥搶第一趟麵條雪練高立刃與摸雪！';
    } else if (todaySnow >= 15) {
      carvingVerdict = '今日新雪豐沛雪面偏軟，高速立刃易陷雪，建議放柔膝蓋練居中重心或直接切換追粉！';
    } else if (meta.light === 'flat_light') {
      carvingVerdict = '視線偏平光較難看清雪面起伏，建議選林間雪道增加視覺對比，並放慢換刃節奏。';
    } else if (temp > 2) {
      carvingVerdict = '氣溫偏暖午後雪質易變軟黏，強烈建議把握早上八點半至十一點前的緊實壓雪時段！';
    } else {
      carvingVerdict = '雪況穩定適中，適合在寬緩中斜坡專心打磨順向站姿與提早換刃節奏。';
    }

    // 4. 追粉優先評分 (滿分 100)
    let powderScore = basePowder; // 基礎地形粉雪基因 (最高40)
    if (todaySnow >= 25) powderScore += 45;
    else if (todaySnow >= 15) powderScore += 35;
    else if (todaySnow >= 7) powderScore += 22;
    else if (todaySnow >= 2) powderScore += 10;
    else powderScore += 2;

    if (temp <= -4) powderScore += 15; // 乾粉加分
    else if (temp <= 0) powderScore += 8;
    else powderScore -= 12; // 濕重雪扣分

    if (liftRisk.level === 'high') powderScore -= 22;
    else if (liftRisk.level === 'medium') powderScore -= 6;

    powderScore = Math.max(15, Math.min(99, Math.round(powderScore)));
    const powderStars = powderScore >= 85 ? 5 : powderScore >= 70 ? 4 : powderScore >= 55 ? 3 : powderScore >= 40 ? 2 : 1;

    let powderVerdict = '';
    if (todaySnow >= 15 && liftRisk.level !== 'high') {
      powderVerdict = `粉雪警報！預估降雪達 ${todaySnow} 公分且氣溫夠低，早班車直衝未壓雪區享受漂浮感！`;
    } else if (todaySnow >= 15 && liftRisk.level === 'high') {
      powderVerdict = '雖然大降雪但風勢強勁，建議改衝森林遮蔽佳、下部纜車穩定的粉雪場。';
    } else if (todaySnow >= 5) {
      powderVerdict = '有適量新雪補充，早場雪道邊緣與樹林旁仍有鬆軟新雪可玩，滑完再回主道練刻滑。';
    } else {
      powderVerdict = '今日無明顯新降雪，正是把壓雪車整好的平整雪道拿來專心練日式刻滑的好日子！';
    }

    return {
      carvingScore: carveScore,
      carvingStars,
      carvingVerdict,
      powderScore,
      powderStars,
      powderVerdict,
      liftRisk,
      snowQualityLabel
    };
  }

  /**
   * 查詢單一雪場氣象資料
   */
  async function fetchResortWeather(resort, forceRefresh = false) {
    const cache = loadCache();
    const cacheEntry = cache[resort.id];
    const now = Date.now();

    if (!forceRefresh && cacheEntry && now - cacheEntry.timestamp < CACHE_TTL_MS) {
      return { ...cacheEntry.data, fromCache: true };
    }

    const midElevation =
      resort.elevationTop && resort.elevationBase
        ? Math.round((resort.elevationTop + resort.elevationBase) / 2)
        : null;

    const params = new URLSearchParams({
      latitude: resort.lat,
      longitude: resort.lon,
      current: 'temperature_2m,apparent_temperature,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,snowfall',
      hourly: 'snow_depth,freezing_level_height',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max',
      timezone: 'auto',
      forecast_days: '3'
    });
    if (midElevation !== null) {
      params.set('elevation', String(midElevation));
    }

    try {
      const resp = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
      if (!resp.ok) throw new Error('氣象連線異常');
      const json = await resp.json();

      const cur = json.current || {};
      const daily = json.daily || {};
      const hourly = json.hourly || {};

      const snowDepthMeters = Array.isArray(hourly.snow_depth) ? (hourly.snow_depth[12] || hourly.snow_depth[0] || 0) : 0;
      const freezingLevel = Array.isArray(hourly.freezing_level_height)
        ? Math.round(hourly.freezing_level_height[12] || hourly.freezing_level_height[0] || 0)
        : null;

      const todaySnowCm = daily.snowfall_sum && daily.snowfall_sum[0] != null
        ? Math.round(daily.snowfall_sum[0] * 10) / 10
        : 0;
      const next3DaysSnowCm = Array.isArray(daily.snowfall_sum)
        ? Math.round(daily.snowfall_sum.slice(0, 3).reduce((a, b) => a + (b || 0), 0) * 10) / 10
        : 0;

      const weatherCode = cur.weather_code != null ? cur.weather_code : (daily.weather_code ? daily.weather_code[0] : 2);
      const weatherMeta = getWeatherMeta(weatherCode);

      const parsed = {
        temp: cur.temperature_2m != null ? Math.round(cur.temperature_2m * 10) / 10 : -3,
        feelsLike: cur.apparent_temperature != null ? Math.round(cur.apparent_temperature * 10) / 10 : -6,
        tempMax: daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[0]) : 0,
        tempMin: daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[0]) : -6,
        windSpeed: cur.wind_speed_10m != null ? Math.round(cur.wind_speed_10m) : 10,
        windGust: cur.wind_gusts_10m != null ? Math.round(cur.wind_gusts_10m) : 18,
        windDirText: degToChineseWind(cur.wind_direction_10m),
        weatherCode,
        weatherMeta,
        todaySnowCm,
        next3DaysSnowCm,
        snowDepthCm: Math.round((snowDepthMeters || 0) * 100),
        freezingLevel,
        queriedElevation: midElevation || Math.round(json.elevation || 0),
        forecastDays: [0, 1, 2].map((i) => ({
          date: daily.time ? daily.time[i] : '',
          icon: getWeatherMeta(daily.weather_code ? daily.weather_code[i] : 2).icon,
          text: getWeatherMeta(daily.weather_code ? daily.weather_code[i] : 2).text,
          max: daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[i]) : 0,
          min: daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[i]) : -5,
          snowCm: daily.snowfall_sum ? Math.round((daily.snowfall_sum[i] || 0) * 10) / 10 : 0
        })),
        updatedAt: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }),
        isOfflineFallback: false
      };

      const evaluation = evaluateSkiConditions(resort, parsed);
      const finalData = { ...parsed, ...evaluation };

      const latestCache = loadCache();
      latestCache[resort.id] = { timestamp: now, data: finalData };
      saveCache(latestCache);

      return finalData;
    } catch (err) {
      // 山區斷網時回退到最近一次快取，或給予離線估算提示
      if (cacheEntry && cacheEntry.data) {
        return { ...cacheEntry.data, isOfflineFallback: true };
      }
      const fallbackParsed = {
        temp: -4,
        feelsLike: -7,
        tempMax: -1,
        tempMin: -8,
        windSpeed: 12,
        windGust: 20,
        windDirText: '西北風',
        weatherCode: 1,
        weatherMeta: getWeatherMeta(1),
        todaySnowCm: 0,
        next3DaysSnowCm: 0,
        snowDepthCm: 120,
        freezingLevel: 900,
        queriedElevation: midElevation || 1200,
        forecastDays: [],
        updatedAt: '離線模式',
        isOfflineFallback: true
      };
      return { ...fallbackParsed, ...evaluateSkiConditions(resort, fallbackParsed) };
    }
  }

  /**
   * 批次抓取一組雪場氣象並回傳
   */
  async function fetchBatchResortsWeather(resorts, forceRefresh = false) {
    const results = await Promise.all(
      resorts.map(async (resort) => {
        const weather = await fetchResortWeather(resort, forceRefresh);
        return { resort, weather };
      })
    );
    return results;
  }

  /**
   * 全球任意雪場／山區搜尋（Open-Meteo Geocoding API）
   */
  async function searchGlobalLocations(query) {
    const trimmed = (query || '').trim();
    if (!trimmed) return [];
    const params = new URLSearchParams({
      name: trimmed,
      count: '8',
      language: 'zh',
      format: 'json'
    });
    const resp = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
    if (!resp.ok) throw new Error('搜尋連線失敗');
    const json = await resp.json();
    if (!Array.isArray(json.results)) return [];
    return json.results.map((item) => ({
      id: `custom_${item.id}`,
      name: item.name,
      country: item.country || '全球地區',
      admin1: item.admin1 || '',
      lat: item.latitude,
      lon: item.longitude,
      elevation: item.elevation ? Math.round(item.elevation) : 800
    }));
  }

  window.SkiApp.Weather = {
    fetchResortWeather,
    fetchBatchResortsWeather,
    searchGlobalLocations,
    haversineKm,
    getWeatherMeta
  };
})();
