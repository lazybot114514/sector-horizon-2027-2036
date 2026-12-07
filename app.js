// 2027–2036 A股核心与全球对照 · 四维实证投研图谱交互逻辑

(function () {
  const DATA = window.RESEARCH_DATA;

  const state = {
    view: 'atlas', // 'atlas' | 'matrix' | 'rotation'
    market: 'a-share', // 默认以 A 股核心主阵地为首屏
    search: '',
    sortBy: 'composite',
    focusedDim: null,
    activeRegimeId: DATA.rotationRegimes[0].id,
    activeMatrixId: DATA.industries[0].id,
    drawerId: null,
    drawerTab: 'overview', // 'overview' | 'policies' | 'companies' | 'risks'
    compareIds: []
  };

  // 18 个行业的矩阵短标签（确保全市场 18 气泡同屏零重叠、易读）
  const SHORT_LABELS = {
    'a-grid-storage': 'A股·电网储能',
    'a-semi-compute': 'A股·半导体算力',
    'a-opt-liquid': 'A股·光模块液冷',
    'a-robotics': 'A股·具身智能',
    'a-aerospace-lowalt': 'A股·航天与低空',
    'a-pharma-medtech': 'A股·创新药器械',
    'a-resources-nuclear': 'A股·矿产与核水电',
    'a-smart-auto': 'A股·L3智驾汽零',
    'us-power-grid': '美股·AI电力核电',
    'us-ai-software': '美股·AI软件安全',
    'us-bio-glp1': '美股·代谢精准药',
    'hk-internet': '港股·互联网回购',
    'hk-biotech': '港股·创新药出海',
    'jp-semi-robotics': '日经·半导体材料',
    'jp-banks-trading': '日经·大行与商社',
    'eu-grid-defense': '欧股·电网与防务',
    'twkr-semi-power': '台韩·代工与重电',
    'in-asean-growth': '印东盟·金融基建'
  };

  const DIM_ICONS = {
    cycle: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.5 16.5C6.5 16.5 7 7.5 11.5 7.5C16 7.5 16.5 15.5 20.5 11.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M17.5 11.5H20.5V14.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M3.5 20H20.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    </svg>`,
    landscape: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3.5L20 7.8V16.2L12 20.5L4 16.2V7.8L12 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 12L20 7.8M12 12L4 7.8M12 12V20.5" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
    </svg>`,
    policy: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.5 9.5L12 4.5L20.5 9.5H3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M6.5 9.5V17.5M12 9.5V17.5M17.5 9.5V17.5M4 19.5H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    rotation: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19.5 12A7.5 7.5 0 1 1 17 6.4" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M17 3.8V7H13.8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
    </svg>`
  };

  const UI_ICONS = {
    alert: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4L21 19.5H3L12 4Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <path d="M12 10V13.8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
      <circle cx="12" cy="16.8" r="1" fill="currentColor"/>
    </svg>`,
    arrowRight: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M13.5 6.5L19 12L13.5 17.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    plus: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5.5V18.5M5.5 12H18.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`,
    check: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5.5 12.5L10 17L18.5 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    doc: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.5 3.5H14.5L19 8V20.5H6.5V3.5Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <path d="M14 3.5V8.5H19M9.5 12.5H16M9.5 16H14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`,
    building: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 20.5V5.5L12 3.5V20.5M12 9.5H19.5V20.5M3 20.5H21" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 8.5H9M8 12H9M8 15.5H9M15 13H16.5M15 16.5H16.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
    </svg>`,
    spark: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
    </svg>`,
    radar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12,3.5 20.5,12 12,20.5 3.5,12" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
    </svg>`,
    signal: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 16L9.5 10.5L13.5 14.5L20 7.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15.5 7.5H20V12" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    leading: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 19V5M6.5 10.5L12 5L17.5 10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    relay: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M14 7L19 12L14 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    headwind: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5V19M6.5 13.5L12 19L17.5 13.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    extLink: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 4.5H19.5V10M19.5 4.5L11 13" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M18 14V18.5C18 19.33 17.33 20 16.5 20H5.5C4.67 20 4 19.33 4 18.5V7.5C4 6.67 4.67 6 5.5 6H10" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
    </svg>`
  };

  // 为每条政策构建真实可点击的官方原文库 & 权威全文检索链接（实测 HTTP 200 可达）
  function buildPolicyLinks(policy, marketId) {
    const cleanQuery = (policy.docNo || policy.title).replace(/[《》〈〉]/g, '').trim();
    const fullQuery = `${policy.docNo} ${policy.title}`.replace(/[《》〈〉]/g, '').trim();
    const isCN = marketId === 'a-share' || marketId === 'hk';

    if (isCN) {
      const isNDRC = /发改/.test(policy.authority) || /发改/.test(policy.docNo);
      const officialUrl = isNDRC
        ? `https://so.ndrc.gov.cn/s?siteCode=bm04000007&qt=${encodeURIComponent(cleanQuery)}`
        : `https://sousuo.www.gov.cn/sousuo/search.shtml?code=17da70961a7&searchWord=${encodeURIComponent(cleanQuery)}`;
      const officialLabel = isNDRC ? '国家发改委原文检索' : '中国政府网政策原文库';
      const newsUrl = `https://www.baidu.com/s?wd=${encodeURIComponent(fullQuery)}`;
      return { officialUrl, officialLabel, newsUrl, newsLabel: '权威全文与政策解读' };
    }

    return {
      officialUrl: `https://www.bing.com/search?q=${encodeURIComponent(cleanQuery + ' official policy')}`,
      officialLabel: '海外官方政策原文检索',
      newsUrl: `https://www.baidu.com/s?wd=${encodeURIComponent(fullQuery)}`,
      newsLabel: '中文权威报道与解读'
    };
  }

  // 为每家公司构建真实可点击的行情 / F10 财报 / 巨潮公告 / 雪球外部核查链接
  function buildCompanyLinks(company) {
    const t = (company.ticker || '').trim();
    const shortName = company.name.split('（')[0];

    if (/^\d{6}\.(SH|SZ|BJ)$/i.test(t)) {
      const [rawCode, rawEx] = t.split('.');
      const ex = rawEx.toLowerCase();
      const code = rawCode === '872808' ? '920808' : rawCode;
      const upPrefix = `${ex.toUpperCase()}${code}`;
      const links = [
        { label: '东方财富行情', url: `https://quote.eastmoney.com/${ex}${code}.html`, primary: true },
        {
          label: 'F10 财务数据',
          url: `https://emweb.securities.eastmoney.com/pc_hsf10/pages/index.html?type=web&code=${upPrefix}#/cwfx`,
          primary: true
        },
        {
          label: '巨潮官方公告',
          url: `https://www.cninfo.com.cn/new/fulltextSearch?notautosubmit=&keyWord=${encodeURIComponent(code)}`
        },
        { label: '雪球研报讨论', url: `https://xueqiu.com/S/${upPrefix}` }
      ];
      return links;
    }

    if (/\.HK$/i.test(t)) {
      const code5 = t.replace(/\.HK$/i, '').padStart(5, '0');
      return [
        { label: '东方财富港股', url: `https://quote.eastmoney.com/hk/${code5}.html`, primary: true },
        { label: '雪球港股讨论', url: `https://xueqiu.com/S/${code5}`, primary: true },
        {
          label: '最新年报/业绩公告',
          url: `https://www.baidu.com/s?wd=${encodeURIComponent(shortName + ' ' + code5 + ' 2025年报 2026业绩公告')}`
        }
      ];
    }

    if (/\.US$/i.test(t)) {
      const sym = t.replace(/\.US$/i, '').toUpperCase();
      return [
        { label: '雪球美股行情', url: `https://xueqiu.com/S/${sym}`, primary: true },
        { label: 'Yahoo Finance', url: `https://finance.yahoo.com/quote/${sym}/`, primary: true },
        {
          label: '财报深度报道',
          url: `https://www.baidu.com/s?wd=${encodeURIComponent(shortName + ' ' + sym + ' 2025 2026 财报')}`
        }
      ];
    }

    return [
      { label: 'Yahoo Finance 财报', url: `https://finance.yahoo.com/quote/${encodeURIComponent(t)}/`, primary: true },
      {
        label: '中文财报与研报',
        url: `https://www.baidu.com/s?wd=${encodeURIComponent(shortName + ' ' + t + ' 2025 2026 财报 营收 净利润')}`
      }
    ];
  }

  function getMarket(id) {
    return DATA.markets.find((m) => m.id === id) || DATA.markets[0];
  }

  function getIndustry(id) {
    return DATA.industries.find((item) => item.id === id);
  }

  function compositeScore(ind) {
    const s = ind.scores;
    return Number(((s.cycle + s.landscape + s.policy + s.rotation) / 4).toFixed(1));
  }

  function totalCompaniesCount(ind) {
    return (ind.companies.leaders.length || 0) + (ind.companies.challengers.length || 0);
  }

  function getFilteredIndustries() {
    const q = state.search.trim().toLowerCase();
    return DATA.industries
      .filter((ind) => {
        if (state.market !== 'all' && ind.market !== state.market) return false;
        if (!q) return true;
        const m = getMarket(ind.market);
        const policyText = ind.policies
          .map((p) => `${p.date} ${p.authority} ${p.docNo} ${p.title} ${p.keyPoints}`)
          .join(' ');
        const companyText = [...ind.companies.leaders, ...ind.companies.challengers]
          .map((c) => `${c.name} ${c.ticker} ${c.role} ${c.whyTier}`)
          .join(' ');
        const haystack = [
          ind.name,
          ind.enName,
          m.name,
          ind.horizonTag,
          ind.cycleStage,
          ind.landscapeType,
          ind.policyTone,
          ind.rotationPhase,
          ind.thesis,
          policyText,
          companyText,
          ...ind.segments,
          ...ind.indicators
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (state.sortBy === 'composite') {
          return compositeScore(b) - compositeScore(a);
        }
        return b.scores[state.sortBy] - a.scores[state.sortBy];
      });
  }

  function showToast(message) {
    const existing = document.querySelector('.toast-msg');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 2600);
  }

  // 1. 渲染顶部四维方法论卡片
  function renderDimensionsStrip() {
    const container = document.getElementById('dimensionsStrip');
    container.innerHTML = DATA.dimensions
      .map((dim, idx) => {
        const active = state.focusedDim === dim.id;
        return `
          <button
            type="button"
            class="dim-card ${active ? 'is-focused' : ''}"
            style="--dim-accent: ${dim.color};"
            data-dim="${dim.id}"
          >
            <div class="dim-card-head">
              <span class="dim-icon-box" style="background:${dim.softBg}; color:${dim.color};">
                ${DIM_ICONS[dim.id]}
              </span>
              <span class="dim-index">0${idx + 1} · ${dim.en}</span>
            </div>
            <h3 class="dim-title">${dim.label}</h3>
            <p class="dim-summary">${dim.summary}</p>
            <span class="dim-action-hint">
              ${active ? '已按此维度排序' : '点击按此维度排序'} →
            </span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.dim-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dimId = btn.dataset.dim;
        if (state.focusedDim === dimId) {
          state.focusedDim = null;
          state.sortBy = 'composite';
        } else {
          state.focusedDim = dimId;
          state.sortBy = dimId;
        }
        document.getElementById('sortSelect').value = state.sortBy;
        if (state.view !== 'atlas') switchView('atlas');
        renderDimensionsStrip();
        renderAtlas();
        document.getElementById('marketControlsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // 2. 渲染市场分类标签（明确突出 A 股主阵地 + 海外对照分组）
  function renderMarketControls() {
    const tabsEl = document.getElementById('marketTabs');
    const primaryMarkets = DATA.markets.filter((m) => m.group === 'primary');
    const secondaryMarkets = DATA.markets.filter((m) => m.group === 'secondary');

    const renderPill = (m) => {
      const count =
        m.id === 'all'
          ? DATA.industries.length
          : DATA.industries.filter((i) => i.market === m.id).length;
      const isActive = state.market === m.id;
      return `
        <button
          type="button"
          class="market-pill ${isActive ? 'is-active' : ''}"
          style="--pill-accent: ${m.accent};"
          data-market="${m.id}"
          role="tab"
          aria-selected="${isActive}"
        >
          <span class="market-pill-dot"></span>
          <span>${m.short}</span>
          <span class="market-pill-count">${count}</span>
        </button>
      `;
    };

    tabsEl.innerHTML = `
      ${primaryMarkets.map(renderPill).join('')}
      <span class="market-tabs-divider">海外对照</span>
      ${secondaryMarkets.map(renderPill).join('')}
    `;

    tabsEl.querySelectorAll('.market-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.market = btn.dataset.market;
        renderMarketControls();
        renderAtlas();
        if (state.view === 'matrix') renderMatrix();
      });
    });

    const currentMarket = getMarket(state.market);
    const subset =
      state.market === 'all'
        ? DATA.industries
        : DATA.industries.filter((i) => i.market === state.market);
    const policyTotal = subset.reduce((sum, i) => sum + i.policies.length, 0);
    const companyTotal = subset.reduce((sum, i) => sum + totalCompaniesCount(i), 0);
    const avg = (key) =>
      (subset.reduce((sum, item) => sum + item.scores[key], 0) / Math.max(subset.length, 1)).toFixed(1);

    const bannerEl = document.getElementById('marketBanner');
    bannerEl.innerHTML = `
      <div class="banner-copy">
        <div class="banner-title-row">
          <h2 class="banner-title">${currentMarket.name}</h2>
          <span class="banner-badge" style="background:${currentMarket.tint}; color:${currentMarket.accent};">
            ${subset.length} 个行业 · ${policyTotal} 份政策台账 · ${companyTotal} 家分层标的
          </span>
        </div>
        <p class="banner-tagline">${currentMarket.tagline}</p>
      </div>
      <div class="banner-stats">
        <div class="banner-stat">
          <span class="banner-stat-label">周期均值</span>
          <span class="banner-stat-val" style="color:var(--dim-cycle);">${avg('cycle')}</span>
        </div>
        <div class="banner-stat">
          <span class="banner-stat-label">格局均值</span>
          <span class="banner-stat-val" style="color:var(--dim-landscape);">${avg('landscape')}</span>
        </div>
        <div class="banner-stat">
          <span class="banner-stat-label">政策均值</span>
          <span class="banner-stat-val" style="color:var(--dim-policy);">${avg('policy')}</span>
        </div>
        <div class="banner-stat">
          <span class="banner-stat-label">轮动均值</span>
          <span class="banner-stat-val" style="color:var(--dim-rotation);">${avg('rotation')}</span>
        </div>
      </div>
    `;
  }

  // 3. 渲染视图一：分市场行业图谱（直接在卡片呈现政策锚点 + 头部/新锐速览 + 一键直达按钮）
  function renderAtlas() {
    const items = getFilteredIndustries();
    const metaEl = document.getElementById('resultMeta');
    const sortLabels = {
      composite: '综合研究性价比',
      cycle: '行业周期位置',
      landscape: '竞争格局壁垒',
      policy: '政府政策确定性',
      rotation: '当前板块轮动赔率'
    };
    metaEl.textContent = `当前展示 ${items.length} 个实证行业档案 · 按「${sortLabels[state.sortBy]}」排序 · 可直接点击卡片下方的「政策台账」或「头部与新锐」直达对应章节`;

    const gridEl = document.getElementById('industryGrid');
    if (!items.length) {
      gridEl.innerHTML = `
        <div class="empty-state">
          <h3>未找到匹配的行业、公司或政策文号</h3>
          <p>请清空搜索关键词，或切换到「全部全景」检索 18 个跨市场档案。</p>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = items
      .map((ind) => {
        const m = getMarket(ind.market);
        const isCompared = state.compareIds.includes(ind.id);
        const topPolicy = ind.policies[0];
        const leaderNames = ind.companies.leaders.map((c) => c.name.split('（')[0]).join('、');
        const challengerNames = ind.companies.challengers.map((c) => c.name.split('（')[0]).join('、');

        return `
          <article class="sector-card" data-open-id="${ind.id}" tabindex="0" role="button" aria-label="查看 ${ind.name} 实证档案">
            <div class="card-top-row">
              <div class="card-badges">
                <span class="market-chip" style="background:${m.tint}; color:${m.accent};">
                  ${m.short}
                </span>
                <span class="horizon-chip">${ind.horizonTag}</span>
              </div>
              <button
                type="button"
                class="card-compare-btn ${isCompared ? 'is-selected' : ''}"
                data-compare-id="${ind.id}"
                aria-pressed="${isCompared}"
              >
                ${isCompared ? UI_ICONS.check : UI_ICONS.plus}
                <span>${isCompared ? '已选对比' : '加入对比'}</span>
              </button>
            </div>

            <h3 class="card-title">${ind.name}</h3>
            <p class="card-en">${ind.enName}</p>
            <p class="card-thesis">${ind.thesis}</p>

            <div class="card-meters">
              ${renderMeter('行业周期', ind.scores.cycle, ind.cycleStage, 'var(--dim-cycle)')}
              ${renderMeter('竞争格局', ind.scores.landscape, ind.landscapeType, 'var(--dim-landscape)')}
              ${renderMeter('政府政策', ind.scores.policy, ind.policyTone, 'var(--dim-policy)')}
              ${renderMeter('板块轮动', ind.scores.rotation, ind.rotationPhase, 'var(--dim-rotation)')}
            </div>

            <div class="card-evidence-strip">
              <div class="evidence-row">
                <span class="evidence-label is-policy">政策实证</span>
                <span><strong class="evidence-value">${topPolicy.date}</strong> · ${topPolicy.docNo}</span>
              </div>
              <div class="evidence-row">
                <span class="evidence-label is-company">分层标的</span>
                <span class="ev-segs"><span class="ev-seg">头部：<strong class="evidence-value">${leaderNames}</strong></span><span class="ev-seg is-second">新锐：<strong class="evidence-value">${challengerNames}</strong></span></span>
              </div>
            </div>

            <div class="card-footer">
              <div class="card-quick-actions">
                <button type="button" class="quick-jump-btn" data-jump-id="${ind.id}" data-jump-tab="policies">
                  ${UI_ICONS.doc}
                  <span>政策台账</span>
                  <span class="qj-count">${ind.policies.length}</span>
                </button>
                <button type="button" class="quick-jump-btn" data-jump-id="${ind.id}" data-jump-tab="companies">
                  ${UI_ICONS.building}
                  <span>公司财报</span>
                  <span class="qj-count">${totalCompaniesCount(ind)}</span>
                </button>
              </div>
              <span class="card-open-cta">
                <span>进入研报</span>
                ${UI_ICONS.arrowRight}
              </span>
            </div>
          </article>
        `;
      })
      .join('');

    gridEl.querySelectorAll('.sector-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-compare-btn') || e.target.closest('.quick-jump-btn')) return;
        openDrawer(card.dataset.openId, 'overview');
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDrawer(card.dataset.openId, 'overview');
        }
      });
    });

    gridEl.querySelectorAll('.card-compare-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCompare(btn.dataset.compareId);
      });
    });

    gridEl.querySelectorAll('.quick-jump-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDrawer(btn.dataset.jumpId, btn.dataset.jumpTab);
      });
    });
  }

  function renderMeter(label, score, tag, color) {
    const pct = Math.min(100, Math.max(10, score * 10));
    return `
      <div class="meter-item">
        <div class="meter-head">
          <span class="meter-label">${label}</span>
          <span class="meter-score" style="color:${color};">${score.toFixed(1)}</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width:${pct}%; background:${color};"></div>
        </div>
        <span class="meter-tag">${tag}</span>
      </div>
    `;
  }

  // 4. 渲染视图二：周期 × 格局 交互矩阵（多方位零重叠求解）
  function renderMatrix() {
    const items =
      state.market === 'all'
        ? DATA.industries
        : DATA.industries.filter((i) => i.market === state.market);

    if (!items.find((i) => i.id === state.activeMatrixId) && items.length) {
      state.activeMatrixId = items[0].id;
    }

    const legendEl = document.getElementById('matrixLegend');
    legendEl.innerHTML = DATA.markets
      .filter((m) => m.id !== 'all')
      .map(
        (m) => `
          <span class="legend-item">
            <span class="legend-dot" style="background:${m.accent};"></span>
            <span>${m.short}</span>
          </span>
        `
      )
      .join('');

    const W = 1160;
    const H = 720;
    const pad = { top: 68, right: 80, bottom: 82, left: 96 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const mapX = (val) => pad.left + ((val - 12) / 80) * plotW;
    const mapY = (val) => pad.top + plotH - ((val - 48) / 50) * plotH;

    const measurePillWidth = (text) => {
      let units = 0;
      for (const ch of text) {
        units += /[\x00-\x7F]/.test(ch) ? 8.8 : 14.5;
      }
      return Math.ceil(units + 24);
    };

    const nodes = items.map((ind) => {
      const m = getMarket(ind.market);
      const cx = mapX(ind.cycleX);
      const cy = mapY(ind.landscapeY);
      const r = 10.5 + (ind.scores.policy - 5.5) * 2.2;
      const label = SHORT_LABELS[ind.id] || ind.name.slice(0, 7);
      const pillW = measurePillWidth(label);
      const pillH = 29;
      return {
        ind,
        m,
        cx,
        cy,
        r,
        label,
        pillW,
        pillH,
        lx: cx,
        ly: cy - r - 20
      };
    });

    const safeMinY = pad.top + 52;
    const safeMaxY = H - pad.bottom - 42;
    const densityOf = (node) =>
      nodes.reduce((acc, other) => {
        if (other === node) return acc;
        const d = Math.hypot(node.cx - other.cx, node.cy - other.cy);
        return acc + (d < 160 ? 160 - d : 0);
      }, 0);

    const order = [...nodes].sort((a, b) => densityOf(b) - densityOf(a));
    const placed = [];
    const angles = [
      -Math.PI / 2,
      -Math.PI / 4,
      (-3 * Math.PI) / 4,
      0,
      Math.PI,
      Math.PI / 4,
      (3 * Math.PI) / 4,
      Math.PI / 2,
      -Math.PI / 6,
      (-5 * Math.PI) / 6,
      Math.PI / 6,
      (5 * Math.PI) / 6
    ];
    const rings = [1, 1.8, 2.7, 3.7, 4.9, 6.2];

    for (const node of order) {
      let best = null;
      const minX = pad.left + node.pillW / 2 + 6;
      const maxX = W - pad.right - node.pillW / 2 - 6;

      for (const mult of rings) {
        const rx = node.r + node.pillW * 0.42 * mult + 10;
        const ry = node.r + node.pillH * 0.85 * mult + 10;
        for (const ang of angles) {
          const candX = Math.max(minX, Math.min(maxX, node.cx + Math.cos(ang) * rx));
          const candY = Math.max(safeMinY, Math.min(safeMaxY, node.cy + Math.sin(ang) * ry));

          let penalty = Math.hypot(candX - node.cx, candY - node.cy) * 0.9;
          for (const p of placed) {
            const ox = (node.pillW + p.pillW) / 2 + 10 - Math.abs(candX - p.lx);
            const oy = (node.pillH + p.pillH) / 2 + 8 - Math.abs(candY - p.ly);
            if (ox > 0 && oy > 0) penalty += 100000 + ox * oy * 10;
          }
          for (const b of nodes) {
            const ox = node.pillW / 2 + b.r + 6 - Math.abs(candX - b.cx);
            const oy = node.pillH / 2 + b.r + 6 - Math.abs(candY - b.cy);
            if (ox > 0 && oy > 0) penalty += b === node ? 6000 : 12000;
          }
          if (candY > node.cy + 8) penalty += 14;
          if (!best || penalty < best.penalty) best = { lx: candX, ly: candY, penalty };
        }
      }
      node.lx = best.lx;
      node.ly = best.ly;
      placed.push(node);
    }

    const midX = mapX(52);
    const midY = mapY(75);

    const svgHTML = `
      <svg class="matrix-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="周期位置与竞争格局跨市场定位图">
        <rect x="${pad.left}" y="${pad.top}" width="${midX - pad.left}" height="${midY - pad.top}" fill="#EDF6F3" opacity="0.52" rx="8"/>
        <rect x="${midX}" y="${pad.top}" width="${W - pad.right - midX}" height="${midY - pad.top}" fill="#EEF3F9" opacity="0.52" rx="8"/>
        <rect x="${pad.left}" y="${midY}" width="${midX - pad.left}" height="${H - pad.bottom - midY}" fill="#FAF3EE" opacity="0.45" rx="8"/>
        <rect x="${midX}" y="${midY}" width="${W - pad.right - midX}" height="${H - pad.bottom - midY}" fill="#F6F5F0" opacity="0.5" rx="8"/>

        <text x="${pad.left + 18}" y="${pad.top + 28}" font-size="15" font-weight="600" fill="#2B665A" opacity="0.78">高壁垒早期/拐点（高赔率潜伏区）</text>
        <text x="${W - pad.right - 18}" y="${pad.top + 28}" text-anchor="end" font-size="15" font-weight="600" fill="#2D5380" opacity="0.78">稳态寡头现金牛（长期复利压舱区）</text>
        <text x="${pad.left + 18}" y="${H - pad.bottom - 14}" font-size="15" font-weight="600" fill="#A05930" opacity="0.78">早期验证 / 出清博弈（高波动精选区）</text>
        <text x="${W - pad.right - 18}" y="${H - pad.bottom - 14}" text-anchor="end" font-size="15" font-weight="600" fill="#5D6C7D" opacity="0.78">成熟竞争分化（重估值择时区）</text>

        <line x1="${midX}" y1="${pad.top}" x2="${midX}" y2="${H - pad.bottom}" stroke="#161F29" stroke-opacity="0.14" stroke-dasharray="6 6" />
        <line x1="${pad.left}" y1="${midY}" x2="${W - pad.right}" y2="${midY}" stroke="#161F29" stroke-opacity="0.14" stroke-dasharray="6 6" />
        <line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" stroke="#161F29" stroke-opacity="0.24" stroke-width="1.5" />
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" stroke="#161F29" stroke-opacity="0.24" stroke-width="1.5" />

        <text x="${pad.left + 10}" y="${H - pad.bottom + 34}" font-size="14.5" fill="#5D6C7D">萌芽验证 / 出清拐点</text>
        <text x="${midX}" y="${H - pad.bottom + 34}" text-anchor="middle" font-size="15" font-weight="600" fill="#161F29">行业所处周期（资本开支与渗透阶段）→</text>
        <text x="${W - pad.right - 10}" y="${H - pad.bottom + 34}" text-anchor="end" font-size="14.5" fill="#5D6C7D">成熟现金牛再定价</text>

        <text x="${pad.left - 16}" y="${pad.top + 18}" text-anchor="end" font-size="14.5" fill="#5D6C7D">垄断</text>
        <text x="${pad.left - 16}" y="${midY + 5}" text-anchor="end" font-size="14.5" fill="#5D6C7D">集中</text>
        <text x="${pad.left - 16}" y="${H - pad.bottom - 8}" text-anchor="end" font-size="14.5" fill="#5D6C7D">分化</text>
        <text x="28" y="${pad.top + plotH / 2}" transform="rotate(-90 28 ${pad.top + plotH / 2})" text-anchor="middle" font-size="15" font-weight="600" fill="#161F29">竞争格局与定价权壁垒 →</text>

        <g class="matrix-leaders">
          ${nodes
            .map((n) => {
              const dist = Math.hypot(n.lx - n.cx, n.ly - n.cy);
              if (dist < n.r + 18) return '';
              return `<line x1="${n.cx}" y1="${n.cy}" x2="${n.lx}" y2="${n.ly}" stroke="${n.m.accent}" stroke-opacity="0.38" stroke-width="1.3" stroke-dasharray="3 3" />`;
            })
            .join('')}
        </g>

        <g class="matrix-bubbles">
          ${nodes
            .map((n) => {
              const isActive = n.ind.id === state.activeMatrixId;
              return `
                <g class="matrix-node matrix-bubble-node ${isActive ? 'is-active' : ''}" data-matrix-id="${n.ind.id}">
                  <circle class="node-ring" cx="${n.cx}" cy="${n.cy}" r="${n.r + 5}" fill="${n.m.accent}" fill-opacity="${isActive ? '0.24' : '0.1'}" />
                  <circle cx="${n.cx}" cy="${n.cy}" r="${n.r}" fill="${n.m.accent}" fill-opacity="0.88" stroke="#FFFFFF" stroke-width="${isActive ? '3' : '2'}" />
                </g>
              `;
            })
            .join('')}
        </g>

        <g class="matrix-labels">
          ${nodes
            .map((n) => {
              const isActive = n.ind.id === state.activeMatrixId;
              return `
                <g class="matrix-node matrix-label-node ${isActive ? 'is-active' : ''}" data-matrix-id="${n.ind.id}" tabindex="0" role="button" aria-label="${n.ind.name}">
                  <rect x="${n.lx - n.pillW / 2}" y="${n.ly - n.pillH / 2}" width="${n.pillW}" height="${n.pillH}" rx="14.5" fill="${isActive ? '#161F29' : '#FFFFFF'}" fill-opacity="0.97" stroke="${isActive ? '#161F29' : n.m.accent}" stroke-opacity="${isActive ? '1' : '0.42'}" stroke-width="1.3" />
                  <text x="${n.lx}" y="${n.ly + 5}" text-anchor="middle" font-size="14" font-weight="${isActive ? '600' : '500'}" fill="${isActive ? '#FFFFFF' : '#161F29'}">${n.label}</text>
                </g>
              `;
            })
            .join('')}
        </g>
      </svg>
    `;

    const canvasWrap = document.getElementById('matrixCanvasWrap');
    const quadDefs = [
      { key: 'tl', title: '高壁垒 · 早期/拐点', sub: '高赔率潜伏区', color: '#2B665A', bg: '#EDF6F3', test: (i) => i.cycleX < 52 && i.landscapeY >= 75 },
      { key: 'tr', title: '稳态寡头 · 现金牛', sub: '长期复利压舱区', color: '#2D5380', bg: '#EEF3F9', test: (i) => i.cycleX >= 52 && i.landscapeY >= 75 },
      { key: 'bl', title: '早期验证 · 出清博弈', sub: '高波动精选区', color: '#A05930', bg: '#FAF3EE', test: (i) => i.cycleX < 52 && i.landscapeY < 75 },
      { key: 'br', title: '成熟竞争 · 分化', sub: '重估值择时区', color: '#5D6C7D', bg: '#F4F3EE', test: (i) => i.cycleX >= 52 && i.landscapeY < 75 }
    ];
    const quadHTML = `
      <div class="matrix-mobile-quads">
        ${quadDefs
          .map((q) => {
            const list = items.filter(q.test).sort((a, b) => compositeScore(b) - compositeScore(a));
            return `
              <section class="mq-card" style="--mq-color:${q.color}; --mq-bg:${q.bg};">
                <header class="mq-head">
                  <div>
                    <h4>${q.title}</h4>
                    <p>${q.sub}</p>
                  </div>
                  <span class="mq-count">${list.length}</span>
                </header>
                ${
                  list.length
                    ? list
                        .map((ind) => {
                          const mk = getMarket(ind.market);
                          return `
                            <button type="button" class="mq-row" data-mq-open="${ind.id}">
                              <span class="mq-dot" style="background:${mk.accent};"></span>
                              <span class="mq-name">${SHORT_LABELS[ind.id] || ind.name}</span>
                              <span class="mq-score">${compositeScore(ind).toFixed(1)}</span>
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5.5L15.5 12L9 18.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            </button>
                          `;
                        })
                        .join('')
                    : `<p class="mq-empty">当前筛选下暂无行业</p>`
                }
              </section>
            `;
          })
          .join('')}
      </div>
    `;
    canvasWrap.innerHTML = `${svgHTML}${quadHTML}`;
    canvasWrap.querySelectorAll('[data-mq-open]').forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.mqOpen, 'companies'));
    });

    canvasWrap.querySelectorAll('.matrix-node').forEach((node) => {
      const id = node.dataset.matrixId;
      node.addEventListener('mouseenter', () => {
        state.activeMatrixId = id;
        updateMatrixHighlightAndInspector();
      });
      node.addEventListener('focus', () => {
        state.activeMatrixId = id;
        updateMatrixHighlightAndInspector();
      });
      node.addEventListener('click', () => openDrawer(id, 'overview'));
    });

    renderMatrixInspector();
  }

  function updateMatrixHighlightAndInspector() {
    document.querySelectorAll('.matrix-node').forEach((node) => {
      const active = node.dataset.matrixId === state.activeMatrixId;
      node.classList.toggle('is-active', active);
      const ind = getIndustry(node.dataset.matrixId);
      const m = getMarket(ind.market);
      const ring = node.querySelector('.node-ring');
      if (ring) ring.setAttribute('fill-opacity', active ? '0.24' : '0.1');
      const rect = node.querySelector('rect');
      const text = node.querySelector('text');
      if (rect && text) {
        rect.setAttribute('fill', active ? '#161F29' : '#FFFFFF');
        rect.setAttribute('stroke', active ? '#161F29' : m.accent);
        rect.setAttribute('stroke-opacity', active ? '1' : '0.42');
        text.setAttribute('fill', active ? '#FFFFFF' : '#161F29');
        text.setAttribute('font-weight', active ? '600' : '500');
      }
    });
    renderMatrixInspector();
  }

  function renderMatrixInspector() {
    const ind = getIndustry(state.activeMatrixId) || DATA.industries[0];
    const m = getMarket(ind.market);
    const leaders = ind.companies.leaders.map((c) => c.name.split('（')[0]).join('、');
    const challengers = ind.companies.challengers.map((c) => c.name.split('（')[0]).join('、');
    const el = document.getElementById('matrixInspector');
    el.innerHTML = `
      <div class="inspector-main">
        <div class="inspector-top">
          <span class="market-chip" style="background:${m.tint}; color:${m.accent};">${m.name}</span>
          <span class="horizon-chip">${ind.cycleStage} · ${ind.landscapeType}</span>
        </div>
        <h3 class="inspector-title">${ind.name}</h3>
        <p class="inspector-thesis">头部：<strong>${leaders}</strong> ｜ 新锐：<strong>${challengers}</strong> · ${ind.policies[0].docNo}</p>
      </div>
      <div class="inspector-scores">
        <button type="button" class="btn-outline" id="inspectorPolicyBtn">${UI_ICONS.doc}<span>看政策 (${ind.policies.length})</span></button>
        <button type="button" class="btn-primary" id="inspectorCompanyBtn">${UI_ICONS.building}<span>看头部与新锐</span></button>
      </div>
    `;
    document.getElementById('inspectorPolicyBtn').addEventListener('click', () => openDrawer(ind.id, 'policies'));
    document.getElementById('inspectorCompanyBtn').addEventListener('click', () => openDrawer(ind.id, 'companies'));
  }

  // 5. 渲染视图三：板块轮动时钟与宏观情景
  function renderRotation() {
    const selectorEl = document.getElementById('regimeSelector');
    selectorEl.innerHTML = DATA.rotationRegimes
      .map((reg, idx) => {
        const active = reg.id === state.activeRegimeId;
        return `
          <button type="button" class="regime-btn ${active ? 'is-active' : ''}" data-regime="${reg.id}">
            <div class="regime-btn-top">
              <span class="regime-prob">情景 0${idx + 1} · ${reg.probability}</span>
            </div>
            <h3 class="regime-btn-title">${reg.short}</h3>
          </button>
        `;
      })
      .join('');

    selectorEl.querySelectorAll('.regime-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeRegimeId = btn.dataset.regime;
        renderRotation();
      });
    });

    const reg = DATA.rotationRegimes.find((r) => r.id === state.activeRegimeId) || DATA.rotationRegimes[0];
    const detailEl = document.getElementById('regimeDetailBox');

    const renderLaneCards = (ids) =>
      ids
        .map((id) => {
          const ind = getIndustry(id);
          if (!ind) return '';
          const m = getMarket(ind.market);
          const leaders = ind.companies.leaders.slice(0, 2).map((c) => c.name.split('（')[0]).join('、');
          const challenger = ind.companies.challengers[0]?.name.split('（')[0] || '';
          return `
            <button type="button" class="lane-card" data-open-id="${ind.id}">
              <div class="lane-card-top">
                <span class="market-chip" style="background:${m.tint}; color:${m.accent};">${m.short}</span>
                <span style="font-size:14px; font-weight:600; color:var(--dim-rotation);">轮动 ${ind.scores.rotation.toFixed(1)}</span>
              </div>
              <h4 class="lane-card-name">${ind.name}</h4>
              <p class="lane-card-note">${ind.analysis.rotation}</p>
              <p style="margin:10px 0 0; font-size:14px; color:var(--brand); font-weight:600;">代表标的：<span style="white-space:nowrap;">${leaders}</span> · 新锐 <span style="white-space:nowrap;">${challenger} →</span></p>
            </button>
          `;
        })
        .join('');

    detailEl.innerHTML = `
      <div class="regime-overview">
        <div>
          <h3>${reg.name}</h3>
          <p>${reg.summary}</p>
        </div>
        <div class="regime-signals-card">
          <h4 class="regime-signals-title">
            <span style="color:var(--brand); display:inline-flex;">${UI_ICONS.signal}</span>
            <span>确认该情景正在兑现的政策与宏观信号</span>
          </h4>
          <ul class="regime-signals-list">
            ${reg.macroSignals.map((sig) => `<li>${sig}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="rotation-lanes">
        <div class="lane-col">
          <div class="lane-head">
            <span class="lane-badge" style="background:#EAF5F0; color:#1E6E52;">${UI_ICONS.leading}</span>
            <div>
              <h4 class="lane-title">领涨主线 · 资金首选</h4>
              <p class="lane-sub">政策与景气共振，承接第一波机构仓位</p>
            </div>
          </div>
          ${renderLaneCards(reg.leadingIds)}
        </div>

        <div class="lane-col">
          <div class="lane-head">
            <span class="lane-badge" style="background:#EDF3F8; color:#2B5B84;">${UI_ICONS.relay}</span>
            <div>
              <h4 class="lane-title">二阶接力 · 左侧潜伏</h4>
              <p class="lane-sub">待主线拥挤后承接外溢，具备更优赔率</p>
            </div>
          </div>
          ${renderLaneCards(reg.relayIds)}
        </div>

        <div class="lane-col">
          <div class="lane-head">
            <span class="lane-badge" style="background:#FDF4F3; color:#A63434;">${UI_ICONS.headwind}</span>
            <div>
              <h4 class="lane-title">逆风承压 · 警惕回撤</h4>
              <p class="lane-sub">该情景下折现率、地缘或拥挤度形成压制</p>
            </div>
          </div>
          ${renderLaneCards(reg.headwindIds)}
        </div>
      </div>
    `;

    detailEl.querySelectorAll('.lane-card').forEach((card) => {
      card.addEventListener('click', () => openDrawer(card.dataset.openId, 'companies'));
    });
  }

  // 6. 高清宽画布 4 轴雷达图（四字标签绝不裁切）
  function buildRadarSVG(industryList, colors, height = 220) {
    const w = Math.round(height * 1.48);
    const h = height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = h * 0.33;
    const axes = [
      { key: 'cycle', label: '行业周期', angle: -Math.PI / 2 },
      { key: 'landscape', label: '竞争格局', angle: 0 },
      { key: 'policy', label: '政府政策', angle: Math.PI / 2 },
      { key: 'rotation', label: '板块轮动', angle: Math.PI }
    ];

    const pointAt = (angle, ratio) => ({
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    });

    const rings = [0.25, 0.5, 0.75, 1.0]
      .map((r) => {
        const pts = axes.map((a) => {
          const p = pointAt(a.angle, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="#161F29" stroke-opacity="${r === 1 ? 0.16 : 0.08}" stroke-width="1.2" />`;
      })
      .join('');

    const spokes = axes
      .map((a) => {
        const p = pointAt(a.angle, 1);
        return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#161F29" stroke-opacity="0.12" stroke-width="1.2" />`;
      })
      .join('');

    const polygons = industryList
      .map((ind, idx) => {
        const color = colors[idx % colors.length];
        const pts = axes.map((a) => {
          const p = pointAt(a.angle, ind.scores[a.key] / 10);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        const dots = axes.map((a) => {
          const p = pointAt(a.angle, ind.scores[a.key] / 10);
          return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#FFFFFF" stroke-width="1.8" />`;
        }).join('');
        return `<polygon points="${pts}" fill="${color}" fill-opacity="0.17" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />${dots}`;
      })
      .join('');

    const labels = axes
      .map((a) => {
        const p = pointAt(a.angle, 1.2);
        let anchor = 'middle';
        let dx = 0;
        let dy = 5;
        if (a.key === 'landscape') { anchor = 'start'; dx = 5; }
        if (a.key === 'rotation') { anchor = 'end'; dx = -5; }
        if (a.key === 'cycle') dy = -2;
        if (a.key === 'policy') dy = 14;
        return `<text x="${(p.x + dx).toFixed(1)}" y="${(p.y + dy).toFixed(1)}" text-anchor="${anchor}" font-size="14.5" font-weight="600" fill="#435263">${a.label}</text>`;
      })
      .join('');

    return `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="max-width:100%; height:auto;" aria-label="四维评分雷达图">
        ${rings}
        ${spokes}
        ${polygons}
        ${labels}
      </svg>
    `;
  }

  // 7. 打开右侧四页签宽幅实证研报抽屉
  function openDrawer(id, tab = 'overview') {
    const ind = getIndustry(id);
    if (!ind) return;
    state.drawerId = id;
    state.drawerTab = tab;
    const m = getMarket(ind.market);

    document.getElementById('drawerMarketTag').innerHTML = `
      <span class="market-chip" style="background:${m.tint}; color:${m.accent};">${m.name}</span>
      <span style="margin-left:10px; font-size:15px; font-weight:600; color:var(--ink-secondary);">${ind.horizonTag}</span>
    `;
    updateDrawerCompareButton();
    renderDrawerTabs(ind);
    renderDrawerBody(ind);

    document.getElementById('drawerBackdrop').hidden = false;
    document.getElementById('dossierDrawer').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderDrawerTabs(ind) {
    const tabsBar = document.getElementById('drawerTabsBar');
    const tabs = [
      { id: 'overview', label: '四维实证', short: '概览', icon: UI_ICONS.radar, count: '4维' },
      { id: 'policies', label: '政策文件与新闻', short: '政策', icon: UI_ICONS.doc, count: `${ind.policies.length}条` },
      { id: 'companies', label: '头部 vs 潜力新公司', short: '公司', icon: UI_ICONS.building, count: `${totalCompaniesCount(ind)}家` },
      { id: 'risks', label: '硬伤证伪与指标', short: '风险', icon: UI_ICONS.alert, count: `${ind.risks.length + ind.indicators.length}项` }
    ];

    tabsBar.innerHTML = tabs
      .map((t) => {
        const active = state.drawerTab === t.id;
        return `
          <button
            type="button"
            class="drawer-tab ${active ? 'is-active' : ''}"
            data-drawer-tab="${t.id}"
            role="tab"
            aria-selected="${active}"
          >
            ${t.icon}
            <span class="tab-label-full">${t.label}</span>
            <span class="tab-label-short">${t.short}</span>
            <span class="drawer-tab-count">${t.count}</span>
          </button>
        `;
      })
      .join('');

    tabsBar.querySelectorAll('.drawer-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.drawerTab = btn.dataset.drawerTab;
        renderDrawerTabs(ind);
        renderDrawerBody(ind);
      });
    });

    const activeTabBtn = tabsBar.querySelector('.drawer-tab.is-active');
    if (activeTabBtn) {
      requestAnimationFrame(() => {
        activeTabBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    }
  }

  function renderDrawerBody(ind) {
    const m = getMarket(ind.market);
    const bodyEl = document.getElementById('drawerBody');

    const heroHeader = `
      <div class="drawer-hero">
        <h2 class="drawer-title" id="drawerTitle">${ind.name}</h2>
        <p class="drawer-en">${ind.enName}</p>
      </div>
    `;

    if (state.drawerTab === 'overview') {
      bodyEl.innerHTML = `
        ${heroHeader}

        <div class="anchors-grid">
          ${ind.dataAnchors
            .map(
              (a) => `
              <div class="anchor-card">
                <div class="anchor-label">${a.label}</div>
                <div class="anchor-val">${a.value}</div>
                <p class="anchor-note">${a.note}</p>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="drawer-profile-card">
          <div style="display:flex; justify-content:center;">
            ${buildRadarSVG([ind], [m.accent], 204)}
          </div>
          <div class="drawer-thesis-block">
            <h3>核心研究结论（综合性价比 ${compositeScore(ind).toFixed(1)} / 10）</h3>
            <p>${ind.thesis}</p>
            <div class="drawer-meta-grid">
              <div class="drawer-meta-pill"><span>行业周期</span><strong>${ind.cycleStage}</strong></div>
              <div class="drawer-meta-pill"><span>竞争格局</span><strong>${ind.landscapeType}</strong></div>
              <div class="drawer-meta-pill"><span>政策定调</span><strong>${ind.policyTone}</strong></div>
              <div class="drawer-meta-pill"><span>轮动相位</span><strong>${ind.rotationPhase}</strong></div>
            </div>
          </div>
        </div>

        <div class="drawer-dimensions">
          ${DATA.dimensions
            .map((dim) => {
              const score = ind.scores[dim.id];
              return `
                <section class="drawer-dim-card">
                  <div class="drawer-dim-head">
                    <div class="drawer-dim-title-wrap">
                      <span class="dim-icon-box" style="width:44px; height:44px; background:${dim.softBg}; color:${dim.color};">
                        ${DIM_ICONS[dim.id]}
                      </span>
                      <h3 class="drawer-dim-title">${dim.label}</h3>
                    </div>
                    <span class="drawer-dim-score" style="background:${dim.softBg}; color:${dim.color};">
                      ${score.toFixed(1)} / 10
                    </span>
                  </div>
                  <p class="drawer-dim-copy">${ind.analysis[dim.id]}</p>
                </section>
              `;
            })
            .join('')}
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:14px; justify-content:flex-end;">
          <button type="button" class="btn-outline" data-switch-tab="policies">${UI_ICONS.doc}<span>下一步：核查 ${ind.policies.length} 份具体政策文件 →</span></button>
          <button type="button" class="btn-primary" data-switch-tab="companies">${UI_ICONS.building}<span>查看头部与潜力新公司 (${totalCompaniesCount(ind)}家) →</span></button>
        </div>
      `;
    } else if (state.drawerTab === 'policies') {
      bodyEl.innerHTML = `
        ${heroHeader}

        <div class="policy-ledger-intro">
          <strong>实证说明：</strong>下方所有政策文件与产业报告均可直接点击跳转至官方原文检索库或权威全文报道，拒绝不可核验的死标签。
        </div>

        <div class="policy-ledger-list">
          ${ind.policies
            .map((p) => {
              const links = buildPolicyLinks(p, ind.market);
              return `
                <article class="policy-card">
                  <div class="policy-card-meta">
                    <span class="policy-date-pill">${p.date}</span>
                    <span class="policy-type-pill">${p.type}</span>
                    <span class="policy-authority">发文/主导机构：${p.authority}</span>
                  </div>
                  <h3 class="policy-title">${p.title}</h3>
                  <a
                    class="policy-doc-link"
                    href="${links.officialUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="点击直达官方政策原文检索"
                  >
                    <span>文件/依据：${p.docNo}</span>
                    ${UI_ICONS.extLink}
                  </a>
                  <p class="policy-clause">${p.keyPoints}</p>
                  <div class="policy-impact-box">
                    <strong>投资传导与落地判断：</strong>${p.impact}
                  </div>
                  <div class="policy-links-row">
                    <a class="ext-link-btn is-primary-link" href="${links.officialUrl}" target="_blank" rel="noopener noreferrer">
                      <span>${links.officialLabel}</span>
                      ${UI_ICONS.extLink}
                    </a>
                    <a class="ext-link-btn" href="${links.newsUrl}" target="_blank" rel="noopener noreferrer">
                      <span>${links.newsLabel}</span>
                      ${UI_ICONS.extLink}
                    </a>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>

        <div style="margin-top:28px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-primary" data-switch-tab="companies">${UI_ICONS.building}<span>继续查看本行业公司财报与个股深研 →</span></button>
        </div>
      `;
    } else if (state.drawerTab === 'companies') {
      const DEEP = window.COMPANY_DEEP_DATA || {};
      const allCompanies = [
        ...ind.companies.leaders.map((c) => ({ ...c, isLeader: true })),
        ...ind.companies.challengers.map((c) => ({ ...c, isLeader: false }))
      ];

      const renderCompanyCard = (c, isLeader) => {
        const deep = DEEP[c.ticker];
        const links = buildCompanyLinks(c);
        const anchorId = `comp-${c.ticker.replace(/[^a-zA-Z0-9]/g, '')}`;
        const signalHTML = deep
          ? `<span class="signal-badge is-${deep.signal.tone}">${deep.signal.label}</span>`
          : `<span class="signal-badge is-steady">${c.role}</span>`;

        const metricsHTML = deep
          ? `
            <div class="fin-metrics-grid">
              ${deep.metrics
                .map(
                  (mItem) => `
                  <div class="fin-metric-cell">
                    <div class="fin-metric-k">${mItem.k}</div>
                    <div class="fin-metric-v">${mItem.v}</div>
                    <div class="fin-metric-sub">${mItem.sub}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          `
          : '';

        const formatRich = (str) =>
          (str || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        const forensicText = formatRich(deep ? deep.forensic : c.whyTier);
        const catalystText = formatRich(deep ? deep.catalysts : c.catalyst);
        const riskText = formatRich(deep ? deep.redFlags : c.risk);

        return `
          <article class="company-card ${isLeader ? 'is-leader' : 'is-challenger'}" id="${anchorId}">
            <div class="company-card-top">
              <div class="company-name-wrap">
                <h4 class="company-name">${c.name}</h4>
                <span class="ticker-pill">${c.ticker}</span>
                <span class="tier-mini-tag ${isLeader ? 'is-leader' : 'is-challenger'}">${isLeader ? '头部压舱' : '潜力新锐'}</span>
              </div>
              ${signalHTML}
            </div>

            ${metricsHTML}

            <div class="forensic-section">
              <span>财报质量与生意真相（${c.role}）</span>
              <p>${forensicText}</p>
            </div>

            <div class="company-detail-grid">
              <div class="company-detail-box">
                <span>核心卡位与竞争壁垒</span>
                <p>${c.whyTier}</p>
              </div>
              <div class="company-detail-box">
                <span>未来 3–5 年核心盈利兑现路径</span>
                <p>${catalystText}</p>
              </div>
            </div>

            <div class="company-risk-box">
              ${UI_ICONS.alert}
              <div><strong>排雷清单与证伪红线：</strong>${riskText}</div>
            </div>

            <div class="company-ext-links">
              ${links
                .map(
                  (lk) => `
                  <a class="ext-link-btn ${lk.primary ? 'is-primary-link' : ''}" href="${lk.url}" target="_blank" rel="noopener noreferrer">
                    <span>${lk.label}</span>
                    ${UI_ICONS.extLink}
                  </a>
                `
                )
                .join('')}
            </div>
          </article>
        `;
      };

      bodyEl.innerHTML = `
        ${heroHeader}

        <section class="fin-overview-card">
          <div class="fin-overview-head">
            <h3>本行业核心标的 2025–2026 财报横向速览</h3>
            <span>点击任意标的直达下方深度拆解 · 右侧直达实时 F10</span>
          </div>
          <div class="fin-table-wrap">
            <table class="fin-table">
              <thead>
                <tr>
                  <th>公司 / 代码</th>
                  <th>定位</th>
                  <th>2025 营收 / 归母净利</th>
                  <th>2026 最新趋势 / 核心锚</th>
                  <th>毛利 / 状态</th>
                  <th>实时核查</th>
                </tr>
              </thead>
              <tbody>
                ${allCompanies
                  .map((c) => {
                    const deep = DEEP[c.ticker];
                    const links = buildCompanyLinks(c);
                    const anchorId = `comp-${c.ticker.replace(/[^a-zA-Z0-9]/g, '')}`;
                    const col25 = deep
                      ? `<strong>${deep.metrics[0].v}</strong><br/><span style="color:var(--ink-muted);">${deep.metrics[1].v} (${deep.metrics[1].sub.split('（')[0]})</span>`
                      : c.role;
                    const col26 = deep
                      ? `${deep.metrics[2].v}<br/><span style="color:var(--ink-muted);">${deep.metrics[2].sub}</span>`
                      : '见下方详析';
                    const colMargin = deep
                      ? `<span class="signal-badge is-${deep.signal.tone}" style="padding:3px 10px;">${deep.metrics[3].v}</span>`
                      : '-';
                    return `
                      <tr data-scroll-target="${anchorId}">
                        <td><strong>${c.name.split('（')[0]}</strong><br/><span style="color:var(--ink-muted); font-variant-numeric:tabular-nums;">${c.ticker}</span></td>
                        <td><span class="tier-mini-tag ${c.isLeader ? 'is-leader' : 'is-challenger'}">${c.isLeader ? '头部' : '新锐'}</span></td>
                        <td>${col25}</td>
                        <td>${col26}</td>
                        <td>${colMargin}</td>
                        <td>
                          <a class="ext-link-btn" style="padding:5px 12px;" href="${links[1] ? links[1].url : links[0].url}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">
                            <span>${links[1] ? links[1].label : links[0].label}</span>
                            ${UI_ICONS.extLink}
                          </a>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          <div class="fin-mobile-list">
            ${allCompanies
              .map((c) => {
                const deep = DEEP[c.ticker];
                const anchorId = `comp-${c.ticker.replace(/[^a-zA-Z0-9]/g, '')}`;
                return `
                  <button type="button" class="fin-mobile-row" data-scroll-target="${anchorId}">
                    <div class="fin-mobile-row-top">
                      <div class="fin-mobile-name">
                        <strong>${c.name.split('（')[0]}</strong>
                        <span>${c.ticker}</span>
                      </div>
                      <span class="tier-mini-tag ${c.isLeader ? 'is-leader' : 'is-challenger'}">${c.isLeader ? '头部' : '新锐'}</span>
                    </div>
                    ${
                      deep
                        ? `
                          <div class="fin-mobile-row-nums">
                            <div><span>2025 营收</span><strong>${deep.metrics[0].v}</strong><em>${deep.metrics[0].sub}</em></div>
                            <div><span>2025 归母净利</span><strong>${deep.metrics[1].v}</strong><em>${deep.metrics[1].sub.split('（')[0]}</em></div>
                            <div class="is-wide"><span>2026 最新动向</span><strong>${deep.metrics[2].v}</strong><em>${deep.metrics[2].sub}</em></div>
                          </div>
                          <div class="fin-mobile-row-foot">
                            <span class="signal-badge is-${deep.signal.tone}" style="padding:3px 10px;">${deep.signal.label}</span>
                            <span class="fin-mobile-jump">深研 ↓</span>
                          </div>
                        `
                        : `<div class="fin-mobile-row-foot"><span style="color:var(--ink-secondary);">${c.role}</span><span class="fin-mobile-jump">深研 ↓</span></div>`
                    }
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="company-group">
          <div class="company-group-head">
            <div>
              <div class="company-group-title">
                <span class="dim-icon-box" style="width:42px; height:42px; background:var(--brand-soft); color:var(--brand);">${UI_ICONS.building}</span>
                <h3>头部压舱标的深度拆解（${ind.companies.leaders.length} 家）</h3>
              </div>
            </div>
          </div>
          <div class="company-cards-stack">
            ${ind.companies.leaders.map((c) => renderCompanyCard(c, true)).join('')}
          </div>
        </section>

        <section class="company-group">
          <div class="company-group-head">
            <div>
              <div class="company-group-title">
                <span class="dim-icon-box" style="width:42px; height:42px; background:#FBF1EA; color:#B25C28;">${UI_ICONS.spark}</span>
                <h3>潜力破局新锐深度拆解（${ind.companies.challengers.length} 家）</h3>
              </div>
            </div>
          </div>
          <div class="company-cards-stack">
            ${ind.companies.challengers.map((c) => renderCompanyCard(c, false)).join('')}
          </div>
        </section>
      `;

      bodyEl.querySelectorAll('[data-scroll-target]').forEach((row) => {
        row.addEventListener('click', () => {
          const target = document.getElementById(row.dataset.scrollTarget);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } else {
      bodyEl.innerHTML = `
        ${heroHeader}

        <section class="risk-callout">
          <div class="risk-callout-head">
            ${UI_ICONS.alert}
            <h3>行业级硬伤、隐性成本与逻辑证伪条件</h3>
          </div>
          <ul class="risk-list">
            ${ind.risks.map((r) => `<li>${r}</li>`).join('')}
          </ul>
        </section>

        <section class="drawer-extra-section">
          <h3>未来 5–10 年可量化跟踪指标（拒绝拍脑袋）</h3>
          <ul class="indicator-list">
            ${ind.indicators
              .map(
                (item, idx) => `
                <li>
                  <span class="indicator-bullet">${idx + 1}</span>
                  <span>${item}</span>
                </li>
              `
              )
              .join('')}
          </ul>
        </section>

        <section class="drawer-extra-section">
          <h3>产业链重点细分研究环节</h3>
          <div class="segment-chips">
            ${ind.segments.map((seg) => `<span class="segment-chip">${seg}</span>`).join('')}
          </div>
        </section>
      `;
    }

    bodyEl.querySelectorAll('[data-switch-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.drawerTab = btn.dataset.switchTab;
        renderDrawerTabs(ind);
        renderDrawerBody(ind);
      });
    });

    bodyEl.scrollTop = 0;
  }

  function closeDrawer() {
    state.drawerId = null;
    document.getElementById('drawerBackdrop').hidden = true;
    document.getElementById('dossierDrawer').hidden = true;
    if (document.getElementById('compareModal').hidden) {
      document.body.style.overflow = '';
    }
  }

  function updateDrawerCompareButton() {
    const btn = document.getElementById('drawerCompareBtn');
    if (!state.drawerId) return;
    const selected = state.compareIds.includes(state.drawerId);
    btn.className = `btn-outline ${selected ? 'is-selected' : ''}`;
    btn.innerHTML = `${selected ? UI_ICONS.check : UI_ICONS.plus}<span>${selected ? '已在对比篮' : '加入横向对比'}</span>`;
  }

  // 8. 横向对比篮与弹窗（升级为包含真实政策文号 + 头部/新锐公司对照）
  function toggleCompare(id) {
    const idx = state.compareIds.indexOf(id);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast('最多同时横向对比 3 个行业，请先移除一个。');
        return;
      }
      state.compareIds.push(id);
    }
    syncCompareUI();
  }

  function syncCompareUI() {
    document.getElementById('compareCountBadge').textContent = `${state.compareIds.length}/3`;
    const mBadge = document.getElementById('mobileCompareBadge');
    if (mBadge) {
      mBadge.textContent = String(state.compareIds.length);
      mBadge.hidden = state.compareIds.length === 0;
    }
    renderAtlas();
    updateDrawerCompareButton();

    const dock = document.getElementById('compareDock');
    const dockItems = document.getElementById('compareDockItems');
    if (state.compareIds.length === 0) {
      dock.hidden = true;
      return;
    }
    dock.hidden = false;
    dockItems.innerHTML = state.compareIds
      .map((id) => {
        const ind = getIndustry(id);
        const m = getMarket(ind.market);
        return `
          <span class="dock-pill">
            <strong>${m.short}</strong>
            <span>${SHORT_LABELS[id] ? SHORT_LABELS[id].split('·')[1] : ind.name}</span>
            <button type="button" data-remove-compare="${id}" aria-label="移除 ${ind.name}">×</button>
          </span>
        `;
      })
      .join('');

    dockItems.querySelectorAll('[data-remove-compare]').forEach((btn) => {
      btn.addEventListener('click', () => toggleCompare(btn.dataset.removeCompare));
    });
  }

  function openCompareModal() {
    const modal = document.getElementById('compareModal');
    const backdrop = document.getElementById('compareModalBackdrop');
    const body = document.getElementById('compareModalBody');
    const palette = ['#0F6E6E', '#C26D3A', '#3F5D99'];

    if (state.compareIds.length === 0) {
      const presets = [
        {
          title: 'A股内部主线对比：电网储能 vs 光模块液冷 vs 核电矿产',
          desc: '横向权衡 A 股三大高确定性主线的政策文件、头部/新锐标的与轮动位置',
          ids: ['a-grid-storage', 'a-opt-liquid', 'a-resources-nuclear']
        },
        {
          title: '全球 AI 电力基建镜像：A股 vs 美股 vs 欧股',
          desc: '对比国内十五五电网储能、美股核电燃机（CEG/VRT）与欧洲电气巨头（施耐德）',
          ids: ['a-grid-storage', 'us-power-grid', 'eu-grid-defense']
        },
        {
          title: '半导体全链条镜像：A股设备算力 vs 日经材料 vs 台韩代工',
          desc: '看清国产替代弹性（北方华创/拓荆）与海外隐形垄断（东京电子/台积电）的格局差距',
          ids: ['a-semi-compute', 'jp-semi-robotics', 'twkr-semi-power']
        }
      ];

      body.innerHTML = `
        <div style="text-align:center; padding: 14px 0 30px;">
          <p style="font-size:16.5px; color:var(--ink-secondary); margin:0 0 26px;">
            尚未勾选行业卡片。可以在图谱中任选最多 3 个行业，或直接体验下方三组 A 股及全球镜像预设对比：
          </p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:20px; text-align:left;">
            ${presets
              .map(
                (p, i) => `
                <button type="button" class="lane-card" data-preset-idx="${i}" style="padding:26px;">
                  <h3 style="margin:0 0 10px; font-family:var(--font-serif); font-size:20px;">${p.title}</h3>
                  <p style="margin:0 0 16px; font-size:15px; color:var(--ink-secondary); line-height:1.68;">${p.desc}</p>
                  <span style="font-size:15px; font-weight:600; color:var(--brand);">一键加载此组对比 →</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-preset-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.compareIds = [...presets[Number(btn.dataset.presetIdx)].ids];
          syncCompareUI();
          openCompareModal();
        });
      });
    } else {
      const selected = state.compareIds.map(getIndustry).filter(Boolean);
      body.innerHTML = `
        <div class="compare-radar-wrap">
          ${buildRadarSVG(selected, palette, 260)}
          <div class="compare-legend-list">
            ${selected
              .map((ind, idx) => {
                const m = getMarket(ind.market);
                return `
                  <div class="compare-legend-row">
                    <span class="compare-swatch" style="background:${palette[idx]};"></span>
                    <div>
                      <div style="font-size:14px; color:var(--ink-muted);">${m.name} · 综合 ${compositeScore(ind).toFixed(1)}</div>
                      <div style="font-size:16px; font-weight:700; color:var(--ink-primary);">${ind.name}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="compare-mobile-stack">
          ${selected
            .map((ind, idx) => {
              const m = getMarket(ind.market);
              return `
                <article class="cms-card" style="--cms-color:${palette[idx]};">
                  <header class="cms-head">
                    <span class="cms-swatch"></span>
                    <div>
                      <p>${m.short} · 综合 ${compositeScore(ind).toFixed(1)}</p>
                      <h4>${ind.name}</h4>
                    </div>
                  </header>
                  <div class="cms-scores">
                    <div><span>周期</span><strong>${ind.scores.cycle.toFixed(1)}</strong></div>
                    <div><span>格局</span><strong>${ind.scores.landscape.toFixed(1)}</strong></div>
                    <div><span>政策</span><strong>${ind.scores.policy.toFixed(1)}</strong></div>
                    <div><span>轮动</span><strong>${ind.scores.rotation.toFixed(1)}</strong></div>
                  </div>
                  <div class="cms-block">
                    <span>核心政策</span>
                    ${ind.policies
                      .map((p) => {
                        const lk = buildPolicyLinks(p, ind.market);
                        return `<a href="${lk.officialUrl}" target="_blank" rel="noopener noreferrer">${p.date} · ${p.docNo} ↗</a>`;
                      })
                      .join('')}
                  </div>
                  <div class="cms-block">
                    <span>头部 / 新锐</span>
                    <p><strong>${ind.companies.leaders.map((c) => c.name.split('（')[0]).join('、')}</strong></p>
                    <p>${ind.companies.challengers.map((c) => c.name.split('（')[0]).join('、')}</p>
                  </div>
                  <div class="cms-block is-risk">
                    <span>硬伤与证伪</span>
                    ${ind.risks.map((r) => `<p>${r}</p>`).join('')}
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>

        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>对比维度</th>
                ${selected
                  .map((ind, idx) => {
                    const m = getMarket(ind.market);
                    return `
                      <th>
                        <span style="display:inline-block; width:11px; height:11px; border-radius:3px; background:${palette[idx]}; margin-right:8px;"></span>
                        ${m.short} · ${ind.name}
                      </th>
                    `;
                  })
                  .join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>核心政策文件</th>
                ${selected
                  .map(
                    (ind) =>
                      `<td>${ind.policies
                        .map((p) => {
                          const lk = buildPolicyLinks(p, ind.market);
                          return `<a href="${lk.officialUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--dim-landscape); font-weight:600; text-decoration:underline;"><strong>${p.date}</strong> ${p.docNo} ↗</a>`;
                        })
                        .join('<br/><br/>')}</td>`
                  )
                  .join('')}
              </tr>
              <tr>
                <th>头部压舱公司</th>
                ${selected
                  .map((ind) => `<td>${ind.companies.leaders.map((c) => `<strong>${c.name}</strong> (${c.ticker})`).join('<br/>')}</td>`)
                  .join('')}
              </tr>
              <tr>
                <th>潜力破局新锐</th>
                ${selected
                  .map((ind) => `<td>${ind.companies.challengers.map((c) => `<strong>${c.name}</strong> (${c.ticker})`).join('<br/>')}</td>`)
                  .join('')}
              </tr>
              <tr>
                <th>行业周期</th>
                ${selected
                  .map((ind) => `<td><strong style="color:var(--dim-cycle);">${ind.scores.cycle.toFixed(1)} · ${ind.cycleStage}</strong><br/>${ind.analysis.cycle}</td>`)
                  .join('')}
              </tr>
              <tr>
                <th>竞争格局</th>
                ${selected
                  .map((ind) => `<td><strong style="color:var(--dim-landscape);">${ind.scores.landscape.toFixed(1)} · ${ind.landscapeType}</strong><br/>${ind.analysis.landscape}</td>`)
                  .join('')}
              </tr>
              <tr>
                <th>硬伤与证伪</th>
                ${selected
                  .map((ind) => `<td style="background:#FDF7F6; color:#5B2222;">${ind.risks.map((r) => `• ${r}`).join('<br/><br/>')}</td>`)
                  .join('')}
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    backdrop.hidden = false;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCompareModal() {
    document.getElementById('compareModalBackdrop').hidden = true;
    document.getElementById('compareModal').hidden = true;
    if (document.getElementById('dossierDrawer').hidden) {
      document.body.style.overflow = '';
    }
  }

  function switchView(targetView, scrollTopOnMobile = false) {
    state.view = targetView;
    document.body.dataset.view = targetView;
    document.querySelectorAll('.view-tab').forEach((btn) => {
      const active = btn.dataset.view === targetView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.mobile-nav-item[data-mobile-view]').forEach((btn) => {
      const active = btn.dataset.mobileView === targetView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const marketSection = document.getElementById('marketControlsSection');
    marketSection.hidden = targetView === 'rotation';

    ['atlas', 'matrix', 'rotation'].forEach((v) => {
      const panel = document.getElementById(`view-${v}`);
      panel.hidden = v !== targetView;
      panel.classList.toggle('is-visible', v === targetView);
    });

    if (targetView === 'matrix') renderMatrix();
    if (targetView === 'rotation') renderRotation();
    if (scrollTopOnMobile && window.innerWidth <= 768) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function init() {
    document.body.dataset.view = 'atlas';
    const searchInputEl = document.getElementById('searchInput');
    const applyPlaceholder = () => {
      searchInputEl.placeholder =
        window.innerWidth <= 768
          ? '搜行业 / 公司 / 代码 / 文号'
          : '搜行业、公司、股票代码或政策文号（如：北方华创、942号、L3）';
    };
    applyPlaceholder();
    window.addEventListener('resize', applyPlaceholder);
    renderDimensionsStrip();
    renderMarketControls();
    renderAtlas();

    document.querySelectorAll('.view-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.querySelectorAll('.mobile-nav-item[data-mobile-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.mobileView, true));
    });

    const mobileCompareBtn = document.getElementById('mobileCompareNavBtn');
    if (mobileCompareBtn) {
      mobileCompareBtn.addEventListener('click', openCompareModal);
    }

    const mobileBackBtn = document.getElementById('mobileBackDrawerBtn');
    if (mobileBackBtn) {
      mobileBackBtn.addEventListener('click', closeDrawer);
    }

    document.getElementById('searchInput').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderAtlas();
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      state.focusedDim = ['cycle', 'landscape', 'policy', 'rotation'].includes(state.sortBy)
        ? state.sortBy
        : null;
      renderDimensionsStrip();
      renderAtlas();
    });

    document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
    document.getElementById('drawerCompareBtn').addEventListener('click', () => {
      if (state.drawerId) toggleCompare(state.drawerId);
    });

    document.getElementById('openCompareBtn').addEventListener('click', openCompareModal);
    document.getElementById('dockOpenCompareBtn').addEventListener('click', openCompareModal);
    document.getElementById('clearCompareBtn').addEventListener('click', () => {
      state.compareIds = [];
      syncCompareUI();
    });
    document.getElementById('closeCompareModalBtn').addEventListener('click', closeCompareModal);
    document.getElementById('compareModalBackdrop').addEventListener('click', closeCompareModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('compareModal').hidden) {
          closeCompareModal();
        } else if (!document.getElementById('dossierDrawer').hidden) {
          closeDrawer();
        }
      }
    });
  }

  init();
})();
