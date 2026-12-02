(() => {
  const FAVORITES_KEY = 'wb_grooming_favs_v1';
  const MOUNTAIN_KEY = 'wb_grooming_mtn_v1';

  const MAP_W = 3000;
  const MAP_H = 1466;
  const CROP_RATIO = 0.695; // top 69.5% of original 3000x2110 trail map

  const BAND_LABELS = {
    alpine: 'ALPINE · 高山雪区',
    'mid-mountain': 'MID-MOUNTAIN · 半山腰雪区',
    'lower-mountain': 'LOWER MOUNTAIN · 山脚雪区',
  };

  const BAND_ORDER = ['alpine', 'mid-mountain', 'lower-mountain'];
  const MOUNTAIN_ORDER = ['whistler', 'blackcomb'];

  /**
   * Convert full-image percentages (xPct: 0..100, yPct: 0..69.5) to Leaflet Simple CRS [y, x].
   */
  function pctToLatLng(xPct, yPct) {
    const x = (xPct / 100) * MAP_W;
    const y = ((CROP_RATIO * 100 - yPct) / (CROP_RATIO * 100)) * MAP_H;
    return [y, x];
  }

  // Calibrated grooming zone positions on wb-mountain.jpg
  const ZONE_POSITIONS = {
    '7th Heaven': { short: '7th Heaven', pos: pctToLatLng(27.5, 16.5) },
    'Glacier / Showcase T-bar': { short: 'Glacier', pos: pctToLatLng(17.5, 15.0) },
    'Crystal Ridge': { short: 'Crystal', pos: pctToLatLng(11.5, 26.5) },
    'Jersey Cream': { short: 'Jersey Cream', pos: pctToLatLng(24.5, 25.5) },
    'Excelerator / Catskinner / Blackcomb Gondola - Upper': {
      short: 'Excelerator',
      pos: pctToLatLng(29.0, 37.5),
    },
    'Excalibur / Blackcomb Gondola - Lower': {
      short: 'Lower Blackcomb',
      pos: pctToLatLng(34.0, 55.5),
    },
    Symphony: { short: 'Symphony', pos: pctToLatLng(62.5, 11.5) },
    Harmony: { short: 'Harmony', pos: pctToLatLng(64.0, 19.5) },
    'Peak / T-bar': { short: 'Peak / T-Bar', pos: pctToLatLng(76.5, 15.0) },
    'Emerald / Garbanzo / Village Gondola - Upper': {
      short: 'Emerald',
      pos: pctToLatLng(63.5, 28.5),
    },
    'Big Red / Garbanzo / Village Gondola - Upper': {
      short: 'Big Red',
      pos: pctToLatLng(73.5, 37.5),
    },
    'Fitzsimmons / Whistler Village Gondola - Lower': {
      short: 'Village Lower',
      pos: pctToLatLng(55.5, 51.5),
    },
    Creekside: { short: 'Creekside', pos: pctToLatLng(85.0, 57.0) },
  };

  // Calibrated major lift positions on wb-mountain.jpg (matched against /api/lifts)
  const LIFT_MARKERS = [
    { name: '7th Heaven Express', mtn: 'blackcomb', zone: '7th Heaven', pos: pctToLatLng(31.0, 20.0) },
    { name: 'Glacier Express', mtn: 'blackcomb', zone: 'Glacier / Showcase T-bar', pos: pctToLatLng(18.0, 19.0) },
    { name: 'Showcase T-Bar', mtn: 'blackcomb', zone: 'Glacier / Showcase T-bar', pos: pctToLatLng(17.0, 11.5) },
    { name: 'Crystal Ridge Express', mtn: 'blackcomb', zone: 'Crystal Ridge', pos: pctToLatLng(10.5, 24.5) },
    { name: 'Jersey Cream Express', mtn: 'blackcomb', zone: 'Jersey Cream', pos: pctToLatLng(22.0, 29.0) },
    { name: 'Catskinner Express', mtn: 'blackcomb', zone: 'Excelerator / Catskinner / Blackcomb Gondola - Upper', pos: pctToLatLng(25.5, 33.5) },
    { name: 'Excelerator Express', mtn: 'blackcomb', zone: 'Excelerator / Catskinner / Blackcomb Gondola - Upper', pos: pctToLatLng(28.5, 42.5) },
    { name: 'Blackcomb Gondola', mtn: 'blackcomb', zone: 'Excalibur / Blackcomb Gondola - Lower', pos: pctToLatLng(39.5, 58.0) },
    { name: 'Excalibur Gondola', mtn: 'blackcomb', zone: 'Excalibur / Blackcomb Gondola - Lower', pos: pctToLatLng(35.0, 59.0) },
    { name: 'PEAK 2 PEAK Gondola', mtn: 'all', zone: null, pos: pctToLatLng(43.5, 29.5) },
    { name: 'Symphony Express', mtn: 'whistler', zone: 'Symphony', pos: pctToLatLng(59.0, 13.0) },
    { name: 'Harmony 6 Express', mtn: 'whistler', zone: 'Harmony', pos: pctToLatLng(61.0, 22.5) },
    { name: 'Peak Express', mtn: 'whistler', zone: 'Peak / T-bar', pos: pctToLatLng(79.5, 10.0) },
    { name: 'T-Bars', mtn: 'whistler', zone: 'Peak / T-bar', pos: pctToLatLng(72.0, 16.5) },
    { name: 'Emerald 6 Express', mtn: 'whistler', zone: 'Emerald / Garbanzo / Village Gondola - Upper', pos: pctToLatLng(60.0, 28.0) },
    { name: 'Big Red Express', mtn: 'whistler', zone: 'Big Red / Garbanzo / Village Gondola - Upper', pos: pctToLatLng(74.5, 42.5) },
    { name: 'Garbanzo Express', mtn: 'whistler', zone: 'Big Red / Garbanzo / Village Gondola - Upper', pos: pctToLatLng(58.5, 36.5) },
    { name: 'Whistler Village Gondola', mtn: 'whistler', zone: 'Fitzsimmons / Whistler Village Gondola - Lower', pos: pctToLatLng(56.5, 47.0) },
    { name: 'Fitzsimmons Express', mtn: 'whistler', zone: 'Fitzsimmons / Whistler Village Gondola - Lower', pos: pctToLatLng(53.5, 56.0) },
    { name: 'Creekside Gondola', mtn: 'whistler', zone: 'Creekside', pos: pctToLatLng(87.5, 60.0) },
  ];

  const MOUNTAIN_BOUNDS = {
    all: [
      [0, 0],
      [MAP_H, MAP_W],
    ],
    blackcomb: [
      [80, 120],
      [MAP_H - 40, 1420],
    ],
    whistler: [
      [80, 1460],
      [MAP_H - 40, 2900],
    ],
  };

  const state = {
    raw: null,
    lifts: [],
    view: 'map', // map | list
    mountain: loadSavedMountain(),
    status: 'groomed', // groomed | new
    difficulty: 'all', // all | green | blue | black
    search: '',
    favoritesOnly: false,
    showLifts: true,
    favorites: loadFavorites(),
    collapsedZones: new Set(),
  };

  let map = null;
  let zonesLayer = null;
  let liftsLayer = null;
  let zoneLookup = new Map();

  const els = {
    syncMeta: document.getElementById('syncMeta'),
    mainContent: document.getElementById('mainContent'),
    mapView: document.getElementById('mapView'),
    summaryText: document.getElementById('summaryText'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    favToggleBtn: document.getElementById('favToggleBtn'),
    favCount: document.getElementById('favCount'),
    countAll: document.getElementById('count-all'),
    countWhistler: document.getElementById('count-whistler'),
    countBlackcomb: document.getElementById('count-blackcomb'),
    viewMapBtn: document.getElementById('viewMapBtn'),
    viewListBtn: document.getElementById('viewListBtn'),
    fitMapBtn: document.getElementById('fitMapBtn'),
    toggleLiftsBtn: document.getElementById('toggleLiftsBtn'),
    mapSheet: document.getElementById('mapSheet'),
    sheetGlyph: document.getElementById('sheetGlyph'),
    sheetName: document.getElementById('sheetName'),
    sheetZone: document.getElementById('sheetZone'),
    sheetBadges: document.getElementById('sheetBadges'),
    sheetRunsList: document.getElementById('sheetRunsList'),
    closeSheetBtn: document.getElementById('closeSheetBtn'),
  };

  function loadFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveFavorites() {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...state.favorites]));
    els.favCount.textContent = String(state.favorites.size);
  }

  function loadSavedMountain() {
    const saved = localStorage.getItem(MOUNTAIN_KEY);
    return ['all', 'whistler', 'blackcomb'].includes(saved) ? saved : 'all';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function renderDifficultyGlyph(diff) {
    if (diff === 'green') return '<span class="glyph glyph-green" title="绿道 Green"></span>';
    if (diff === 'blue') return '<span class="glyph glyph-blue" title="蓝道 Blue"></span>';
    if (diff === 'doubleblack') {
      return '<span class="glyph-doubleblack" title="双黑道 Double Black"><i></i><i></i></span>';
    }
    return '<span class="glyph glyph-black" title="黑道 Black"></span>';
  }

  function renderStatusBadge(run) {
    if (run.isGroomedToday && !run.isGroomedYesterday) {
      return '<span class="badge badge-new">NEW 今日新增</span>';
    }
    return '<span class="badge badge-groomed">GROOMED</span>';
  }

  function matchesFilters(run, zoneName) {
    if (!run.isGroomedToday) return false;
    if (state.favoritesOnly && !state.favorites.has(run.id)) return false;
    if (state.status === 'new' && run.isGroomedYesterday) return false;

    if (state.difficulty === 'green' && run.difficulty !== 'green') return false;
    if (state.difficulty === 'blue' && run.difficulty !== 'blue') return false;
    if (
      state.difficulty === 'black' &&
      run.difficulty !== 'black' &&
      run.difficulty !== 'doubleblack'
    ) {
      return false;
    }

    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      const hitRun = run.name.toLowerCase().includes(q);
      const hitZone = zoneName.toLowerCase().includes(q);
      if (!hitRun && !hitZone) return false;
    }

    return true;
  }

  function countGroomed(mountainKey) {
    if (!state.raw?.sections?.[mountainKey]) return 0;
    const bands = state.raw.sections[mountainKey];
    let total = 0;
    for (const band of Object.values(bands)) {
      for (const zone of band) {
        for (const run of zone.runs) {
          if (run.isGroomedToday) total += 1;
        }
      }
    }
    return total;
  }

  function updateHeaderCounts() {
    const w = countGroomed('whistler');
    const b = countGroomed('blackcomb');
    els.countWhistler.textContent = String(w);
    els.countBlackcomb.textContent = String(b);
    els.countAll.textContent = String(w + b);
  }

  function findLiftLiveStatus(liftName) {
    const target = norm(liftName);
    const exact = state.lifts.find((l) => norm(l.name) === target);
    if (exact) return exact;
    const partial = state.lifts.find(
      (l) => norm(l.name).includes(target.split(' ')[0]) && target.split(' ')[0].length > 3
    );
    return partial || { name: liftName, status: 'closed', waitTime: '' };
  }

  /* ===================== ILLUSTRATED MAP LOGIC ===================== */
  function initMap() {
    if (map || typeof L === 'undefined') return;

    const bounds = [
      [0, 0],
      [MAP_H, MAP_W],
    ];

    map = L.map('trailMap', {
      crs: L.CRS.Simple,
      minZoom: -2.2,
      maxZoom: 1.5,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      maxBounds: [
        [-250, -350],
        [MAP_H + 250, MAP_W + 350],
      ],
      maxBoundsViscosity: 0.85,
      attributionControl: false,
    });

    L.imageOverlay('/maps/wb-mountain.jpg', bounds).addTo(map);
    liftsLayer = L.layerGroup().addTo(map);
    zonesLayer = L.layerGroup().addTo(map);

    fitMountainBounds(false);

    map.on('click', () => {
      closeSheet();
    });
  }

  function fitMountainBounds(animate = true) {
    if (!map) return;
    const b = MOUNTAIN_BOUNDS[state.mountain] || MOUNTAIN_BOUNDS.all;
    map.fitBounds(b, { padding: [12, 12], animate });
  }

  function openZoneSheet(zoneInfo) {
    const mtnLabel = zoneInfo.mountain === 'whistler' ? 'Whistler' : 'Blackcomb';
    const hasNew = zoneInfo.runs.some((r) => !r.isGroomedYesterday);

    els.sheetGlyph.innerHTML = '<span class="leg-dot leg-groom" style="width:12px;height:12px"></span>';
    els.sheetName.textContent = zoneInfo.shortName || zoneInfo.zoneName;
    els.sheetZone.textContent = `${mtnLabel} · ${zoneInfo.zoneName}`;

    const badges = [`<span class="badge badge-groomed">${zoneInfo.runs.length} 条今日压雪</span>`];
    if (hasNew) badges.push('<span class="badge badge-new">含今日新增</span>');
    els.sheetBadges.innerHTML = badges.join('');

    renderSheetRunsList(zoneInfo.runs);
    els.mapSheet.hidden = false;
  }

  function openLiftSheet(liftDef, liveLift) {
    const statusMap = {
      open: { text: '开放 OPEN', cls: 'badge-open' },
      hold: { text: '暂停 HOLD', cls: 'badge-new' },
      scheduled: { text: '计划开放', cls: 'badge-new' },
      closed: { text: '关闭 CLOSED', cls: 'badge-closed' },
    };
    const st = statusMap[liveLift.status] || statusMap.closed;
    const mtnLabel =
      liftDef.mtn === 'whistler'
        ? 'Whistler Mountain'
        : liftDef.mtn === 'blackcomb'
          ? 'Blackcomb Mountain'
          : 'Whistler ↔ Blackcomb';

    els.sheetGlyph.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8B1D3B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l16-10"/><circle cx="12" cy="12" r="2"/><path d="M12 14v5"/><rect x="8" y="19" width="8" height="3" rx="1"/></svg>';
    els.sheetName.textContent = liftDef.name;
    els.sheetZone.textContent = mtnLabel;

    const badges = [`<span class="badge ${st.cls}">缆车 · ${st.text}</span>`];
    if (liveLift.waitTime) {
      badges.push(`<span class="badge badge-groomed">排队 ${escapeHtml(liveLift.waitTime)}</span>`);
    }
    els.sheetBadges.innerHTML = badges.join('');

    const zoneInfo = liftDef.zone ? zoneLookup.get(liftDef.zone) : null;
    if (zoneInfo && zoneInfo.runs.length > 0) {
      renderSheetRunsList(zoneInfo.runs);
    } else {
      els.sheetRunsList.innerHTML =
        '<div class="sheet-run-item" style="color:var(--ink-muted);font-weight:500;">该缆车区域当前筛选条件下无压雪雪道</div>';
    }
    els.mapSheet.hidden = false;
  }

  function renderSheetRunsList(runs) {
    els.sheetRunsList.innerHTML = runs
      .map((run) => {
        const isFav = state.favorites.has(run.id);
        return `
          <div class="sheet-run-item">
            <div class="run-left">
              <span class="run-glyph-box">${renderDifficultyGlyph(run.difficulty)}</span>
              <span>${escapeHtml(run.name)}</span>
            </div>
            <div class="run-right">
              ${renderStatusBadge(run)}
              <button class="star-btn ${isFav ? 'is-fav' : ''}" type="button" data-sheet-fav-id="${run.id}" aria-label="收藏 ${escapeHtml(run.name)}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function closeSheet() {
    els.mapSheet.hidden = true;
  }

  function renderMapMarkers() {
    if (!map || !state.raw) return { activeZones: 0, totalRuns: 0 };
    zonesLayer.clearLayers();
    liftsLayer.clearLayers();
    zoneLookup.clear();

    const mountains =
      state.mountain === 'all' ? MOUNTAIN_ORDER : [state.mountain];

    let activeZones = 0;
    let totalRuns = 0;

    for (const mtn of mountains) {
      const mtnData = state.raw.sections[mtn];
      if (!mtnData) continue;
      for (const bandKey of BAND_ORDER) {
        for (const zone of mtnData[bandKey] || []) {
          const matchedRuns = zone.runs.filter((r) => matchesFilters(r, zone.zoneName));
          if (matchedRuns.length === 0) continue;

          const posMeta = ZONE_POSITIONS[zone.zoneName];
          const info = {
            mountain: mtn,
            band: bandKey,
            zoneName: zone.zoneName,
            shortName: posMeta ? posMeta.short : zone.zoneName,
            pos: posMeta ? posMeta.pos : null,
            runs: matchedRuns,
          };
          zoneLookup.set(zone.zoneName, info);
          totalRuns += matchedRuns.length;

          if (!posMeta) continue;
          activeZones += 1;

          const hasNew = matchedRuns.some((r) => !r.isGroomedYesterday);
          const icon = L.divIcon({
            className: 'zone-bubble-wrap',
            html: `<div class="zone-bubble ${hasNew ? 'has-new' : ''}">
              <span>${escapeHtml(posMeta.short)}</span>
              <span class="zone-bubble-count">${matchedRuns.length}</span>
            </div>`,
            iconSize: [0, 0],
          });

          const marker = L.marker(posMeta.pos, { icon, zIndexOffset: 200 }).addTo(zonesLayer);
          marker.on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            openZoneSheet(info);
          });
        }
      }
    }

    // Render Live Lift Pins
    if (state.showLifts) {
      for (const liftDef of LIFT_MARKERS) {
        if (
          state.mountain !== 'all' &&
          liftDef.mtn !== 'all' &&
          liftDef.mtn !== state.mountain
        ) {
          continue;
        }
        const live = findLiftLiveStatus(liftDef.name);
        let symbol = '&times;';
        if (live.status === 'open') symbol = live.waitTime ? escapeHtml(live.waitTime) : '&#10003;';
        else if (live.status === 'scheduled' || live.status === 'hold') symbol = '&#9200;';

        const icon = L.divIcon({
          className: 'lift-pin-wrap',
          html: `<div class="lift-pin is-${live.status}" title="${escapeHtml(liftDef.name)}">${symbol}</div>`,
          iconSize: [0, 0],
        });

        const m = L.marker(liftDef.pos, { icon, zIndexOffset: 100 }).addTo(liftsLayer);
        m.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          openLiftSheet(liftDef, live);
        });
      }
    }

    return { activeZones, totalRuns };
  }

  function focusZoneOnMap(zoneName) {
    const info = zoneLookup.get(zoneName);
    setView('map');
    if (info && info.pos && map) {
      setTimeout(() => {
        map.invalidateSize();
        map.setView(info.pos, 0, { animate: true });
        openZoneSheet(info);
      }, 60);
    }
  }

  /* ===================== LIST LOGIC ===================== */
  function renderList() {
    if (!state.raw) return { totalMatchedRuns: 0 };

    const mountains =
      state.mountain === 'all' ? MOUNTAIN_ORDER : [state.mountain];

    let totalMatchedRuns = 0;
    const htmlParts = [];

    for (const mtn of mountains) {
      const mtnData = state.raw.sections[mtn];
      if (!mtnData) continue;

      const bandHtml = [];
      let mtnMatchedCount = 0;

      for (const bandKey of BAND_ORDER) {
        const zones = mtnData[bandKey];
        if (!zones || zones.length === 0) continue;

        const zoneCards = [];
        for (const zone of zones) {
          const matchedRuns = zone.runs.filter((r) => matchesFilters(r, zone.zoneName));
          if (matchedRuns.length === 0) continue;

          mtnMatchedCount += matchedRuns.length;
          totalMatchedRuns += matchedRuns.length;
          const zoneGroomedCount = zone.runs.filter((r) => r.isGroomedToday).length;
          const ratio = zone.runs.length
            ? Math.round((zoneGroomedCount / zone.runs.length) * 100)
            : 0;

          const zoneKey = `${mtn}:${bandKey}:${zone.zoneId}`;
          const isCollapsed = state.collapsedZones.has(zoneKey);

          const runsHtml = matchedRuns
            .map((run) => {
              const isFav = state.favorites.has(run.id);
              const hasPos = Boolean(ZONE_POSITIONS[zone.zoneName]);
              return `
                <li class="run-row">
                  <div class="run-left">
                    <div class="run-glyph-box">${renderDifficultyGlyph(run.difficulty)}</div>
                    <span class="run-name">${escapeHtml(run.name)}</span>
                  </div>
                  <div class="run-right">
                    ${renderStatusBadge(run)}
                    ${
                      hasPos
                        ? `<button class="pin-btn" type="button" data-map-zone="${escapeHtml(zone.zoneName)}" title="在手绘图上查看" aria-label="在地图上查看 ${escapeHtml(run.name)}">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                              <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                          </button>`
                        : ''
                    }
                    <button class="star-btn ${isFav ? 'is-fav' : ''}" type="button" data-fav-id="${run.id}" aria-label="收藏 ${escapeHtml(run.name)}" aria-pressed="${isFav}">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                      </svg>
                    </button>
                  </div>
                </li>
              `;
            })
            .join('');

          zoneCards.push(`
            <article class="zone-card ${isCollapsed ? 'is-collapsed' : ''}" data-zone-key="${zoneKey}">
              <button class="zone-header" type="button" aria-expanded="${!isCollapsed}">
                <div class="zone-top">
                  <span class="zone-name">${escapeHtml(zone.zoneName)}</span>
                  <span class="zone-stats">
                    <span>${matchedRuns.length} 条</span>
                    <svg class="zone-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </span>
                </div>
                <div class="corduroy-bar" title="该区域压雪比例 ${zoneGroomedCount}/${zone.runs.length}">
                  <div class="corduroy-fill" style="width: ${ratio}%"></div>
                </div>
              </button>
              <ul class="run-list">${runsHtml}</ul>
            </article>
          `);
        }

        if (zoneCards.length > 0) {
          bandHtml.push(`
            <div class="band-section">
              <div class="band-label">
                <span>${BAND_LABELS[bandKey] || bandKey}</span>
              </div>
              ${zoneCards.join('')}
            </div>
          `);
        }
      }

      if (bandHtml.length > 0) {
        const mtnTitle = mtn === 'whistler' ? 'Whistler Mountain' : 'Blackcomb Mountain';
        htmlParts.push(`
          <section class="mountain-group">
            <div class="mountain-heading">
              <h2>${mtnTitle}</h2>
              <span>${mtnMatchedCount} 条压雪</span>
            </div>
            ${bandHtml.join('')}
          </section>
        `);
      }
    }

    if (htmlParts.length === 0) {
      els.mainContent.innerHTML = `
        <div class="empty-state">
          <h3>没有找到符合条件的压雪雪道</h3>
          <p>试试清除搜索、难度或收藏筛选条件。</p>
          <button id="resetFiltersBtn" class="reset-btn" type="button">重置筛选</button>
        </div>
      `;
      document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
    } else {
      els.mainContent.innerHTML = htmlParts.join('');
    }

    return { totalMatchedRuns };
  }

  function renderAll(refitBounds = false) {
    if (!state.raw) return;
    updateHeaderCounts();
    els.favCount.textContent = String(state.favorites.size);

    const mapStats = renderMapMarkers();
    const listStats = renderList();
    if (refitBounds) fitMountainBounds(true);

    if (state.view === 'map') {
      const openLifts = state.lifts.filter((l) => l.status === 'open').length;
      els.summaryText.textContent = `${mapStats.activeZones} 区 · ${mapStats.totalRuns} 条压雪 · ${openLifts} 缆车开`;
    } else {
      els.summaryText.textContent = `共 ${listStats.totalMatchedRuns} 条压雪雪道`;
    }
  }

  function setView(nextView) {
    state.view = nextView;
    const isMap = nextView === 'map';
    document.body.classList.toggle('view-map', isMap);
    els.mapView.hidden = !isMap;
    els.mainContent.hidden = isMap;
    els.viewMapBtn.classList.toggle('is-active', isMap);
    els.viewMapBtn.setAttribute('aria-selected', String(isMap));
    els.viewListBtn.classList.toggle('is-active', !isMap);
    els.viewListBtn.setAttribute('aria-selected', String(!isMap));

    if (isMap && map) {
      setTimeout(() => map.invalidateSize(), 40);
    }
    renderAll(false);
  }

  function resetFilters() {
    state.status = 'groomed';
    state.difficulty = 'all';
    state.search = '';
    state.favoritesOnly = false;
    els.searchInput.value = '';
    els.clearSearchBtn.hidden = true;
    els.favToggleBtn.setAttribute('aria-pressed', 'false');
    syncFilterButtons();
    renderAll(true);
  }

  function syncFilterButtons() {
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      const active = btn.dataset.mountain === state.mountain;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-status]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.status === state.status);
    });
    document.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.diff === state.difficulty);
    });
  }

  async function fetchData(force = false) {
    els.refreshBtn.classList.add('is-spinning');
    try {
      const qs = force ? '?refresh=1' : '';
      const [groomRes, liftsRes] = await Promise.all([
        fetch(`/api/grooming${qs}`),
        fetch(`/api/lifts${qs}`),
      ]);

      if (!groomRes.ok) throw new Error(`HTTP ${groomRes.status}`);
      state.raw = await groomRes.json();

      if (liftsRes.ok) {
        const liftsPayload = await liftsRes.json();
        state.lifts = Array.isArray(liftsPayload.lifts) ? liftsPayload.lifts : [];
      }

      initMap();

      const sourceTag =
        state.raw.source === 'fallback'
          ? '离线快照'
          : state.raw.source === 'stale-cache'
            ? '缓存'
            : '实时';
      const cleanLabel = (state.raw.updatedLabel || '').replace(/^Provided by\s+/i, '');
      els.syncMeta.textContent = `${cleanLabel} · ${sourceTag}`;

      renderAll(false);
    } catch (err) {
      els.syncMeta.textContent = `同步失败: ${err.message}`;
    } finally {
      els.refreshBtn.classList.remove('is-spinning');
    }
  }

  // Event Listeners
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mountain = btn.dataset.mountain;
      localStorage.setItem(MOUNTAIN_KEY, state.mountain);
      syncFilterButtons();
      closeSheet();
      renderAll(true);
    });
  });

  document.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.status = btn.dataset.status;
      syncFilterButtons();
      closeSheet();
      renderAll(false);
    });
  });

  document.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.difficulty = btn.dataset.diff;
      syncFilterButtons();
      closeSheet();
      renderAll(false);
    });
  });

  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    els.clearSearchBtn.hidden = !state.search;
    renderAll(false);
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.search = '';
    els.searchInput.value = '';
    els.clearSearchBtn.hidden = true;
    els.searchInput.focus();
    renderAll(false);
  });

  els.favToggleBtn.addEventListener('click', () => {
    state.favoritesOnly = !state.favoritesOnly;
    els.favToggleBtn.setAttribute('aria-pressed', String(state.favoritesOnly));
    renderAll(false);
  });

  els.toggleLiftsBtn.addEventListener('click', () => {
    state.showLifts = !state.showLifts;
    els.toggleLiftsBtn.classList.toggle('is-active', state.showLifts);
    els.toggleLiftsBtn.setAttribute('aria-pressed', String(state.showLifts));
    renderAll(false);
  });

  els.refreshBtn.addEventListener('click', () => fetchData(true));
  els.viewMapBtn.addEventListener('click', () => setView('map'));
  els.viewListBtn.addEventListener('click', () => setView('list'));
  els.fitMapBtn.addEventListener('click', () => fitMountainBounds(true));
  els.closeSheetBtn.addEventListener('click', closeSheet);

  els.sheetRunsList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sheet-fav-id]');
    if (!btn) return;
    const id = Number(btn.dataset.sheetFavId);
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
    } else {
      state.favorites.add(id);
    }
    saveFavorites();
    btn.classList.toggle('is-fav', state.favorites.has(id));
    renderAll(false);
  });

  els.mainContent.addEventListener('click', (e) => {
    const mapBtn = e.target.closest('[data-map-zone]');
    if (mapBtn) {
      focusZoneOnMap(mapBtn.dataset.mapZone);
      return;
    }

    const starBtn = e.target.closest('[data-fav-id]');
    if (starBtn) {
      const id = Number(starBtn.dataset.favId);
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
      } else {
        state.favorites.add(id);
      }
      saveFavorites();
      renderAll(false);
      return;
    }

    const zoneHeader = e.target.closest('.zone-header');
    if (zoneHeader) {
      const card = zoneHeader.closest('.zone-card');
      const key = card?.dataset.zoneKey;
      if (!key) return;
      if (state.collapsedZones.has(key)) {
        state.collapsedZones.delete(key);
      } else {
        state.collapsedZones.add(key);
      }
      card.classList.toggle('is-collapsed');
      zoneHeader.setAttribute('aria-expanded', String(!card.classList.contains('is-collapsed')));
    }
  });

  syncFilterButtons();
  fetchData(false);
})();
