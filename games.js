/**
 * 好時光遊戲盒｜遊戲清單設定檔
 * =========================================================================
 * 未來只要有新遊戲上架到 GitHub Pages（https://yehyeh-ai.github.io/<repo>/），
 * 在下方 GOOD_TIME_GAMES 陣列中新增一筆物件並 push，首頁就會自動出現新卡片！
 *
 * 欄位說明：
 * - id:          唯一識別碼（英文小寫，用來紀錄「上次遊玩」）
 * - title:       遊戲名稱
 * - subtitle:    簡短副標題
 * - description: 一至兩句玩法簡介
 * - category:    分類名稱（會自動產生分類篩選按鈕）
 * - badge:       封面左上角小徽章文字
 * - tags:        特色標籤陣列（建議 2～3 個）
 * - url:         線上網址路徑（例：'/新遊戲repo/'）
 * - localUrl:    （選填）本機開啟時的相對路徑（例：'../新遊戲/index.html'）
 * - theme:       卡片色系：'emerald' | 'jade' | 'warm' | 'indigo' | 'plum'
 * - coverType:   內建封面視覺：'tianjiu' | 'mahjong' | 'image' | 'emoji'
 * - coverImage:  （選填）當 coverType 為 'image' 時的圖片路徑
 * - coverAlt:    （選填）封面圖片替代文字
 * - icon:        （選填）當 coverType 為 'emoji' 時顯示的大圖示
 */

window.GOOD_TIME_GAMES = [
  {
    id: 'tianjiu',
    title: '天九牌',
    subtitle: '經典骨牌對弈',
    description: '三十二張傳統骨牌，從宋代由來、逐張認牌互動教學，到新手簡易與正統四家牌局一次收藏。',
    category: '傳統牌藝',
    badge: '骨牌經典',
    tags: ['5 關初學教學', '2～4 人對弈', '語音報牌'],
    url: '/tien-gow/',
    localUrl: '../天九牌/index.html',
    theme: 'emerald',
    coverType: 'tianjiu'
  },
  {
    id: 'mahjong-match',
    title: '麻將配對',
    subtitle: '視覺專注・大字牌桌',
    description: '超大清晰自繪麻將牌，包含「找一樣」、「找順子／碰牌」與完整台灣 16 張單人麻將對弈。',
    category: '傳統牌藝',
    badge: '大字護眼',
    tags: ['找一樣配對', '吃碰槓練習', '三種模式'],
    url: '/mahjong-match/',
    localUrl: '../麻將配對/index.html',
    theme: 'jade',
    coverType: 'mahjong'
  },
  {
    id: 'easy-math',
    title: '輕鬆算數',
    subtitle: '每日腦力小體操',
    description: '溫馨水彩手繪風格的生活算數練習，看圖數數、買菜找零輕鬆算，支援語音朗讀與每日紀錄。',
    category: '腦力益智',
    badge: '每日體操',
    tags: ['看圖數數', '語音朗讀', '不限時間'],
    url: '/easy-math/',
    localUrl: '../輕鬆算數/index.html',
    theme: 'warm',
    coverType: 'image',
    coverImage: './assets/easy-math-cover.jpg',
    coverAlt: '輕鬆算數溫馨水彩蔬果竹籃插畫'
  },
  {
    id: 'easy-sudoku',
    title: '輕鬆數獨',
    subtitle: '大字護眼・從 4×4 到 9×9',
    description: '溫潤書齋紙張風數獨，從四宮格入門一路玩到經典九宮格，支援白話推理提示、候選筆記與自動存檔續玩。',
    category: '腦力益智',
    badge: '邏輯舒壓',
    tags: ['4×4 到 9×9', '白話推理提示', '無壓力不倒數'],
    url: '/easy-sudoku/',
    localUrl: '../輕鬆數獨/index.html',
    theme: 'indigo',
    coverType: 'sudoku'
  },
  {
    id: 'picture-pair-find',
    title: '圖卡配對',
    subtitle: '語音出題・20 張全明圖卡配對',
    description: '收錄 10 大生活類別，每局 10 組 20 張圖卡全部打開、隨機分散，支援語音直接唸出名稱找配對，提供簡單（含中文字）與進階（純圖片）雙難度。',
    category: '腦力益智',
    badge: '語音配對',
    tags: ['10大類別', '語音出題', '簡單/進階'],
    url: '/picture-pair-find/',
    localUrl: '../圖卡配對/index.html',
    theme: 'plum',
    coverType: 'image',
    coverImage: './assets/picture-pair-find-cover.jpg',
    coverAlt: '圖卡配對水彩插畫圖卡桌面封面'
  }

  /* ===== 未來新增遊戲範例（複製並取消註解即可使用）=====
  ,{
    id: 'new-game',
    title: '新遊戲名稱',
    subtitle: '簡短副標題',
    description: '用一兩句話介紹這款遊戲的特色與玩法。',
    category: '腦力益智',
    badge: '新上架',
    tags: ['大字清晰', '輕鬆上手'],
    url: '/new-game-repo/',
    localUrl: '../新遊戲資料夾/index.html',
    theme: 'indigo',
    coverType: 'emoji',
    icon: '🧩'
  }
  */
];
