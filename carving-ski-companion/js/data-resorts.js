/**
 * 雪場與交通資料庫（長野車站基地四大方位深度特化 ＋ 日本熱門雪區）
 * 全繁體中文介面資料
 */
window.SkiApp = window.SkiApp || {};

window.SkiApp.BASE_HUBS = [
  {
    id: 'nagano',
    name: '長野車站基地',
    subtitle: '四大微氣候方位・45～85分鐘放射狀選場',
    lat: 36.6431,
    lon: 138.1886
  },
  {
    id: 'yuzawa',
    name: '越後湯澤基地',
    subtitle: '上越新幹線圈・寬幅壓雪名場匯集',
    lat: 36.9359,
    lon: 138.8096
  },
  {
    id: 'hokkaido',
    name: '北海道（札幌・二世谷）',
    subtitle: '極致乾粉與超長寬闊巡航壓雪道',
    lat: 42.8621,
    lon: 140.7043
  },
  {
    id: 'tohoku',
    name: '東北精選雪區',
    subtitle: '高品質硬實長壓雪道與樹冰奇景',
    lat: 40.0028,
    lon: 140.9711
  },
  {
    id: 'favorites',
    name: '我的全球收藏',
    subtitle: '自訂搜尋收藏之世界各地雪場',
    lat: 36.6431,
    lon: 138.1886
  }
];

window.SkiApp.RESORTS = [
  // ==================== 長野車站基地（11座四大方位精選） ====================
  {
    id: 'sugadaira',
    hub: 'nagano',
    name: '菅平高原滑雪場',
    regionLabel: '長野東側｜內陸晴天線',
    direction: '東側（上田方向）',
    lat: 36.5333,
    lon: 138.3381,
    elevationTop: 1650,
    elevationBase: 1250,
    carvingRating: 5.0,
    powderRating: 3.2,
    windResistance: 4.5, // 1~5 越高越不易因大風全山停駛
    carvingHighlight: '全日本日式刻滑高手與技術選選手的大本營！內陸高海拔晴天率極高，雪質乾冷硬脆超咬刃，外國觀光客極少。',
    bestTrails: [
      '大松山冠軍壓雪道（寬闊坡度均勻，滿滿刻滑高手切磋）',
      '太郎山家庭寬幅道（早晨麵條雪極平整，適合練連續換刃）',
      '日出區超寬緩中坡（適合練低姿摸雪與順向站姿）'
    ],
    windNote: '地形相對開闊但少有高山暴風停駛；當白馬與妙高暴雪視線不佳時，這裡常常是大晴天！',
    transitFromBase: {
      hubName: '長野車站',
      method: '北陸新幹線（12分鐘）至「上田站」，轉搭上田巴士直達（約55分鐘）',
      boardingSpot: '長野站新幹線月台 → 上田站東口3號巴士站牌',
      firstDepartureTip: '建議搭 07:10～07:45 區間新幹線接首班巴士，約 08:45 抵達雪場搶第一趟壓雪',
      durationMin: 75
    }
  },
  {
    id: 'togakushi',
    hub: 'nagano',
    name: '戶隱滑雪場',
    regionLabel: '長野北側｜近郊刻滑秘境',
    direction: '西北近郊（戶隱連峰）',
    lat: 36.7686,
    lon: 138.0758,
    elevationTop: 1748,
    elevationBase: 1200,
    carvingRating: 4.9,
    powderRating: 3.8,
    windResistance: 4.3,
    carvingHighlight: '離長野車站最近的高品質刻滑秘境！壓雪車整備極為細緻，乾冷粉雪壓實後腳感極佳，人潮少不怕側滑撞擊。',
    bestTrails: [
      '瑪瑙山主壓雪道（坡度穩定約18～22度，中高速立刃極爽）',
      '越水中央寬幅雪道（視野開闊，適合練完整圓弧控速）',
      '白樺林間緩中坡（風大時避風練基本功首選）'
    ],
    windNote: '中下部有森林遮蔽抗風佳；能清楚遠眺戶隱連峰，雪面反差清晰。',
    transitFromBase: {
      hubName: '長野車站',
      method: '阿爾卑斯交通巴士（戶隱線）直達滑雪場',
      boardingSpot: '長野站「善光寺口」7號巴士乘車處（舊阿爾卑斯巴士站前）',
      firstDepartureTip: '建議搭 07:00 或 07:40 發車班次，約 60 分鐘直達雪場門口',
      durationMin: 60
    }
  },
  {
    id: 'tsugaike',
    hub: 'nagano',
    name: '栂池高原滑雪場',
    regionLabel: '長野西側｜白馬谷超寬緩坡',
    direction: '西側（白馬北段）',
    lat: 36.7547,
    lon: 137.8686,
    elevationTop: 1704,
    elevationBase: 800,
    carvingRating: 4.9,
    powderRating: 4.3,
    windResistance: 4.2,
    carvingHighlight: '擁有寬達 1,200 公尺的傳奇緩坡「鐘鳴之丘」，完全不用擔心撞到人或坡太陡失速，是練習大角度立刃與摸雪的天堂！',
    bestTrails: [
      '鐘鳴之丘超寬壓雪道（寬度破千公尺、平均坡度8～12度，安心練摸雪與新角度）',
      '白樺中級壓雪道（坡度約18度，早鳥壓雪超順暢）',
      '冠軍坡下方寬幅段（進階高速大彎練習）'
    ],
    windNote: '即使白馬高處強風導致山頂廂型纜車停駛，下部的「鐘鳴之丘」四人高速纜車幾乎照常營運！',
    transitFromBase: {
      hubName: '長野車站',
      method: '長野－白馬特急巴士直達終點「栂池高原」',
      boardingSpot: '長野站「東口」26號巴士乘車處',
      firstDepartureTip: '建議搭 06:40～07:30 東口首波特急巴士，約 80～85 分鐘直達',
      durationMin: 82
    }
  },
  {
    id: 'myoko_suginohara',
    hub: 'nagano',
    name: '妙高杉之原滑雪場',
    regionLabel: '長野北側｜信越超長雪道',
    direction: '北側（妙高高原）',
    lat: 36.8542,
    lon: 138.1492,
    elevationTop: 1855,
    elevationBase: 731,
    carvingRating: 4.8,
    powderRating: 4.5,
    windResistance: 4.1,
    carvingHighlight: '最長滑行距離達 8.5 公里、高低差 1,124 公尺！滿滿又寬又直的中緩壓雪道，一趟下來可以連續換刃上百次，練耐力與節奏神場。',
    bestTrails: [
      '全景寬幅壓雪道（超寬平整中斜坡，視野極佳）',
      '杉之原白樺巡航道（長距離穩定坡度，練上下屈伸節奏最棒）',
      '三田原高速長壓雪道（中進階高速刻滑名道）'
    ],
    windNote: '廂型纜車直上中上部，林間遮蔽好，比白馬高山稜線更抗強風。',
    transitFromBase: {
      hubName: '長野車站',
      method: '信濃鐵道「北信濃線」直達妙高高原站（45分），轉搭巴士（15分）',
      boardingSpot: '長野站北信濃線月台（2・3・5號月台）',
      firstDepartureTip: '建議搭 06:50～07:30 區間電車至妙高高原站接首班接駁巴士',
      durationMin: 68
    }
  },
  {
    id: 'hakuba_goryu47',
    hub: 'nagano',
    name: '白馬五龍 ＆ 四七滑雪場',
    regionLabel: '長野西側｜白馬谷前段',
    direction: '西側（白馬南段）',
    lat: 36.6631,
    lon: 137.8375,
    elevationTop: 1676,
    elevationBase: 750,
    carvingRating: 4.7,
    powderRating: 4.4,
    windResistance: 4.0,
    carvingHighlight: '長野站特急巴士進白馬第一站最快抵達！遠見與飯森兩大寬廣壓雪區非常適合早晨熱身刻滑，四七區的七號與一號道雪質極佳。',
    bestTrails: [
      '遠見超寬壓雪主道（早上七點起就有早鳥營業時段，麵條雪超寬）',
      '飯森陽光寬緩坡（坡度溫和穩定，練提早換刃很安心）',
      '四七區一號全景壓雪道（北向坡雪質乾冷不易融化）'
    ],
    windNote: '山頂連接處風大時可能關閉，但五龍下部（遠見・飯森區）抗風穩定。',
    transitFromBase: {
      hubName: '長野車站',
      method: '長野－白馬特急巴士至「白馬五龍」下車',
      boardingSpot: '長野站「東口」26號巴士乘車處（或JR大糸線至神城站轉免費接駁）',
      firstDepartureTip: '東口首班巴士約 65 分鐘即達五龍，是白馬區車程最短的一站',
      durationMin: 65
    }
  },
  {
    id: 'hakuba_iwatake',
    hub: 'nagano',
    name: '白馬岩岳冰雪度假村',
    regionLabel: '長野西側｜獨立山頭全景',
    direction: '西側（白馬中段）',
    lat: 36.7161,
    lon: 137.8614,
    elevationTop: 1289,
    elevationBase: 750,
    carvingRating: 4.7,
    powderRating: 4.0,
    windResistance: 3.9,
    carvingHighlight: '獨立山頭擁有極多寬闊且坡度恰到好處（15～20度）的壓雪道！山頂南側與山麓寬坡非常適合拍刻滑跟拍影片。',
    bestTrails: [
      '山頂南側寬幅壓雪道（面對北阿爾卑斯絕景，坡度極度均勻）',
      '陽光谷長距離壓雪道（地形起伏自然，練吸收地形與持續走刃）',
      '天堂寬緩雪道（熱身找腳感首選）'
    ],
    windNote: '新式大型廂型纜車抗風力提升不少，晴天時景色與雪道體驗滿分。',
    transitFromBase: {
      hubName: '長野車站',
      method: '長野－白馬特急巴士直達「白馬岩岳山麓」',
      boardingSpot: '長野站「東口」26號巴士乘車處',
      firstDepartureTip: '建議搭東口早班直達岩岳班次（或在八方巴士總站轉免費接駁車）',
      durationMin: 75
    }
  },
  {
    id: 'shiga_yakebitai',
    hub: 'nagano',
    name: '志賀高原（燒額山・一之瀨）',
    regionLabel: '長野東側｜高海拔極品乾雪',
    direction: '東北東（志賀高原）',
    lat: 36.7592,
    lon: 138.5169,
    elevationTop: 2009,
    elevationBase: 1550,
    carvingRating: 4.8,
    powderRating: 4.5,
    windResistance: 4.4,
    carvingHighlight: '基地海拔就超過 1,550 公尺！當白馬或野澤因為氣溫回升下濕雪甚至下雨時，志賀高原依然是零下乾冷、像奶油般好切入的極品硬壓雪！',
    bestTrails: [
      '燒額山奧林匹克壓雪道（世界級壓雪品質，坡度紮實過癮）',
      '燒額山南館長距離巡航道（2.5公里針葉林環繞，視線對比清楚）',
      '一之瀨正面超寬壓雪道（正對飯店大寬坡，練中高階短刻滑彎超棒）'
    ],
    windNote: '燒額山兩條大型廂型纜車穿梭於針葉林間，抗風與保暖度極高；回程春季初雪融期也是雪質救星。',
    transitFromBase: {
      hubName: '長野車站',
      method: '長電急行巴士（志賀高原線）直達一之瀨／燒額山',
      boardingSpot: '長野站「東口」23號巴士乘車處',
      firstDepartureTip: '首班急行巴士約 08:15 發車（旺季加開早班），約 75～85 分鐘直達王子飯店前',
      durationMin: 80
    }
  },
  {
    id: 'hakuba_happo',
    hub: 'nagano',
    name: '白馬八方尾根滑雪場',
    regionLabel: '長野西側｜奧運級大落差',
    direction: '西側（白馬核心）',
    lat: 36.7022,
    lon: 137.8322,
    elevationTop: 1831,
    elevationBase: 760,
    carvingRating: 4.5,
    powderRating: 4.8,
    windResistance: 2.7,
    carvingHighlight: '早晨第一趟長達 3,000 公尺的「雷森速降壓雪道」是無數刻滑人的夢想清單！但下午容易形成饅頭雪包，建議早鳥搶頭香。',
    bestTrails: [
      '雷森長距離壓雪道（早晨 8:00～9:30 黃金麵條雪，中高速大彎極致享受）',
      '咲花北尾根寬緩坡（坡度平緩寬敞，大風時或練基礎走刃好去處）',
      '全景中級壓雪道（雪質乾冷穩定，但需留意人潮）'
    ],
    windNote: '⚠️ 山頂稜線受西北強風影響大，風速超過每小時 35 公里時上部纜車極易停駛！大風天建議改去栂池、戶隱或志賀。',
    transitFromBase: {
      hubName: '長野車站',
      method: '長野－白馬特急巴士至「白馬八方巴士總站」',
      boardingSpot: '長野站「東口」26號巴士乘車處',
      firstDepartureTip: '早班車次極多（06:40 起密集發車），約 70 分鐘抵達八方總站',
      durationMin: 70
    }
  },
  {
    id: 'nozawa',
    hub: 'nagano',
    name: '野澤溫泉滑雪場',
    regionLabel: '長野東北｜溫泉與高原寬雪道',
    direction: '東北側（飯山・野澤）',
    lat: 36.9233,
    lon: 138.4517,
    elevationTop: 1650,
    elevationBase: 565,
    carvingRating: 4.6,
    powderRating: 4.8,
    windResistance: 4.0,
    carvingHighlight: '搭乘新長坂廂型纜車直上「上之平高原」，迎面就是長達 2 公里、超寬廣平緩的高原壓雪道！滑完還能泡免費外湯放鬆鐵腿。',
    bestTrails: [
      '上之平高原超寬壓雪道（海拔高雪質好、坡度溫和寬敞，練連續刻滑首選）',
      '天際線稜線壓雪道（風景壯麗的4.5公里長距離中級道，注意兩側邊界）',
      '日影寬緩練習坡（下部避風區）'
    ],
    windNote: '新長坂廂型纜車抗風力強；大雪天山頂能見度低時可轉往林間與日影區。',
    transitFromBase: {
      hubName: '長野車站',
      method: '北陸新幹線至「飯山站」（11分）轉野澤溫泉直達巴士（25分）；或東口直達巴士',
      boardingSpot: '長野站新幹線月台（或東口24號直達巴士站牌）',
      firstDepartureTip: '搭新幹線轉飯山巴士最準時快速，全程含轉乘約 55 分鐘即達長坂纜車站附近',
      durationMin: 55
    }
  },
  {
    id: 'madarao',
    hub: 'nagano',
    name: '斑尾高原滑雪場',
    regionLabel: '長野北側｜暴雪追粉大本營',
    direction: '北側（飯山・斑尾）',
    lat: 36.8519,
    lon: 138.2889,
    elevationTop: 1382,
    elevationBase: 910,
    carvingRating: 4.2,
    powderRating: 4.9,
    windResistance: 4.2,
    carvingHighlight: '人稱「斑粉」的暴雪聖地！半夜大降雪時切到追粉模式必衝；晴天時中央「巨人道」與「水晶道」壓雪寬敞好滑。',
    bestTrails: [
      '水晶寬幅壓雪道（碗狀地形底部的穩定中緩坡）',
      '巨人主壓雪道（寬敞好控制節奏的中斜坡）',
      '天堂寬緩雪道（視野開闊的熱身壓雪區）'
    ],
    windNote: '碗狀森林地形抗風性不錯，大雪日樹林視線反差比高山裸坡清晰。',
    transitFromBase: {
      hubName: '長野車站',
      method: '北陸新幹線至「飯山站」（11分），轉搭斑尾急行巴士（30分）',
      boardingSpot: '長野站新幹線月台 → 飯山站千曲川口巴士站',
      firstDepartureTip: '搭早班新幹線接飯山站首班巴士，約 55 分鐘抵達斑尾高原飯店前',
      durationMin: 55
    }
  },
  {
    id: 'kurohime',
    hub: 'nagano',
    name: '黑姬高原滑雪公園',
    regionLabel: '長野北側｜清幽寬坡練功場',
    direction: '北側（信濃町）',
    lat: 36.8194,
    lon: 138.1611,
    elevationTop: 1220,
    elevationBase: 820,
    carvingRating: 4.6,
    powderRating: 3.7,
    windResistance: 4.4,
    carvingHighlight: '觀光客極少、雪道超寬且坡度平順一致！想安安靜靜架腳架自拍檢視動作、或專心練順向基本功，這裡不會有人在背後亂衝。',
    bestTrails: [
      '黑姬家庭超寬緩中坡（寬闊無死角，練新動作毫無心理壓力）',
      '白樺中級壓雪道（早晨壓雪紋路維持超久，到中午都還有麵條雪！）'
    ],
    windNote: '海拔適中且背靠黑姬山，強風停駛機率極低。',
    transitFromBase: {
      hubName: '長野車站',
      method: '信濃鐵道「北信濃線」至黑姬站（36分），轉接駁巴士（12分）',
      boardingSpot: '長野站北信濃線月台',
      firstDepartureTip: '車程短且人少不擠，睡飽搭 07:30 電車過去依然能滑到完整麵條雪',
      durationMin: 52
    }
  },

  // ==================== 越後湯澤基地精選 ====================
  {
    id: 'iwappara',
    hub: 'yuzawa',
    name: '岩原滑雪場',
    regionLabel: '越後湯澤｜600公尺超寬看板坡',
    direction: '湯澤東側',
    lat: 36.9219,
    lon: 138.8439,
    elevationTop: 985,
    elevationBase: 400,
    carvingRating: 4.8,
    powderRating: 3.5,
    windResistance: 4.3,
    carvingHighlight: '山腰主雪道寬達 600 公尺、坡度均勻完美，是湯澤地區公認的單板日式刻滑與平花練功聖地！',
    bestTrails: ['中央超寬幅主壓雪道（寬600公尺扇形大斜坡，橫向走刃走到底超爽）', '大迴轉中級壓雪道'],
    windNote: '海拔較低抗風佳，但春季二月下旬後氣溫偏高需趁早場滑。',
    transitFromBase: {
      hubName: '越後湯澤站',
      method: '越後湯澤站東口免費接駁巴士直達',
      boardingSpot: '越後湯澤站東口接駁巴士站牌',
      firstDepartureTip: '車程僅約 12 分鐘即可抵達山腰或山麓站',
      durationMin: 12
    }
  },
  {
    id: 'ishiuchi',
    hub: 'yuzawa',
    name: '石打丸山滑雪場',
    regionLabel: '越後湯澤｜頂級混合纜車與夜滑',
    direction: '湯澤北側（南魚沼）',
    lat: 36.9881,
    lon: 138.7969,
    elevationTop: 920,
    elevationBase: 256,
    carvingRating: 4.7,
    powderRating: 4.0,
    windResistance: 4.2,
    carvingHighlight: '日出快線組合纜車直上山腰寬敞壓雪區，夜滑重新壓雪後的燈光雪道更是刻滑迷最愛！',
    bestTrails: ['銀座寬幅壓雪道', '觀光口大丸山壓雪道', '山頂天堂寬緩道'],
    windNote: '新式車廂抗風舒適，夜滑視野照明極佳。',
    transitFromBase: {
      hubName: '越後湯澤站',
      method: '越後湯澤站東口免費接駁巴士直達中央口',
      boardingSpot: '越後湯澤站東口免費接駁站',
      firstDepartureTip: '約 10 分鐘車程即達度假村中心',
      durationMin: 10
    }
  },
  {
    id: 'kandatsu',
    hub: 'yuzawa',
    name: '神立冰雪度假村',
    regionLabel: '越後湯澤｜北向好雪與超長夜滑',
    direction: '湯澤南側',
    lat: 36.8906,
    lon: 138.7972,
    elevationTop: 1000,
    elevationBase: 460,
    carvingRating: 4.6,
    powderRating: 4.1,
    windResistance: 4.1,
    carvingHighlight: '多為北向坡雪質比同海拔湯澤雪場更乾冷！北極星超寬中級道每天聚集大量日本單板刻滑好手。',
    bestTrails: ['北極星超寬中級壓雪道（刻滑高手聚集地）', '英仙座長距離緩中坡'],
    windNote: '山谷地形相對避風。',
    transitFromBase: {
      hubName: '越後湯澤站',
      method: '越後湯澤站西口免費接駁巴士直達',
      boardingSpot: '越後湯澤站西口神立專用站牌',
      firstDepartureTip: '車程僅 7 分鐘，班次極密集',
      durationMin: 7
    }
  },

  // ==================== 北海道基地精選 ====================
  {
    id: 'rusutsu',
    hub: 'hokkaido',
    name: '留壽都度假村',
    regionLabel: '北海道｜世界級寬幅粉雪壓雪道',
    direction: '羊蹄山東南側',
    lat: 42.7486,
    lon: 140.9039,
    elevationTop: 994,
    elevationBase: 400,
    carvingRating: 5.0,
    powderRating: 5.0,
    windResistance: 4.4,
    carvingHighlight: '東山與伊索拉山每條雪道都像高速公路一樣寬！北海道乾粉壓實後的奶油雪質，怎麼立刃都不怕滑掉，摸雪成功率直接加倍！',
    bestTrails: ['伊索拉大巡航壓雪道（3.5公里極致寬闊奶油壓雪）', '東山振子澤寬幅道', '蒸汽船長距離刻滑道'],
    windNote: '內陸森林與廂型纜車配置完善，比二世谷山頂更抗強風。',
    transitFromBase: {
      hubName: '札幌／新千歲',
      method: '札幌免費預約接駁號巴士，或新千歲機場直達巴士',
      boardingSpot: '札幌加森大樓前／各大飯店巴士站',
      firstDepartureTip: '札幌出發約 90 分鐘直達度假村門口',
      durationMin: 90
    }
  },
  {
    id: 'niseko_hirafu',
    hub: 'hokkaido',
    name: '二世谷格蘭比羅夫',
    regionLabel: '北海道｜粉雪首都',
    direction: '羊蹄山西側',
    lat: 42.8621,
    lon: 140.7043,
    elevationTop: 1200,
    elevationBase: 260,
    carvingRating: 4.4,
    powderRating: 5.0,
    windResistance: 3.3,
    carvingHighlight: '世界頂級粉雪天堂！晴朗早晨的白樺與中央高速壓雪道面對羊蹄山滑行視覺震撼滿分。',
    bestTrails: ['中央寬幅壓雪道', '花園側銀色之夢長距離壓雪道'],
    windNote: '山頂纜車易受日本海強風影響停駛，風大時建議轉往花園側林間。',
    transitFromBase: {
      hubName: '俱知安／札幌',
      method: '俱知安站接駁巴士（15分）或札幌高速巴士（150分）',
      boardingSpot: 'JR俱知安站前巴士站',
      firstDepartureTip: '住俱知安搭首班巴士 15 分鐘即達歡迎中心',
      durationMin: 20
    }
  },
  {
    id: 'teine',
    hub: 'hokkaido',
    name: '札幌手稻滑雪場',
    regionLabel: '北海道｜札幌市區40分直達',
    direction: '札幌西郊',
    lat: 43.0817,
    lon: 141.1967,
    elevationTop: 1023,
    elevationBase: 340,
    carvingRating: 4.5,
    powderRating: 4.5,
    windResistance: 3.8,
    carvingHighlight: '住札幌市區當天來回首選！奧林匹亞區的白樺平緩寬坡與高地區陽光道非常適合刻滑練習。',
    bestTrails: ['奧林匹亞白樺寬坡', '高地區城市海景巡航壓雪道（邊刻滑邊看札幌灣海景）'],
    windNote: '山頂高地區臨海風大時可退回奧林匹亞區滑行。',
    transitFromBase: {
      hubName: '札幌車站',
      method: 'JR函館本線至「手稻站」（16分），轉JR北海道巴士（16～25分）',
      boardingSpot: 'JR手稻站南口3號巴士站牌',
      firstDepartureTip: '從札幌市區出發不到一小時即可站上雪道',
      durationMin: 45
    }
  },

  // ==================== 東北精選雪區 ====================
  {
    id: 'appi',
    hub: 'tohoku',
    name: '安比高原滑雪場',
    regionLabel: '岩手縣｜阿斯匹靈乾雪超長壓雪道',
    direction: '東北北段（盛岡北側）',
    lat: 40.0028,
    lon: 140.9711,
    elevationTop: 1304,
    elevationBase: 500,
    carvingRating: 5.0,
    powderRating: 4.6,
    windResistance: 4.0,
    carvingHighlight: '東北公認第一的刻滑殿堂！幾乎每條主雪道都是超過 2～5 公里、筆直寬敞且硬度極度均勻的頂級壓雪道！',
    bestTrails: ['隼鳥超寬主壓雪道（長3公里均勻坡度，高速大彎天堂）', '山鳩5.5公里超長緩中壓雪道', '白樺寬幅練習坡'],
    windNote: '北向山坡雪質極乾不融化，午後依然保有極高壓雪品質。',
    transitFromBase: {
      hubName: '盛岡車站',
      method: 'JR花輪線至安比高原站，或盛岡站西口直達巴士（約60分）',
      boardingSpot: '盛岡站西口26號巴士乘車處',
      firstDepartureTip: '搭盛岡西口早班直達巴士免轉乘直抵飯店雪場口',
      durationMin: 60
    }
  },
  {
    id: 'zao',
    hub: 'tohoku',
    name: '藏王溫泉滑雪場',
    regionLabel: '山形縣｜樹冰巡航與溫泉巨型雪場',
    direction: '東北南段（山形市郊）',
    lat: 38.1667,
    lon: 140.3989,
    elevationTop: 1661,
    elevationBase: 780,
    carvingRating: 4.5,
    powderRating: 4.4,
    windResistance: 3.9,
    carvingHighlight: '面積超龐大！上台區、黑姬區與大森區的寬闊中級壓雪道非常適合長距離刻滑巡航。',
    bestTrails: ['黑姬超寬巨人壓雪道（人少超寬闊，刻滑隱藏名道）', '大森山麓寬幅壓雪道', '上台中央練習坡'],
    windNote: '山頂樹冰原常有濃霧，練刻滑建議集中在中下部的黑姬與大森區，能見度好且雪道超寬！',
    transitFromBase: {
      hubName: '山形車站',
      method: '山交巴士直達「藏王溫泉巴士總站」',
      boardingSpot: '山形站東口1號巴士乘車處',
      firstDepartureTip: '車程約 40 分鐘即達溫泉街與纜車站',
      durationMin: 40
    }
  }
];
