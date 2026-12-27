// RAW_DATA loaded from data_v6.js

    // ─── CONFIG ───────────────────────────────────────────────
    const CATEGORIES = [
      { id: 'Art', color: '#e46a6a', label: 'Art' },
      { id: 'Business', color: '#ff9f1c', label: 'Business' },
      { id: 'Criminal', color: '#555555', label: 'Criminal' },
      { id: 'Entertainment', color: '#ff006e', label: 'Entertainment' },
      { id: 'Literature', color: '#4a7c5a', label: 'Literature' },
      { id: 'Medical', color: '#2ec4b6', label: 'Medical' },
      { id: 'Military', color: '#990000', label: 'Military' },
      { id: 'Others', color: '#888888', label: 'Others' },
      { id: 'Philosophy', color: '#8b5cf6', label: 'Philosophy' },
      { id: 'Political', color: '#5b1a99', label: 'Political' },
      { id: 'Religious', color: '#8d6e63', label: 'Religious' },
      { id: 'Science', color: '#247ba0', label: 'Science' },
      { id: 'Sport', color: '#55a630', label: 'Sport' },
    ];

    const COLOR_MAP = {};
    CATEGORIES.forEach(c => COLOR_MAP[c.id] = c.color);

    const BAR_H = 18;
    const BAR_GAP = 3;
    const LANE_H = BAR_H + BAR_GAP;
    const AXIS_H = 36;
    const SECTION_LABEL_W = 80;
    const MIN_YEAR = -1810;
    const MAX_YEAR = 2030;
    const TOTAL_YEARS = MAX_YEAR - MIN_YEAR;
    const TOP_PAD = 28;
    const BOTTOM_PAD = 20;
    const SECTION_GAP = 24; // gap around axis

    // ─── STATE ───────────────────────────────────────────────
    let activeCategories = new Set(CATEGORIES.map(c => c.id));
    let activeNationalities = new Set(); // empty = show all nationalities
    let showVietnamese = true;
    let showWorld = true;
    let showImagesOnly = false;
    let showFeaturedOnly = false;
    const FEATURED_TITLES = new Set([
      'Hồ Chí Minh', 'Adolf Hitler', 'Mao Trạch Đông', 'Sigmund Freud', 
      'Albert Einstein', 'Lionel Messi', 'Chu Nguyên Chương', 'Joseph Stalin', 
      'J. Robert Oppenheimer', 'Immanuel Kant', 'Aristotle', 'Napoleon Bonaparte',
      'Phan Châu Trinh', 'Lê Thái Tổ', 'Khổng Tử', 'Thích-ca Mâu-ni',
      'Isaac Newton', 'Tư Mã Thiên', 'Zarathustra', 'Võ Nguyên Giáp', 
      'Julius Caesar', 'Thiên hoàng Minh Trị', 'Yuri Gagarin',
      'Kawabata Yasunari', 'Milan Kundera', 'Trần Hưng Đạo', 'Galileo Galilei',
      'Simone de Beauvoir', 'Michel Foucault', 'Trần Đức Thảo', 'Friedrich Nietzsche',
      'Jean-Paul Sartre', 'Magnus Carlsen', 'Patrice Lumumba', 'Vladimir Lenin',
      'Leonardo da Vinci', 'Nikola Tesla', 'Thành Cát Tư Hãn', 'Alexander Đại Đế',
      'Trịnh Công Sơn', 'Marie Curie', 'Nelson Mandela'
    ]);
    let searchQuery = '';
    let currentThemeFilter = null;
    let hoveredPerson = null;
    let selectedPerson = null;

    // Viewport: origin = world coordinate of left edge, scale = px per year
    let vpX = MIN_YEAR;  // world year at left
    let vpY = 0;         // vertical scroll offset in px (positive = down)
    let vpScale = 0;     // px per year (set on init)
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartVpX = 0;
    let dragStartVpY = 0;

    // ─── PRECOMPUTE ───────────────────────────────────────────
    // Normalize colors: use category color for known tags, fallback to stored color
    const CURRENT_YEAR = 2026;

    // ─── MULTI-TAG OVERRIDES ──────────────────────────────────────────────────────
    // Tag IDs: 1=Art 2=Business 3=Criminal 4=Literature 5=Medical
    //          6=Military 7=Others 8=Philosophy 9=Political 10=Religious 11=Science 12=Sport
        const stripAll = s => s ? s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase() : "";

    const people = RAW_DATA.map(p => {
      const cat = CATEGORIES.find(c => c.id === p.primary_tag);
      const color = cat ? cat.color : (p.color || '#888888');
      // If born >= 1900 and died is within 2 years of born, treat as still alive
      const died = (p.born >= 1900 && p.died - p.born <= 2) ? CURRENT_YEAR : p.died;
      const duration = died - p.born;
      // Use multi-tag override if available, otherwise fall back to single primary tag
      const tags = (p.tags && p.tags.length > 0) ? p.tags : [p.primary_tag];

      let nationality = p.nationality;
      let position = p.position;

      if (p.title === 'Henry Kissinger' || p.title === 'Henry Kissinger ') {
        nationality = 'American';
        position = 'bottom';
      } else if (p.title === 'Cao Biền') {
        nationality = 'Chinese';
        position = 'bottom';
      }

      // Precompute normalized search texts for ultra fast performance
      const titleClean = stripAll(p.title);
      const fullNameClean = stripAll(p.fullName || '');
      const titleLower = p.title.toLowerCase();
      const fullNameLower = (p.fullName || '').toLowerCase();

      return {
        ...p, color, died, duration, tags, nationality, position,
        titleClean, fullNameClean, titleLower, fullNameLower
      };
    });

    // Count per category
    const catCounts = {};
    CATEGORIES.forEach(c => catCounts[c.id] = 0);
    people.forEach(p => { if (catCounts[p.primary_tag] !== undefined) catCounts[p.primary_tag]++; });

    // Lane assignment
    function assignLanes(list) {
      // Sort by born
      const sorted = [...list].sort((a, b) => a.born - b.born);
      const laneEnds = []; // track end year of last bar in each lane
      const result = [];
      for (const p of sorted) {
        let lane = -1;
        for (let i = 0; i < laneEnds.length; i++) {
          if (p.born >= laneEnds[i] + 2) { // +2 year gap
            lane = i;
            laneEnds[i] = p.died;
            break;
          }
        }
        if (lane === -1) {
          lane = laneEnds.length;
          laneEnds.push(p.died);
        }
        result.push({ ...p, lane });
      }
      return result;
    }

    // Raw (unlined) people arrays, filtered by section
    const vietnameseRaw = people.filter(p => p.position === 'top');
    const worldRaw = people.filter(p => p.position === 'bottom');

    // Dynamic lane-assigned arrays — recomputed whenever category filter changes
    let vietnamesePeople = [];
    let worldPeople = [];
    let maxVietLane = 0;
    let maxWorldLane = 0;

    function matchesCategory(p) {
      // Match if ANY of the person's tags is in activeCategories
      return p.tags.some(t => activeCategories.has(t));
    }

    // ─── NATIONALITY GROUPS (Auto-categorize any specific country into its regional filter) ───
    const NATIONALITY_GROUPS = {
      'African': new Set([
        'African', 'Algerian', 'Angolan', 'Beninese', 'Batswana', 'Botswanan', 'Burkinabe', 'Burkinabé',
        'Burundian', 'Cabo Verdean', 'Cape Verdean', 'Cameroonian', 'Central African', 'Chadian',
        'Comorian', 'Congolese', 'Djiboutian', 'Egyptian', 'Equatorial Guinean', 'Eritrean',
        'Eswatini', 'Swazi', 'Ethiopian', 'Gabonese', 'Gambian', 'Ghanaian', 'Guinean',
        'Bissau-Guinean', 'Ivorian', 'Kenyan', 'Mosotho', 'Lesotho', 'Liberian', 'Libyan',
        'Malagasy', 'Madagascan', 'Malawian', 'Malian', 'Mauritanian', 'Mauritian', 'Moroccan',
        'Mozambican', 'Namibian', 'Nigerien', 'Nigerian', 'Rwandan', 'Sahrawi', 'Sao Tomean',
        'São Toméan', 'Senegalese', 'Seychellois', 'Sierra Leonean', 'Somali', 'South African',
        'South Sudanese', 'Sudanese', 'Tanzanian', 'Togolese', 'Tunisian', 'Ugandan', 'Zambian',
        'Zimbabwean', 'Carthaginian', 'Nubian', 'Zulu'
      ]),
      'Latin American': new Set([
        'Latin American', 'Argentine', 'Argentinian', 'Bolivian', 'Brazilian', 'Chilean',
        'Colombian', 'Costa Rican', 'Cuban', 'Dominican', 'Ecuadorian', 'Salvadoran', 'Salvadorean',
        'Guatemalan', 'Haitian', 'Honduran', 'Mexican', 'Nicaraguan', 'Panamanian', 'Paraguayan',
        'Peruvian', 'Puerto Rican', 'Uruguayan', 'Venezuelan', 'Aztec', 'Maya', 'Inca', 'Nahua'
      ]),
      'ASEAN': new Set([
        'ASEAN', 'Vietnamese', 'Thai', 'Malaysian', 'Indonesian', 'Filipino', 'Philippine',
        'Singaporean', 'Cambodian', 'Khmer', 'Lao', 'Laotian', 'Burmese', 'Myanmar',
        'Bruneian', 'Timorese', 'East Timorese', 'ASEAN/Taiwanese'
      ]),
      'Scandinavian': new Set([
        'Scandinavian', 'Norwegian', 'Swedish', 'Danish', 'Finnish', 'Icelandic', 'Faroese'
      ]),
      'British': new Set([
        'British', 'English', 'Scottish', 'Welsh', 'Northern Irish'
      ]),
      'Greek/Roman': new Set([
        'Greek', 'Roman', 'Greek/Roman', 'Byzantine', 'Ancient Greek'
      ]),
      'Korean': new Set([
        'Korean', 'North Korean', 'South Korean'
      ]),
      'Chinese': new Set([
        'Chinese', 'Chinese/Taiwanese', 'Hongkonger', 'Hong Kong', 'Macanese'
      ]),
      'Taiwanese': new Set([
        'Taiwanese', 'Chinese/Taiwanese', 'ASEAN/Taiwanese'
      ]),
      'Russian': new Set([
        'Russian', 'Soviet', 'Russian-German'
      ]),
      'Iranian': new Set([
        'Iranian', 'Persian'
      ])
    };

    const KNOWN_NATS = new Set([
      'Vietnamese','American','British','French','German','Italian','Spanish','Russian',
      'Chinese','Taiwanese','Japanese','Korean','Iranian','Australian','Greek/Roman',
      'Scandinavian','ASEAN','Latin American','African','Pakistani'
    ]);
    Object.values(NATIONALITY_GROUPS).forEach(s => s.forEach(n => KNOWN_NATS.add(n)));

    function matchesNationality(p) {
      if (activeNationalities.size === 0) return true; // none selected = show all
      const nat = p.nationality || '';
      const isKnown = KNOWN_NATS.has(nat);
      if (activeNationalities.has('Others') && !isKnown) return true;
      for (const sel of activeNationalities) {
        if (sel === nat) return true;
        if (NATIONALITY_GROUPS[sel] && NATIONALITY_GROUPS[sel].has(nat)) return true;
      }
      return false;
    }


    // ─── SNAP TO AXIS ─────────────────────────────────────────
    // Call this after any filter changes to auto-center the vertical view
    // so the axis band is always at the vertical center of the canvas.
    function snapToAxis() {
      const H = canvas.height;
      // getLayout computes: naturalAxisY = max(vietSectionH+20, H/2-AXIS_H/2)
      //                     axisY = naturalAxisY + vpY
      // We want axisY = H/2 (axis at vertical center), so:
      //   vpY = H/2 - naturalAxisY
      const vietSectionH = (maxVietLane + 1) * LANE_H + TOP_PAD;
      const naturalAxisY = Math.max(vietSectionH + 20, H / 2 - AXIS_H / 2);
      vpY = H / 2 - naturalAxisY;
    }

    // ─── AUTO-PAN: called after any filter change to center the visible people ─
    function panToFilteredPeople() {
      const visible = [...vietnamesePeople, ...worldPeople];
      if (visible.length === 0) return;

      const borns = visible.map(p => p.born).sort((a, b) => a - b);

      // Use MEAN birth year as center — not midpoint of min/max.
      // This avoids being skewed by outliers (e.g. Phạm Lãi at -500
      // while most Business people are 1900–2026).
      const centerYear = borns.reduce((s, y) => s + y, 0) / borns.length;

      // Use 10th–90th percentile range for zoom, ignoring outliers.
      const p10 = borns[Math.max(0, Math.floor(borns.length * 0.10))];
      const p90 = borns[Math.min(borns.length - 1, Math.floor(borns.length * 0.90))];
      const yearSpan = Math.max(p90 - p10, 50);

      // Minimum readable scale = same formula used at page load
      const MIN_READABLE = Math.max(canvas.width / 700, 0.6);
      // Scale to fit ~70% of screen width, but never below readable minimum
      const idealScale = (canvas.width * 0.7) / yearSpan;
      vpScale = Math.min(Math.max(idealScale, MIN_READABLE), 10.0);
      // Pan to center
      vpX = centerYear - (canvas.width / 2) / vpScale;
    }

    function recomputeLanes() {
      // When a theme filter is active: include everyone who belongs to that theme
      // (regardless of active category) so they can be drawn on the canvas.
      // When no theme filter: use normal category + nationality filter.
      function shouldInclude(p) {
        if (showFeaturedOnly && !FEATURED_TITLES.has(p.title)) {
          return false;
        }
        if (currentThemeFilter) {
          return (p.themes && p.themes.includes(currentThemeFilter)) && matchesNationality(p);
        }
        return matchesCategory(p) && matchesNationality(p);
      }

      let activeViet = vietnameseRaw.filter(shouldInclude);
      let activeWorld = worldRaw.filter(shouldInclude);

      if (typeof showImagesOnly !== 'undefined' && showImagesOnly) {
        activeViet = activeViet.filter(p => p.image && p.image.trim() !== '');
        activeWorld = activeWorld.filter(p => p.image && p.image.trim() !== '');
      }
      vietnamesePeople = assignLanes(activeViet);
      worldPeople = assignLanes(activeWorld);
      maxVietLane = vietnamesePeople.reduce((m, p) => Math.max(m, p.lane), 0);
      maxWorldLane = worldPeople.reduce((m, p) => Math.max(m, p.lane), 0);
    }

    recomputeLanes(); // initial

    // ─── LAYOUT ──────────────────────────────────────────────
    function getLayout(canvasH) {
      const vietSectionH = (maxVietLane + 1) * LANE_H + TOP_PAD;
      const worldSectionH = (maxWorldLane + 1) * LANE_H + BOTTOM_PAD;
      // Natural axis position centered in canvas, then shifted by vpY for vertical scroll
      const naturalAxisY = Math.max(vietSectionH + 20, canvasH / 2 - AXIS_H / 2);
      const axisY = naturalAxisY + vpY;
      const vietBaseY = axisY - SECTION_GAP;
      const worldBaseY = axisY + AXIS_H + SECTION_GAP;
      return { axisY, vietBaseY, worldBaseY, vietSectionH, worldSectionH };
    }

    // ─── CANVAS ──────────────────────────────────────────────
    const canvas = document.getElementById('timeline-canvas');
    const ctx = canvas.getContext('2d');
    const wrapper = document.getElementById('canvas-wrapper');

    function resize() {
      canvas.width = wrapper.clientWidth;
      canvas.height = wrapper.clientHeight;
      if (vpScale === 0) {
        // Initial scale: zoomed in to ~700 years for readability
        vpScale = Math.max(canvas.width / 700, 0.6);
        vpX = 1500 - (canvas.width / 2) / vpScale;

        // Automatically position Y to center the axis
        const maxVietLane = Math.max(0, ...vietnamesePeople.filter(p => !activeCategories || matchesCategory(p)).map(p => p.lane));
        const vietSectionH = (maxVietLane + 1) * LANE_H + TOP_PAD + 20;
        vpY = (canvas.height / 2) - vietSectionH - (AXIS_H / 2);
      }
      render();
    }

    // Automatically handle resize during sidebar transitions
    const resizeObserver = new ResizeObserver(() => { resize(); });
    resizeObserver.observe(wrapper);

    function worldToScreen(year) {
      return (year - vpX) * vpScale;
    }
    function screenToWorld(px) {
      return px / vpScale + vpX;
    }

    const isPureAscii = s => !/[^\x00-\x7F]/.test(s);

    function getVisiblePeople() {
      const rawQuery = searchQuery.trim();

      let list = [];
      if (showVietnamese) list = list.concat(vietnamesePeople);
      if (showWorld) list = list.concat(worldPeople);

      if (showImagesOnly) {
        list = list.filter(p => p.image && p.image.trim() !== '');
      }

      if (currentThemeFilter) {
        list = list.filter(p => p.themes && p.themes.includes(currentThemeFilter));
      }

      if (!rawQuery) return list;

      const ascii = isPureAscii(rawQuery);
      const q = ascii ? stripAll(rawQuery) : rawQuery.toLowerCase();

      return list.filter(p => {
        const titleClean = stripAll(p.title);
        const nameClean = stripAll(p.fullName || '');
        if (ascii) {
          return titleClean.includes(q) || nameClean.includes(q) || p.primary_tag.toLowerCase().includes(q);
        } else {
          const titleLower = p.title.toLowerCase();
          const nameLower = (p.fullName || '').toLowerCase();
          return titleLower.includes(q) || nameLower.includes(q) || p.primary_tag.toLowerCase().includes(q);
        }
      });
    }

    function render() {
      const W = canvas.width, H = canvas.height;

      // ─── CLAMP VIEWPORT (prevent scrolling to 200,000 BC) ───
      const ABSOLUTE_MIN = -20000; // Earliest allowed year
      const ABSOLUTE_MAX = 5000;  // Latest allowed year
      const TOTAL_ALLOWED = ABSOLUTE_MAX - ABSOLUTE_MIN;

      // Enforce minimum zoom
      vpScale = Math.max(vpScale, W / TOTAL_ALLOWED);

      // Enforce pan boundaries
      const visibleYears = W / vpScale;
      if (vpX < ABSOLUTE_MIN) vpX = ABSOLUTE_MIN;
      if (vpX + visibleYears > ABSOLUTE_MAX) vpX = ABSOLUTE_MAX - visibleYears;

      const layout = getLayout(H);

      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = '#0b0a09';
      ctx.fillRect(0, 0, W, H);

      // Section backgrounds
      if (showVietnamese) {
        ctx.fillStyle = 'rgba(201,169,110,0.03)';
        ctx.fillRect(0, 0, W, layout.axisY);
      }
      if (showWorld) {
        ctx.fillStyle = 'rgba(36,123,160,0.03)';
        ctx.fillRect(0, layout.axisY + AXIS_H, W, H - layout.axisY - AXIS_H);
      }

      // Section labels (left side)
      ctx.save();
      ctx.font = '600 9px Inter, sans-serif';
      ctx.letterSpacing = '0.1em';
      if (showVietnamese) {
        ctx.fillStyle = 'rgba(201,169,110,0.5)';
        ctx.save();
        ctx.translate(14, layout.axisY - 20);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('VIỆT NAM', 0, 0);
        ctx.restore();
      }
      if (showWorld) {
        ctx.fillStyle = 'rgba(100,150,200,0.35)';
        ctx.save();
        ctx.translate(14, layout.axisY + AXIS_H + 20);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('WORLD', 0, 0);
        ctx.restore();
      }
      ctx.restore();

      // Draw century grid lines
      drawGrid(W, H, layout);

      // Draw people bars
      const visible = getVisiblePeople();
      const visibleSet = new Set(visible.map(p => p.title + p.born));

      // Draw world people (below axis)
      if (showWorld) {
        worldPeople.forEach(p => {
          const isVisible = visibleSet.has(p.title + p.born);
          drawBar(p, layout.worldBaseY + p.lane * LANE_H, isVisible, false);
        });
      }

      // Draw vietnamese people (above axis, growing upward)
      if (showVietnamese) {
        vietnamesePeople.forEach(p => {
          const isVisible = visibleSet.has(p.title + p.born);
          // Lanes grow upward: lane 0 just above axis
          const y = layout.vietBaseY - p.lane * LANE_H - BAR_H;
          drawBar(p, y, isVisible, true);
        });
      }

      // Draw axis (on top)
      drawAxis(W, H, layout);

      // Update year label
      const centerYear = Math.round(screenToWorld(W / 2));
      document.getElementById('year-label').textContent = `${centerYear > 0 ? centerYear : Math.abs(centerYear) + ' BC'} at center · ${visible.length} visible`;
      document.getElementById('stats').textContent = `${visible.length} / ${people.length} people`;
    }

    function drawGrid(W, H, layout) {
      const startYear = Math.ceil(screenToWorld(0) / 100) * 100;
      const endYear = Math.floor(screenToWorld(W) / 100) * 100;

      for (let yr = startYear; yr <= endYear; yr += 100) {
        const x = worldToScreen(yr);
        // Grid line
        ctx.strokeStyle = (yr % 500 === 0) ? 'rgba(58,52,46,0.8)' : 'rgba(42,37,32,0.6)';
        ctx.lineWidth = (yr % 500 === 0) ? 1 : 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    }

    function drawAxis(W, H, layout) {
      const ax = layout.axisY;

      // Only draw if axis is within or near canvas
      if (ax > H + 40 || ax < -AXIS_H - 40) return;

      // Axis band — slightly lighter than background for distinction
      ctx.fillStyle = '#201d19';
      ctx.fillRect(0, ax, W, AXIS_H);

      // Top and bottom border lines — bright warm silver
      ctx.strokeStyle = '#6e5e4e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ax); ctx.lineTo(W, ax);
      ctx.moveTo(0, ax + AXIS_H); ctx.lineTo(W, ax + AXIS_H);
      ctx.stroke();

      // Determine minor and major step based on zoom level
      const minorStep = vpScale > 3 ? 25 : vpScale > 1.2 ? 50 : vpScale > 0.5 ? 100 : vpScale > 0.18 ? 200 : 500;
      const majorStep = minorStep * 5;

      const startSnapped = Math.ceil(screenToWorld(0) / minorStep) * minorStep;
      const endSnapped = Math.floor(screenToWorld(W) / minorStep) * minorStep;

      ctx.textAlign = 'center';

      for (let yr = startSnapped; yr <= endSnapped; yr += minorStep) {
        const x = worldToScreen(yr);
        if (x < 0 || x > W) continue;

        const isMajor = yr % majorStep === 0;

        if (isMajor) {
          // Major tick: bright warm gold, extends into both sections
          ctx.strokeStyle = 'rgba(210,180,130,0.95)';
          ctx.lineWidth = 1;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(x, ax - 16);
          ctx.lineTo(x, ax + AXIS_H + 16);
          ctx.stroke();

          // Label — bright gold
          const label = yr === 0 ? '0' : yr < 0 ? `${Math.abs(yr)} BC` : `${yr}`;
          ctx.font = '700 10px Inter, sans-serif';
          ctx.fillStyle = '#e8c87a';
          ctx.fillText(label, x, ax + AXIS_H / 2 + 4);

          // Arrow pointer above
          ctx.fillStyle = 'rgba(210,180,130,0.8)';
          ctx.beginPath();
          ctx.moveTo(x - 4, ax - 2);
          ctx.lineTo(x + 4, ax - 2);
          ctx.lineTo(x, ax - 11);
          ctx.closePath(); ctx.fill();
          // Arrow pointer below
          ctx.beginPath();
          ctx.moveTo(x - 4, ax + AXIS_H + 2);
          ctx.lineTo(x + 4, ax + AXIS_H + 2);
          ctx.lineTo(x, ax + AXIS_H + 11);
          ctx.closePath(); ctx.fill();
        } else {
          // Minor tick — medium warm grey
          ctx.strokeStyle = 'rgba(140,120,95,0.9)';
          ctx.lineWidth = 0.75;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(x, ax + 5);
          ctx.lineTo(x, ax + AXIS_H - 5);
          ctx.stroke();

          // Minor label when zoomed in enough
          if (vpScale > 1.5 || (vpScale > 0.6 && yr % (minorStep * 2) === 0)) {
            const label = yr < 0 ? `${Math.abs(yr)} BC` : `${yr}`;
            ctx.font = '400 9px Inter, sans-serif';
            ctx.fillStyle = '#b09878';
            ctx.fillText(label, x, ax + AXIS_H - 5);
          }
        }
      }

      // AD/BC boundary — golden dashed full-height line
      const zeroX = worldToScreen(0);
      if (zeroX > 0 && zeroX < W) {
        ctx.save();
        ctx.strokeStyle = 'rgba(201,169,110,0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(zeroX, 0);
        ctx.lineTo(zeroX, H);
        ctx.stroke();
        ctx.setLineDash([]);

        // Pill badge on axis
        const badgeW = 52, badgeH = 18;
        ctx.fillStyle = 'rgba(201,169,110,0.18)';
        ctx.beginPath();
        ctx.roundRect(zeroX - badgeW / 2, ax + AXIS_H / 2 - badgeH / 2, badgeW, badgeH, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(201,169,110,0.65)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#e8c87a';
        ctx.font = '700 9px Inter';
        ctx.fillText('AD / BC', zeroX, ax + AXIS_H / 2 + 4);
        ctx.restore();
      }
    }

    function drawBar(person, y, isVisible, isViet) {
      let x1 = worldToScreen(person.born);
      let x2 = worldToScreen(person.died);
      const W = canvas.width;

      // Clamp to visible area
      if (x2 < 0 || x1 > W) return;
      x1 = Math.max(x1, 0);
      x2 = Math.min(x2, W);

      let barW = x2 - x1;
      const minW = 3; // minimum visible width
      if (barW < minW) {
        // Center the min bar on the birth year
        const cx = worldToScreen(person.born);
        x1 = cx - minW / 2;
        barW = minW;
      }

      if (!isVisible && currentThemeFilter) return; // Completely hide others when theme filtering
      const color = person.color;
      const alpha = isVisible ? 1 : 0.08;
      const isHovered = hoveredPerson === person;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (isHovered) {
        // Glow effect
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }

      // Bar
      const radius = Math.min(3, barW / 2, BAR_H / 2);
      ctx.fillStyle = isHovered ? lighten(color, 0.3) : color;
      roundRect(ctx, x1, y, barW, BAR_H, radius);
      ctx.fill();

      ctx.restore();

      // Label (only if bar is wide enough)
      if (isVisible && barW > 40 && alpha > 0.5) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#fff';
        ctx.font = barW > 80 ? '500 10px Inter' : '500 9px Inter';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.beginPath();
        ctx.rect(x1 + 3, y, barW - 6, BAR_H);
        ctx.clip();
        ctx.fillText(person.title, x1 + 5, y + BAR_H / 2);
        ctx.restore();
      }
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function lighten(hex, amount) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgb(${Math.min(255, r + amount * 255)},${Math.min(255, g + amount * 255)},${Math.min(255, b + amount * 255)})`;
    }

    function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, fillStyle) {
      let rot = Math.PI / 2 * 3;
      let x = cx;
      let y = cy;
      let step = Math.PI / spikes;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }

    // ─── HIT TESTING ─────────────────────────────────────────
    function getPersonAtPoint(mx, my) {
      const W = canvas.width;
      const layout = getLayout(canvas.height);

      // Check world people
      if (showWorld) {
        for (const p of worldPeople) {
          if (!matchesCategory(p)) continue;
          const x1 = Math.max(worldToScreen(p.born), 0);
          let x2 = Math.min(worldToScreen(p.died), W);
          if (x2 - x1 < 3) { x2 = x1 + 3; }
          const y = layout.worldBaseY + p.lane * LANE_H;
          if (mx >= x1 && mx <= x2 && my >= y && my <= y + BAR_H) return p;
        }
      }
      // Check viet people
      if (showVietnamese) {
        for (const p of vietnamesePeople) {
          if (!matchesCategory(p)) continue;
          const x1 = Math.max(worldToScreen(p.born), 0);
          let x2 = Math.min(worldToScreen(p.died), W);
          if (x2 - x1 < 3) { x2 = x1 + 3; }
          const y = layout.vietBaseY - p.lane * LANE_H - BAR_H;
          if (mx >= x1 && mx <= x2 && my >= y && my <= y + BAR_H) return p;
        }
      }
      return null;
    }

    // ─── EVENTS ──────────────────────────────────────────────
    const tooltip = document.getElementById('tooltip');
    const ttName = document.getElementById('tt-name');
    const ttYears = document.getElementById('tt-years');
    const ttTag = document.getElementById('tt-tag');

    function formatYear(y) {
      if (y === CURRENT_YEAR) return 'present';
      if (y < 0) return `${Math.abs(y)} BC`;
      return `${y} AD`;
    }

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        vpX = dragStartVpX - dx / vpScale;
        vpY = dragStartVpY + dy;
        render();
        return;
      }

      const found = getPersonAtPoint(mx, my);
      if (found !== hoveredPerson) {
        hoveredPerson = found;
        render();
      }
      if (found) {
        wrapper.style.cursor = 'pointer';
        ttName.textContent = found.title;
        ttYears.textContent = `${formatYear(found.born)} – ${formatYear(found.died)}`;
        // Render all tags as coloured chips
        ttTag.innerHTML = '';
        ttTag.style.background = 'none';
        ttTag.style.color = '';
        ttTag.style.padding = '0';
        (found.tags || [found.primary_tag]).forEach(tagName => {
          const cat = CATEGORIES.find(c => c.id === tagName);
          const col = cat ? cat.color : found.color;
          const chip = document.createElement('span');
          chip.style.cssText = `background:${col};color:#fff;padding:1px 6px;border-radius:3px;font-size:10px;display:inline-block;`;
          chip.textContent = tagName;
          ttTag.appendChild(chip);
        });
        tooltip.style.display = 'block';
        // Position tooltip
        let tx = e.clientX + 14, ty = e.clientY - 10;
        if (tx + 210 > window.innerWidth) tx = e.clientX - 220;
        if (ty + 80 > window.innerHeight) ty = e.clientY - 80;
        tooltip.style.left = tx + 'px';
        tooltip.style.top = ty + 'px';
      } else {
        wrapper.style.cursor = isDragging ? 'grabbing' : 'grab';
        tooltip.style.display = 'none';
      }
    });

    canvas.addEventListener('mousedown', e => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartVpX = vpX;
      dragStartVpY = vpY;
      wrapper.classList.add('panning');
      tooltip.style.display = 'none';
    });

    window.addEventListener('mouseup', e => {
      if (isDragging) {
        isDragging = false;
        wrapper.classList.remove('panning');
      }
    });

    canvas.addEventListener('click', e => {
      if (Math.abs(e.clientX - dragStartX) > 5) return; // was a drag
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const found = getPersonAtPoint(mx, my);
      if (found) showModal(found);
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredPerson = null;
      tooltip.style.display = 'none';
      render();
    });

    // Zoom
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;

      // Shift + scroll OR horizontal trackpad swipe = pan
      if (e.shiftKey) {
        vpY -= e.deltaY * 0.8;
        vpX += e.deltaX / vpScale;
        render();
        return;
      }

      // Horizontal scroll (trackpad 2-finger horizontal swipe)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.6 && Math.abs(e.deltaX) > 3) {
        vpX += e.deltaX / vpScale;
        render();
        return;
      }

      // Vertical scroll = zoom (anchor to mouse position)
      const worldX = screenToWorld(mx);
      const factor = e.deltaY < 0 ? 1.12 : 0.893;
      vpScale = Math.max(0.04, Math.min(vpScale * factor, 50));
      vpX = worldX - mx / vpScale;
      render();
    }, { passive: false });

    document.getElementById('zoom-in-btn').addEventListener('click', () => {
      const cx = canvas.width / 2;
      const wx = screenToWorld(cx);
      vpScale = Math.min(vpScale * 1.4, 50);
      vpX = wx - cx / vpScale;
      render();
    });
    document.getElementById('zoom-out-btn').addEventListener('click', () => {
      const cx = canvas.width / 2;
      const wx = screenToWorld(cx);
      vpScale = Math.max(vpScale / 1.4, 0.04);
      vpX = wx - cx / vpScale;
      render();
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
      vpScale = Math.max(canvas.width / 700, 0.6);
      vpX = 1500 - (canvas.width / 2) / vpScale;
      const maxVietLane = Math.max(0, ...vietnamesePeople.filter(matchesCategory).map(p => p.lane));
      const vietSectionH = (maxVietLane + 1) * LANE_H + TOP_PAD + 20;
      vpY = (canvas.height / 2) - vietSectionH - (AXIS_H / 2);
      render();
    });

    // ─── RANDOM EXPLORE ──────────────────────────────────────
    document.getElementById('random-btn').addEventListener('click', () => {
      const btn = document.getElementById('random-btn');
      const visible = getVisiblePeople();
      if (!visible || visible.length === 0) return;

      // Pick random person
      const pick = visible[Math.floor(Math.random() * visible.length)];

      // Spin animation
      btn.classList.remove('spinning');
      void btn.offsetWidth; // reflow to restart animation
      btn.classList.add('spinning');
      setTimeout(() => btn.classList.remove('spinning'), 500);

      // Fly to person and open modal
      flyToPerson(pick.title);
    });

    // ─── SEARCH AUTOCOMPLETE ──────────────────────────────────
    const searchBox = document.getElementById('search-box');
    const searchDropdown = document.getElementById('search-dropdown');
    let focusedDropdownIndex = -1;

    function highlightMatch(text, query) {
      if (!query) return text;
      const ascii = isPureAscii(query);
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, ascii ? 'gi' : 'gi');
      return text.replace(regex, '<mark>$1</mark>');
    }

    function buildDropdown(query) {
      const q = query.trim();
      if (q.length < 3) {
        searchDropdown.classList.remove('show');
        searchDropdown.innerHTML = '';
        return;
      }

      const ascii = isPureAscii(q);
      const qn = ascii ? stripAll(q) : q.toLowerCase();
      const match = text => {
        if (!text) return false;
        if (ascii) {
          return stripAll(text).includes(qn);
        } else {
          return text.toLowerCase().includes(qn);
        }
      };

      // Search across ALL people (not just visible)
      const results = people
        .filter(p => match(p.title) || match(p.fullName))
        .slice(0, 8);

      if (results.length === 0) {
        searchDropdown.classList.remove('show');
        return;
      }

      searchDropdown.innerHTML = '';
      focusedDropdownIndex = -1;

      results.forEach((person, idx) => {
        const item = document.createElement('div');
        item.className = 'sd-item';
        item.dataset.idx = idx;

        // Avatar
        if (person.image) {
          const img = document.createElement('img');
          img.className = 'sd-avatar';
          img.src = person.image;
          img.alt = '';
          img.onerror = () => { img.replaceWith(makePlaceholder(person)); };
          item.appendChild(img);
        } else {
          item.appendChild(makePlaceholder(person));
        }

        // Info
        const info = document.createElement('div');
        info.className = 'sd-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'sd-name';
        nameEl.innerHTML = highlightMatch(person.title, q);
        const metaEl = document.createElement('div');
        metaEl.className = 'sd-meta';
        const bornStr = person.born < 0 ? `${Math.abs(person.born)} BC` : person.born;
        const diedStr = person.died === CURRENT_YEAR ? 'present' : (person.died < 0 ? `${Math.abs(person.died)} BC` : person.died);
        metaEl.textContent = `${bornStr} – ${diedStr} · ${person.nationality || ''}`;
        info.appendChild(nameEl);
        info.appendChild(metaEl);
        item.appendChild(info);

        // Tag pill
        const tag = document.createElement('span');
        tag.className = 'sd-tag';
        tag.textContent = person.primary_tag;
        tag.style.background = person.color;
        item.appendChild(tag);

        item.addEventListener('mouseenter', () => {
          setDropdownFocus(idx);
        });
        item.addEventListener('click', () => {
          closeDropdown();
          searchBox.value = '';
          searchQuery = '';
          render();
          flyToPerson(person.title);
        });

        searchDropdown.appendChild(item);
      });

      // Count footer
      const total = people.filter(p => match(p.title) || match(p.fullName)).length;
      if (total > 8) {
        const countEl = document.createElement('div');
        countEl.className = 'sd-count';
        countEl.textContent = `${total} kết quả — hiển thị 8 đầu tiên`;
        searchDropdown.appendChild(countEl);
      }

      searchDropdown.classList.add('show');
    }

    function makePlaceholder(person) {
      const el = document.createElement('div');
      el.className = 'sd-avatar-placeholder';
      el.textContent = person.title.charAt(0);
      el.style.color = person.color;
      el.style.borderColor = person.color + '44';
      return el;
    }

    function setDropdownFocus(idx) {
      const items = searchDropdown.querySelectorAll('.sd-item');
      items.forEach((it, i) => it.classList.toggle('focused', i === idx));
      focusedDropdownIndex = idx;
    }

    function closeDropdown() {
      searchDropdown.classList.remove('show');
      searchDropdown.innerHTML = '';
      focusedDropdownIndex = -1;
    }

    searchBox.addEventListener('input', e => {
      searchQuery = e.target.value;
      buildDropdown(e.target.value);
      render();
    });

    searchBox.addEventListener('focus', e => {
      if (e.target.value.trim().length >= 3) buildDropdown(e.target.value);
    });

    // Keyboard navigation in dropdown
    searchBox.addEventListener('keydown', e => {
      const items = searchDropdown.querySelectorAll('.sd-item');
      if (searchDropdown.classList.contains('show') && items.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setDropdownFocus(Math.min(focusedDropdownIndex + 1, items.length - 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setDropdownFocus(Math.max(focusedDropdownIndex - 1, 0));
          return;
        }
        if (e.key === 'Enter' && focusedDropdownIndex >= 0) {
          e.preventDefault();
          items[focusedDropdownIndex].click();
          return;
        }
        if (e.key === 'Escape') {
          closeDropdown();
          return;
        }
      }
      if (e.key !== 'Enter') return;
      const visible = getVisiblePeople();
      if (visible.length !== 1) return;
      const p = visible[0];

      // Center horizontally on person's lifespan midpoint
      const midYear = (p.born + Math.min(p.died, CURRENT_YEAR - 1)) / 2;
      vpX = midYear - (canvas.width / 2) / vpScale;

      // Center vertically on person's lane
      const H = canvas.height;
      const naturalAxisY = Math.max((maxVietLane + 1) * LANE_H + TOP_PAD + 20, H / 2 - AXIS_H / 2);
      if (p.position === 'top') {
        // viet bar Y = naturalAxisY + vpY - SECTION_GAP - p.lane*LANE_H - BAR_H
        // to center: vpY = H/2 - naturalAxisY + SECTION_GAP + p.lane*LANE_H + BAR_H/2
        vpY = H / 2 - naturalAxisY + SECTION_GAP + p.lane * LANE_H + BAR_H / 2;
      } else {
        // world bar Y = naturalAxisY + vpY + AXIS_H + SECTION_GAP + p.lane*LANE_H
        // to center: vpY = H/2 - naturalAxisY - AXIS_H - SECTION_GAP - p.lane*LANE_H - BAR_H/2
        vpY = H / 2 - naturalAxisY - AXIS_H - SECTION_GAP - p.lane * LANE_H - BAR_H / 2;
      }
      render();
    });

    // Close dropdown on click outside
    document.addEventListener('click', e => {
      if (!document.getElementById('search-container').contains(e.target)) {
        closeDropdown();
      }
    });

    // ─── MODAL ───────────────────────────────────────────────
    const modal = document.getElementById('modal-overlay');
    const modalClose = document.getElementById('modal-close');

    function showModal(person) {
      const modalEl = document.getElementById('modal');
      const titleEl = document.getElementById('modal-title');
      const descEl = document.getElementById('modal-desc');
      const portraitEl = document.getElementById('modal-portrait');
      const accentEl = document.getElementById('modal-accent-bar');
      const title = person.title.trim();

      // Reset to default style first
      modalEl.style.background = 'var(--surface)';
      modalEl.style.borderColor = 'var(--border)';
      modalEl.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.7)';
      modalEl.style.paddingBottom = '';
      
      titleEl.style.color = 'var(--text)';
      titleEl.style.fontFamily = "'Playfair Display', serif";
      titleEl.style.textShadow = 'none';
      titleEl.style.fontSize = '24px';
      titleEl.style.letterSpacing = 'normal';
      
      descEl.style.color = '#c4b9ae';
      
      portraitEl.style.borderColor = 'var(--border)';
      portraitEl.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
      
      accentEl.style.display = 'block';

      // Clear previous decor element if exists
      const oldDecor = document.getElementById('modal-bg-decor');
      if (oldDecor) oldDecor.remove();

      // Apply custom background styling if special (Data-driven theme map for redesigned profiles)
      const SPECIAL_PROFILE_THEMES = {
        'Hồ Chí Minh': {
          // Lacquered Son-Mai Crimson, Dong Son Bronze & Lotus Gold
          background: 'radial-gradient(ellipse at 85% 15%, rgba(234, 179, 8, 0.22) 0%, transparent 55%), linear-gradient(135deg, #2b090a 0%, #1c0d06 60%, #100704 100%)',
          borderColor: '#e6b84a',
          boxShadow: '0 0 45px rgba(230, 184, 74, 0.28), 0 0 15px rgba(220, 38, 38, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fde68a',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 18px rgba(234, 179, 8, 0.35)',
          portraitBorder: '#e6b84a',
          portraitShadow: '0 0 16px rgba(234, 179, 8, 0.45), 0 0 0 2px rgba(220, 38, 38, 0.5)',
          accentBg: 'linear-gradient(90deg, #dc2626 0%, #facc15 45%, #f472b6 80%, #facc15 100%)'
        },
        'Mao Trạch Đông': {
          // Tiananmen Imperial Vermilion, Revolutionary Gold & Ink Charcoal
          background: 'radial-gradient(ellipse at 85% 15%, rgba(239, 68, 68, 0.26) 0%, transparent 55%), linear-gradient(135deg, #380507 0%, #1a0304 65%, #0a0a0a 100%)',
          borderColor: '#dc2626',
          boxShadow: '0 0 45px rgba(220, 38, 38, 0.35), 0 0 14px rgba(250, 204, 21, 0.2), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fde047',
          titleShadow: '0 2px 6px rgba(0,0,0,0.9)',
          portraitBorder: '#dc2626',
          portraitShadow: '0 0 16px rgba(220, 38, 38, 0.5), 0 0 0 2px rgba(250, 204, 21, 0.45)',
          accentBg: 'linear-gradient(90deg, #dc2626 0%, #facc15 35%, #b91c1c 75%, #facc15 100%)'
        },
        'Sigmund Freud': {
          // Viennese Study at Berggasse 19: Mahogany, Persian Couch Burgundy, Antique Brass & Dream Indigo
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 163, 89, 0.18) 0%, transparent 55%), linear-gradient(135deg, #1d110e 0%, #2a1217 55%, #0f131d 100%)',
          borderColor: '#c99b52',
          boxShadow: '0 0 45px rgba(201, 155, 82, 0.25), 0 0 20px rgba(108, 142, 191, 0.15), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f3e5ab',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 15px rgba(201, 155, 82, 0.3)',
          portraitBorder: '#c99b52',
          portraitShadow: '0 0 16px rgba(201, 155, 82, 0.4), 0 0 0 2px rgba(127, 29, 29, 0.6)',
          accentBg: 'linear-gradient(90deg, #7f1d1d 0%, #c99b52 45%, #4f6d9a 85%, #c99b52 100%)'
        },
        'Magnus Carlsen': {
          // Nordic Grandmaster: Norwegian Fjord Navy, Arctic Ice & World Champion Gold
          background: 'radial-gradient(ellipse at 85% 15%, rgba(56, 189, 248, 0.2) 0%, transparent 55%), linear-gradient(135deg, #070e1c 0%, #111e36 55%, #090c12 100%)',
          borderColor: '#38bdf8',
          boxShadow: '0 0 45px rgba(56, 189, 248, 0.25), 0 0 15px rgba(245, 158, 11, 0.18), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f1f5f9',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 16px rgba(56, 189, 248, 0.4)',
          portraitBorder: '#38bdf8',
          portraitShadow: '0 0 16px rgba(56, 189, 248, 0.45), 0 0 0 2px rgba(245, 158, 11, 0.45)',
          accentBg: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 40%, #f59e0b 75%, #38bdf8 100%)'
        },
        'Chu Nguyên Chương': {
          // Ming Dynasty Imperial Crimson Lacquer, Royal Gold & Obsidian Ink
          background: 'radial-gradient(ellipse at 85% 15%, rgba(245, 158, 11, 0.22) 0%, transparent 55%), linear-gradient(135deg, #2d0707 0%, #1c0505 60%, #0d0404 100%)',
          borderColor: '#eab308',
          boxShadow: '0 0 45px rgba(234, 179, 8, 0.26), 0 0 16px rgba(185, 28, 28, 0.3), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fde047',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 16px rgba(234, 179, 8, 0.35)',
          portraitBorder: '#eab308',
          portraitShadow: '0 0 16px rgba(234, 179, 8, 0.45), 0 0 0 2px rgba(185, 28, 28, 0.55)',
          accentBg: 'linear-gradient(90deg, #b91c1c 0%, #facc15 45%, #dc2626 80%, #facc15 100%)'
        },
        'Võ Nguyên Giáp': {
          // Dien Bien Phu Campaign: Tactical Olive Charcoal, Victory Crimson & Star Gold
          background: 'radial-gradient(ellipse at 85% 15%, rgba(220, 38, 38, 0.22) 0%, transparent 55%), linear-gradient(135deg, #1b0a0c 0%, #161812 58%, #0a0c09 100%)',
          borderColor: '#dc2626',
          boxShadow: '0 0 45px rgba(220, 38, 38, 0.28), 0 0 14px rgba(234, 179, 8, 0.18), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fde68a',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 16px rgba(220, 38, 38, 0.4)',
          portraitBorder: '#dc2626',
          portraitShadow: '0 0 16px rgba(220, 38, 38, 0.45), 0 0 0 2px rgba(234, 179, 8, 0.45)',
          accentBg: 'linear-gradient(90deg, #991b1b 0%, #eab308 45%, #4d7c0f 85%, #eab308 100%)'
        },
        'Kawabata Yasunari': {
          // Japanese Wabi-Sabi: Matcha Moss, Raku Ceramic Charcoal & Snow-Sakura Ivory
          background: 'radial-gradient(ellipse at 85% 15%, rgba(244, 114, 182, 0.14) 0%, transparent 55%), linear-gradient(135deg, #0d1610 0%, #142118 55%, #090d0a 100%)',
          borderColor: '#6b9071',
          boxShadow: '0 0 45px rgba(107, 144, 113, 0.25), 0 0 15px rgba(249, 168, 212, 0.12), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f1f5f0',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(163, 177, 138, 0.35)',
          portraitBorder: '#6b9071',
          portraitShadow: '0 0 16px rgba(107, 144, 113, 0.4), 0 0 0 2px rgba(249, 168, 212, 0.35)',
          accentBg: 'linear-gradient(90deg, #3a5a40 0%, #a3b18a 45%, #f9a8d4 80%, #a3b18a 100%)'
        },
        'Friedrich Nietzsche': {
          // Sils-Maria Alpine Dawn: Zarathustra Solar Amber, Copper & Obsidian Abyss
          background: 'radial-gradient(ellipse at 85% 15%, rgba(245, 158, 11, 0.24) 0%, transparent 55%), linear-gradient(135deg, #1b0c05 0%, #2a1207 55%, #0c0603 100%)',
          borderColor: '#f59e0b',
          boxShadow: '0 0 45px rgba(245, 158, 11, 0.28), 0 0 15px rgba(234, 88, 12, 0.2), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef3c7',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 18px rgba(245, 158, 11, 0.4)',
          portraitBorder: '#f59e0b',
          portraitShadow: '0 0 16px rgba(245, 158, 11, 0.45), 0 0 0 2px rgba(234, 88, 12, 0.45)',
          accentBg: 'linear-gradient(90deg, #b45309 0%, #fbbf24 45%, #ea580c 80%, #fbbf24 100%)'
        },
        'Joseph Stalin': {
          // Soviet Imperial Theme (Crimson Red, Soviet Gold, Iron Grey)
          background: 'radial-gradient(ellipse at 85% 15%, rgba(211, 47, 47, 0.28) 0%, transparent 60%), linear-gradient(135deg, #241313 0%, #1a1414 50%, #101010 100%)',
          borderColor: '#d32f2f',
          boxShadow: '0 0 40px rgba(211, 47, 47, 0.4), 0 0 10px rgba(255, 215, 0, 0.2), 0 20px 60px rgba(0, 0, 0, 0.95)',
          titleColor: '#ff4d4d',
          titleShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 20px rgba(211, 47, 47, 0.5)',
          portraitBorder: '#d32f2f',
          portraitShadow: '0 0 16px rgba(211, 47, 47, 0.5), 0 0 0 2px rgba(255, 215, 0, 0.4)',
          accentBg: 'linear-gradient(90deg, #d32f2f 0%, #ffd700 40%, #b71c1c 80%, #ffd700 100%)'
        },
        'Vladimir Lenin': {
          // Russian Constructivist & Bolshevik Flag Theme (Bolshevik Vermilion, Gold & Industrial Slate)
          background: 'radial-gradient(ellipse at 85% 15%, rgba(230, 57, 70, 0.25) 0%, transparent 55%), linear-gradient(145deg, #1c1313 0%, #161a1d 50%, #0e1012 100%)',
          borderColor: '#e63946',
          boxShadow: '0 0 45px rgba(230, 57, 70, 0.35), 0 0 12px rgba(255, 215, 0, 0.2), 0 20px 60px rgba(0, 0, 0, 0.95)',
          titleColor: '#ff4d5a',
          titleShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 25px rgba(230, 57, 70, 0.4)',
          portraitBorder: '#e63946',
          portraitShadow: '0 0 18px rgba(230, 57, 70, 0.45), 0 0 0 2px rgba(255, 215, 0, 0.4)',
          accentBg: 'linear-gradient(90deg, #e63946 0%, #ffd700 40%, #d90429 80%, #ffd700 100%)'
        },
        'Patrice Lumumba': {
          // DR Congo Flag Theme (Sky Blue, Scarlet Red & Gold)
          background: 'radial-gradient(ellipse at 85% 15%, rgba(220, 38, 38, 0.22) 0%, transparent 55%), linear-gradient(135deg, #07192f 0%, #1a080e 48%, #0b0f15 100%)',
          borderColor: '#fbbf24',
          boxShadow: '0 0 50px rgba(220, 38, 38, 0.3), 0 0 25px rgba(2, 132, 199, 0.2), 0 25px 70px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef08a',
          titleShadow: '0 0 20px rgba(251, 191, 36, 0.5), 0 2px 4px rgba(0, 0, 0, 0.9)',
          portraitBorder: '#dc2626',
          portraitShadow: '0 0 16px rgba(220, 38, 38, 0.5), 0 0 0 2px rgba(251, 191, 36, 0.5)',
          accentBg: 'linear-gradient(90deg, #0284c7 0%, #fbbf24 30%, #dc2626 70%, #fbbf24 100%)'
        },
        'Lionel Messi': {
          // Albiceleste & La Pulga Gold: Deep Argentine Sky Blue, Silver & Ballon d'Or Gold
          background: 'radial-gradient(ellipse at 85% 15%, rgba(56, 189, 248, 0.22) 0%, transparent 55%), linear-gradient(135deg, #071b33 0%, #0e294b 58%, #081220 100%)',
          borderColor: '#facc15',
          boxShadow: '0 0 45px rgba(250, 204, 21, 0.26), 0 0 18px rgba(56, 189, 248, 0.22), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef08a',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 18px rgba(250, 204, 21, 0.35)',
          portraitBorder: '#facc15',
          portraitShadow: '0 0 16px rgba(250, 204, 21, 0.45), 0 0 0 2px rgba(56, 189, 248, 0.5)',
          accentBg: 'linear-gradient(90deg, #38bdf8 0%, #f8fafc 35%, #facc15 70%, #38bdf8 100%)'
        },
        'Trần Đức Thảo': {
          // Paris-Viet Bac Phenomenology: Deep Emerald Slate, Ivory Paper & Antique Brass
          background: 'radial-gradient(ellipse at 85% 15%, rgba(45, 212, 191, 0.16) 0%, transparent 55%), linear-gradient(135deg, #071917 0%, #0e2421 58%, #060f0e 100%)',
          borderColor: '#2dd4bf',
          boxShadow: '0 0 45px rgba(45, 212, 191, 0.22), 0 0 14px rgba(212, 163, 115, 0.16), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e2e8f0',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 15px rgba(45, 212, 191, 0.35)',
          portraitBorder: '#2dd4bf',
          portraitShadow: '0 0 16px rgba(45, 212, 191, 0.4), 0 0 0 2px rgba(212, 163, 115, 0.4)',
          accentBg: 'linear-gradient(90deg, #0f766e 0%, #2dd4bf 45%, #d4a373 80%, #2dd4bf 100%)'
        },
        'Phan Châu Trinh': {
          // Duy Tan Enlightenment: Mahogany Wood, Jade Teal & Calligraphic Gold
          background: 'radial-gradient(ellipse at 85% 15%, rgba(234, 179, 8, 0.18) 0%, transparent 55%), linear-gradient(135deg, #19120b 0%, #14221f 58%, #0b0e0d 100%)',
          borderColor: '#14b8a6',
          boxShadow: '0 0 45px rgba(20, 184, 166, 0.22), 0 0 15px rgba(234, 179, 8, 0.18), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef3c7',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 16px rgba(20, 184, 166, 0.35)',
          portraitBorder: '#14b8a6',
          portraitShadow: '0 0 16px rgba(20, 184, 166, 0.4), 0 0 0 2px rgba(234, 179, 8, 0.45)',
          accentBg: 'linear-gradient(90deg, #0d9488 0%, #eab308 50%, #14b8a6 100%)'
        },
        // ─── NHÓM 1: KHOA HỌC / VŨ TRỤ ───
        'Albert Einstein': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(189, 147, 249, 0.22) 0%, transparent 55%), linear-gradient(135deg, #000411 0%, #001233 45%, #002855 100%)',
          borderColor: '#bd93f9',
          boxShadow: '0 0 40px rgba(189, 147, 249, 0.3), 0 0 14px rgba(0, 229, 255, 0.18), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e8eaed',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(189, 147, 249, 0.65)',
          portraitBorder: '#bd93f9',
          portraitShadow: '0 0 16px rgba(189, 147, 249, 0.45), 0 0 0 2px rgba(0, 229, 255, 0.35)',
          accentBg: 'linear-gradient(90deg, #6272a4 0%, #bd93f9 45%, #00e5ff 85%, #bd93f9 100%)'
        },
        'Isaac Newton': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(102, 204, 255, 0.18) 0%, transparent 55%), linear-gradient(135deg, #0a0b12 0%, #151926 60%, #05060a 100%)',
          borderColor: '#66ccff',
          boxShadow: '0 0 45px rgba(102, 204, 255, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#cceeff',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(102, 204, 255, 0.45)',
          portraitBorder: '#66ccff',
          portraitShadow: '0 0 16px rgba(102, 204, 255, 0.35)',
          accentBg: 'linear-gradient(90deg, #ef4444 0%, #f59e0b 25%, #10b981 55%, #3b82f6 80%, #a855f7 100%)'
        },
        'Galileo Galilei': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(102, 204, 255, 0.18) 0%, transparent 55%), linear-gradient(135deg, #09121a 0%, #112233 60%, #04090d 100%)',
          borderColor: '#66ccff',
          boxShadow: '0 0 45px rgba(102, 204, 255, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#cceeff',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(102, 204, 255, 0.45)',
          portraitBorder: '#66ccff',
          portraitShadow: '0 0 16px rgba(102, 204, 255, 0.35), 0 0 0 2px rgba(250, 204, 21, 0.3)',
          accentBg: 'linear-gradient(90deg, #0284c7 0%, #66ccff 45%, #facc15 80%, #66ccff 100%)'
        },
        'J. Robert Oppenheimer': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(255, 119, 0, 0.22) 0%, transparent 55%), linear-gradient(135deg, #120d0a 0%, #1c1512 60%, #0d0d0d 100%)',
          borderColor: '#ff7700',
          boxShadow: '0 0 45px rgba(255, 119, 0, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffb366',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(255, 119, 0, 0.45)',
          portraitBorder: '#ff7700',
          portraitShadow: '0 0 16px rgba(255, 119, 0, 0.38)',
          accentBg: 'linear-gradient(90deg, #9a3412 0%, #ff7700 45%, #fde047 85%, #ff7700 100%)'
        },
        'Yuri Gagarin': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(41, 121, 255, 0.22) 0%, transparent 55%), linear-gradient(135deg, #090e1a 0%, #111a30 60%, #04070d 100%)',
          borderColor: '#2979ff',
          boxShadow: '0 0 45px rgba(41, 121, 255, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#d8e6ff',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(41, 121, 255, 0.5)',
          portraitBorder: '#ff1744',
          portraitShadow: '0 0 16px rgba(255, 23, 68, 0.35), 0 0 0 2px rgba(41, 121, 255, 0.4)',
          accentBg: 'linear-gradient(90deg, #2979ff 0%, #60a5fa 45%, #ff1744 85%, #2979ff 100%)'
        },
        // ─── NHÓM 2: TRIẾT HỌC / VĂN HỌC ───
        'Immanuel Kant': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 175, 55, 0.18) 0%, transparent 55%), linear-gradient(135deg, #090a0f 0%, #151821 70%, #050505 100%)',
          borderColor: '#d4af37',
          boxShadow: '0 0 45px rgba(212, 175, 55, 0.22), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f5e6c8',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 12px rgba(212, 175, 55, 0.3)',
          portraitBorder: '#d4af37',
          portraitShadow: '0 0 16px rgba(212, 175, 55, 0.3)',
          accentBg: 'linear-gradient(90deg, #475569 0%, #d4af37 50%, #94a3b8 100%)'
        },
        'Aristotle': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(201, 169, 110, 0.18) 0%, transparent 55%), linear-gradient(135deg, #171512 0%, #2b251d 60%, #0d0d0d 100%)',
          borderColor: '#c9a96e',
          boxShadow: '0 0 45px rgba(201, 169, 110, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ebd8b7',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#c9a96e',
          portraitShadow: '0 0 16px rgba(201, 169, 110, 0.35)',
          accentBg: 'linear-gradient(90deg, #785a3a 0%, #c9a96e 50%, #f5ebd6 100%)'
        },
        'Jean-Paul Sartre': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(184, 151, 66, 0.18) 0%, transparent 55%), linear-gradient(135deg, #1c1511 0%, #0f0b09 100%)',
          borderColor: '#b89742',
          boxShadow: '0 0 45px rgba(184, 151, 66, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ebdcb9',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 12px rgba(184, 151, 66, 0.38)',
          portraitBorder: '#b89742',
          portraitShadow: '0 0 16px rgba(184, 151, 66, 0.35)',
          accentBg: 'linear-gradient(90deg, #78350f 0%, #b89742 50%, #d6d3d1 100%)'
        },
        'Simone de Beauvoir': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(216, 112, 173, 0.2) 0%, transparent 55%), linear-gradient(135deg, #18091a 0%, #2e1030 60%, #0c040d 100%)',
          borderColor: '#d870ad',
          boxShadow: '0 0 45px rgba(216, 112, 173, 0.26), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fce4ec',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(216, 112, 173, 0.42)',
          portraitBorder: '#d870ad',
          portraitShadow: '0 0 16px rgba(216, 112, 173, 0.35)',
          accentBg: 'linear-gradient(90deg, #9d174d 0%, #d870ad 50%, #f9a8d4 100%)'
        },
        'Michel Foucault': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(155, 93, 229, 0.2) 0%, transparent 55%), linear-gradient(135deg, #100a1c 0%, #1e1430 60%, #08050e 100%)',
          borderColor: '#9b5de5',
          boxShadow: '0 0 45px rgba(155, 93, 229, 0.26), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f3e8ff',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(155, 93, 229, 0.45)',
          portraitBorder: '#9b5de5',
          portraitShadow: '0 0 16px rgba(155, 93, 229, 0.35)',
          accentBg: 'linear-gradient(90deg, #5b21b6 0%, #9b5de5 50%, #c084fc 100%)'
        },
        'Milan Kundera': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(129, 199, 132, 0.16) 0%, transparent 55%), linear-gradient(135deg, #101511 0%, #19241b 60%, #0b0e0c 100%)',
          borderColor: '#81c784',
          boxShadow: '0 0 45px rgba(129, 199, 132, 0.22), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e8f5e9',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 10px rgba(129, 199, 132, 0.3)',
          portraitBorder: '#81c784',
          portraitShadow: '0 0 16px rgba(129, 199, 132, 0.3)',
          accentBg: 'linear-gradient(90deg, #388e3c 0%, #81c784 50%, #e2e8f0 100%)'
        },
        'Khổng Tử': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(181, 138, 62, 0.2) 0%, transparent 55%), linear-gradient(135deg, #16120e 0%, #2b1f16 60%, #0d0d0d 100%)',
          borderColor: '#b58a3e',
          boxShadow: '0 0 45px rgba(181, 138, 62, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e6d5bc',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#b58a3e',
          portraitShadow: '0 0 16px rgba(181, 138, 62, 0.35)',
          accentBg: 'linear-gradient(90deg, #785a3a 0%, #b58a3e 50%, #fde68a 100%)'
        },
        'Thích-ca Mâu-ni': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(255, 179, 0, 0.22) 0%, transparent 55%), linear-gradient(135deg, #1c0e00 0%, #301a02 60%, #0d0600 100%)',
          borderColor: '#ffb300',
          boxShadow: '0 0 50px rgba(255, 179, 0, 0.32), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffe082',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 14px rgba(255, 179, 0, 0.45)',
          portraitBorder: '#ffb300',
          portraitShadow: '0 0 18px rgba(255, 179, 0, 0.4)',
          accentBg: 'linear-gradient(90deg, #b45309 0%, #ffb300 50%, #fef08a 100%)'
        },
        'Zarathustra': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 163, 115, 0.2) 0%, transparent 55%), linear-gradient(135deg, #1b120c 0%, #2e1d13 60%, #0d0906 100%)',
          borderColor: '#d4a373',
          boxShadow: '0 0 45px rgba(212, 163, 115, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f5ebd6',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 12px rgba(212, 163, 115, 0.4)',
          portraitBorder: '#d4a373',
          portraitShadow: '0 0 16px rgba(212, 163, 115, 0.35)',
          accentBg: 'linear-gradient(90deg, #9a3412 0%, #d4a373 50%, #f97316 100%)'
        },
        // ─── NHÓM 3: LỊCH SỬ / QUÂN SỰ ───
        'Napoleon Bonaparte': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 175, 55, 0.2) 0%, transparent 55%), linear-gradient(135deg, #091326 0%, #152647 60%, #080d1a 100%)',
          borderColor: '#d4af37',
          boxShadow: '0 0 45px rgba(212, 175, 55, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffd700',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#d4af37',
          portraitShadow: '0 0 16px rgba(212, 175, 55, 0.35)',
          accentBg: 'linear-gradient(90deg, #1d4ed8 0%, #f8fafc 35%, #dc2626 65%, #d4af37 100%)'
        },
        'Julius Caesar': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 175, 55, 0.2) 0%, transparent 55%), linear-gradient(135deg, #14081c 0%, #230d30 60%, #08030b 100%)',
          borderColor: '#d4af37',
          boxShadow: '0 0 45px rgba(212, 175, 55, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f3e3b3',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#d4af37',
          portraitShadow: '0 0 16px rgba(212, 175, 55, 0.35)',
          accentBg: 'linear-gradient(90deg, #6b21a8 0%, #d4af37 50%, #b91c1c 100%)'
        },
        'Thiên hoàng Minh Trị': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(188, 0, 45, 0.22) 0%, transparent 55%), linear-gradient(135deg, #1c0307 0%, #2e050c 60%, #0d0103 100%)',
          borderColor: '#bc002d',
          boxShadow: '0 0 45px rgba(188, 0, 45, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffccd2',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#bc002d',
          portraitShadow: '0 0 16px rgba(188, 0, 45, 0.35), 0 0 0 2px rgba(212, 175, 55, 0.3)',
          accentBg: 'linear-gradient(90deg, #bc002d 0%, #f8fafc 50%, #d4af37 100%)'
        },
        'Trần Hưng Đạo': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 175, 55, 0.2) 0%, transparent 55%), linear-gradient(135deg, #24070a 0%, #3a0d12 60%, #100204 100%)',
          borderColor: '#d4af37',
          boxShadow: '0 0 45px rgba(212, 175, 55, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffd700',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#d4af37',
          portraitShadow: '0 0 16px rgba(212, 175, 55, 0.35)',
          accentBg: 'linear-gradient(90deg, #991b1b 0%, #d4af37 50%, #7f1d1d 100%)'
        },
        'Lê Thái Tổ': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 175, 55, 0.22) 0%, transparent 55%), linear-gradient(135deg, #1c1505 0%, #2e2107 60%, #0f0b02 100%)',
          borderColor: '#d4af37',
          boxShadow: '0 0 45px rgba(212, 175, 55, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ffd700',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#d4af37',
          portraitShadow: '0 0 16px rgba(212, 175, 55, 0.35)',
          accentBg: 'linear-gradient(90deg, #92400e 0%, #facc15 50%, #10b981 100%)'
        },
        'Tư Mã Thiên': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(201, 169, 110, 0.18) 0%, transparent 55%), linear-gradient(135deg, #16120e 0%, #2b1f16 60%, #0d0d0d 100%)',
          borderColor: '#c9a96e',
          boxShadow: '0 0 45px rgba(201, 169, 110, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e6d5bc',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85)',
          portraitBorder: '#c9a96e',
          portraitShadow: '0 0 16px rgba(201, 169, 110, 0.35)',
          accentBg: 'linear-gradient(90deg, #785a3a 0%, #c9a96e 50%, #d6d3d1 100%)'
        },
        'Adolf Hitler': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(191, 29, 29, 0.22) 0%, transparent 55%), linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 60%, #050505 100%)',
          borderColor: '#bf1d1d',
          boxShadow: '0 0 38px rgba(191, 29, 29, 0.3), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f5f5f5',
          titleShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 10px rgba(191, 29, 29, 0.5)',
          portraitBorder: '#bf1d1d',
          portraitShadow: '0 0 16px rgba(191, 29, 29, 0.4)',
          accentBg: 'linear-gradient(90deg, #333333 0%, #bf1d1d 50%, #111111 100%)'
        },
        'Leonardo da Vinci': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 163, 115, 0.2) 0%, transparent 55%), linear-gradient(135deg, #1c150d 0%, #2a1f14 55%, #0f0b07 100%)',
          borderColor: '#d4a373',
          boxShadow: '0 0 42px rgba(212, 163, 115, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef3c7',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 12px rgba(245, 158, 11, 0.35)',
          portraitBorder: '#d4a373',
          portraitShadow: '0 0 16px rgba(212, 163, 115, 0.4)',
          accentBg: 'linear-gradient(90deg, #78350f 0%, #d4a373 50%, #f59e0b 100%)'
        },
        'Nikola Tesla': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(56, 189, 248, 0.22) 0%, transparent 55%), linear-gradient(135deg, #090d1f 0%, #111936 55%, #060914 100%)',
          borderColor: '#38bdf8',
          boxShadow: '0 0 44px rgba(56, 189, 248, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#e0f2fe',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 14px rgba(56, 189, 248, 0.5)',
          portraitBorder: '#38bdf8',
          portraitShadow: '0 0 18px rgba(56, 189, 248, 0.45)',
          accentBg: 'linear-gradient(90deg, #1e3a8a 0%, #38bdf8 50%, #a78bfa 100%)'
        },
        'Thành Cát Tư Hãn': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(217, 119, 6, 0.2) 0%, transparent 55%), linear-gradient(135deg, #09141c 0%, #132634 55%, #070e14 100%)',
          borderColor: '#d97706',
          boxShadow: '0 0 42px rgba(217, 119, 6, 0.25), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef3c7',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 12px rgba(56, 189, 248, 0.35)',
          portraitBorder: '#d97706',
          portraitShadow: '0 0 16px rgba(217, 119, 6, 0.4)',
          accentBg: 'linear-gradient(90deg, #92400e 0%, #d97706 50%, #38bdf8 100%)'
        },
        'Alexander Đại Đế': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(234, 179, 8, 0.2) 0%, transparent 55%), linear-gradient(135deg, #081524 0%, #15243b 55%, #0a0f18 100%)',
          borderColor: '#eab308',
          boxShadow: '0 0 44px rgba(234, 179, 8, 0.26), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef9c3',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 12px rgba(234, 179, 8, 0.4)',
          portraitBorder: '#eab308',
          portraitShadow: '0 0 16px rgba(234, 179, 8, 0.42)',
          accentBg: 'linear-gradient(90deg, #991b1b 0%, #eab308 50%, #1e3a8a 100%)'
        },
        'Trịnh Công Sơn': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(212, 163, 115, 0.18) 0%, transparent 55%), linear-gradient(135deg, #1b120c 0%, #2b1d14 55%, #100b08 100%)',
          borderColor: '#d4a373',
          boxShadow: '0 0 40px rgba(212, 163, 115, 0.24), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#f5ebd6',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 10px rgba(212, 163, 115, 0.35)',
          portraitBorder: '#d4a373',
          portraitShadow: '0 0 15px rgba(212, 163, 115, 0.38)',
          accentBg: 'linear-gradient(90deg, #78350f 0%, #d4a373 50%, #f5ebd6 100%)'
        },
        'Marie Curie': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(52, 211, 153, 0.22) 0%, transparent 55%), linear-gradient(135deg, #061412 0%, #0d2621 55%, #040b0a 100%)',
          borderColor: '#34d399',
          boxShadow: '0 0 44px rgba(52, 211, 153, 0.28), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#ecfdf5',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 14px rgba(52, 211, 153, 0.5)',
          portraitBorder: '#34d399',
          portraitShadow: '0 0 18px rgba(52, 211, 153, 0.45)',
          accentBg: 'linear-gradient(90deg, #065f46 0%, #34d399 50%, #e2e8f0 100%)'
        },
        'Nelson Mandela': {
          background: 'radial-gradient(ellipse at 85% 15%, rgba(250, 204, 21, 0.18) 0%, transparent 55%), linear-gradient(135deg, #081a12 0%, #102a1e 55%, #06100b 100%)',
          borderColor: '#facc15',
          boxShadow: '0 0 42px rgba(250, 204, 21, 0.24), 0 25px 65px rgba(0, 0, 0, 0.95)',
          titleColor: '#fef9c3',
          titleShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 12px rgba(250, 204, 21, 0.38)',
          portraitBorder: '#facc15',
          portraitShadow: '0 0 16px rgba(250, 204, 21, 0.4)',
          accentBg: 'linear-gradient(90deg, #dc2626 0%, #facc15 50%, #0284c7 100%)'
        }
      };

      if (SPECIAL_PROFILE_THEMES[title]) {
        const th = SPECIAL_PROFILE_THEMES[title];
        modalEl.style.background = th.background;
        modalEl.style.borderColor = th.borderColor;
        modalEl.style.boxShadow = th.boxShadow;
        titleEl.style.color = th.titleColor;
        titleEl.style.fontFamily = "'Playfair Display', serif";
        titleEl.style.textShadow = th.titleShadow;
        portraitEl.style.borderColor = th.portraitBorder;
        portraitEl.style.boxShadow = th.portraitShadow;
        accentEl.style.background = th.accentBg;
        accentEl.style.height = '3px';
        accentEl.style.borderRadius = '2px';
      }

      // Inject background decor elements if special
      if (FEATURED_TITLES.has(title)) {
        const decor = document.createElement('div');
        decor.id = 'modal-bg-decor';
        decor.style.position = 'absolute';
        decor.style.top = '0';
        decor.style.left = '0';
        decor.style.width = '100%';
        decor.style.height = '100%';
        decor.style.pointerEvents = 'none';
        decor.style.zIndex = '0';
        decor.style.borderRadius = '12px';
        decor.style.overflow = 'hidden';

        const appendSplitSvgDecor = (topInner, bottomInner, bottomHeight = 36) => {
          const topSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          topSvg.setAttribute('viewBox', '0 0 580 110');
          topSvg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
          topSvg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:auto;max-height:110px;';
          topSvg.innerHTML = topInner;
          decor.appendChild(topSvg);

          if (bottomInner) {
            const botSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            botSvg.setAttribute('viewBox', `0 0 580 ${bottomHeight}`);
            botSvg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
            botSvg.style.cssText = `position:absolute;bottom:8px;left:0;width:100%;height:auto;max-height:${bottomHeight}px;`;
            botSvg.innerHTML = bottomInner;
            decor.appendChild(botSvg);
          }
        };

        if (title === 'Albert Einstein') {
          appendSplitSvgDecor(`
            <!-- Top Left: Space-Time Coordinate Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#bd93f9" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#00e5ff" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#00e5ff" />
            </g>
            <!-- Top Right Sector: Glowing Atom Orbitals & E=mc² -->
            <g transform="translate(466, 52)">
              <ellipse cx="0" cy="0" rx="34" ry="12" stroke="rgba(189, 147, 249, 0.45)" fill="none" stroke-width="1.2" transform="rotate(30)" />
              <ellipse cx="0" cy="0" rx="34" ry="12" stroke="rgba(0, 229, 255, 0.45)" fill="none" stroke-width="1.2" transform="rotate(-30)" />
              <ellipse cx="0" cy="0" rx="34" ry="12" stroke="rgba(255, 255, 255, 0.25)" fill="none" stroke-width="1.1" transform="rotate(90)" />
              <circle cx="0" cy="0" r="4.5" fill="#00e5ff" />
              <circle cx="29" cy="-16" r="2.3" fill="#bd93f9" />
              <circle cx="-29" cy="16" r="2" fill="#ffffff" />
              <text x="0" y="42" font-family="'Courier New', monospace" font-size="10.5" font-weight="bold" fill="rgba(0, 229, 255, 0.65)" text-anchor="middle" letter-spacing="1">E=mc²</text>
            </g>
          `, `
            <!-- Bottom Margin: Curved Space-Time Gravity Well & Annus Mirabilis -->
            <g transform="translate(36, 4)" opacity="0.52">
              <path d="M 0,18 Q 254,30 508,18" fill="none" stroke="#bd93f9" stroke-width="1.1" stroke-dasharray="4 3" />
              <line x1="0" y1="14" x2="508" y2="14" stroke="#00e5ff" stroke-width="1" />
              <text x="2" y="9" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#e8eaed" letter-spacing="2">ANNUS MIRABILIS 1905 · E=mc² · GENERAL RELATIVITY</text>
              <circle cx="504" cy="14" r="2.4" fill="#bd93f9" />
            </g>
          `, 32);
        } else if (title === 'Sigmund Freud') {
          appendSplitSvgDecor(`
            <!-- Top Left: Viennese Study Antique Brass Frame Bracket -->
            <g transform="translate(16, 16)" opacity="0.7">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#c99b52" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#7f1d1d" stroke-width="1.4" />
              <circle cx="5" cy="5" r="2" fill="#c99b52" />
            </g>
            <!-- Top Right Sector: Tripartite Psyche Astrolabe (Id - Ego - Superego) & Classical Brass Psi -->
            <g transform="translate(468, 52)">
              <circle cx="0" cy="0" r="38" fill="none" stroke="rgba(108, 142, 191, 0.22)" stroke-width="1" stroke-dasharray="2 4" />
              <circle cx="-4" cy="3" r="28" fill="rgba(127, 29, 29, 0.14)" stroke="rgba(201, 155, 82, 0.35)" stroke-width="1.2" />
              <circle cx="4" cy="-3" r="24" fill="none" stroke="rgba(108, 142, 191, 0.35)" stroke-width="1.2" stroke-dasharray="5 3" />
              <circle cx="0" cy="0" r="18" fill="rgba(29, 17, 14, 0.55)" stroke="rgba(201, 155, 82, 0.55)" stroke-width="1.4" />
              <line x1="0" y1="-34" x2="0" y2="-29" stroke="#c99b52" stroke-width="1.2" />
              <line x1="0" y1="29" x2="0" y2="34" stroke="#c99b52" stroke-width="1.2" />
              <line x1="-34" y1="0" x2="-29" y2="0" stroke="#c99b52" stroke-width="1.2" />
              <line x1="29" y1="0" x2="34" y2="0" stroke="#c99b52" stroke-width="1.2" />
              <path d="M -8,-9 L -8,-1 C -8,4.5 8,4.5 8,-1 L 8,-9 M 0,-11 L 0,10 M -4,10 L 4,10 M -10,-9 L -6,-9 M 6,-9 L 10,-9"
                    stroke="#f3e5ab" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          `, `
            <!-- Bottom Margin: Topological Depth Strata & Berggasse 19 Brass Plaque -->
            <g transform="translate(36, 4)" opacity="0.52">
              <path d="M 0,6 Q 65,1 130,6 T 260,6 T 390,6 T 508,6" fill="none" stroke="#6c8ebf" stroke-width="1" stroke-dasharray="4 3" />
              <line x1="0" y1="14" x2="508" y2="14" stroke="#c99b52" stroke-width="1.2" />
              <text x="2" y="25" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#f3e5ab" letter-spacing="2">WIEN · BERGGASSE 19 · DIE TRAUMDEUTUNG (1900) · ES · ICH · ÜBER-ICH</text>
              <circle cx="505" cy="14" r="2.5" fill="#c99b52" />
            </g>
          `, 34);
        } else if (title === 'Hồ Chí Minh') {
          appendSplitSvgDecor(`
            <!-- Top Left: Traditional Son-Mai & Dong Son Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#e6b84a" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#dc2626" stroke-width="1.5" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#facc15" />
            </g>
            <!-- Top Right Sector: Dong Son Bronze Drum Medallion & Faceted Golden Star -->
            <g transform="translate(468, 52)">
              <circle cx="0" cy="0" r="38" fill="none" stroke="rgba(230, 184, 74, 0.25)" stroke-width="1.2" />
              <circle cx="0" cy="0" r="33" fill="none" stroke="rgba(230, 184, 74, 0.4)" stroke-width="3" stroke-dasharray="1.5 3.5" />
              <circle cx="0" cy="0" r="27" fill="rgba(220, 38, 38, 0.22)" stroke="rgba(250, 204, 21, 0.45)" stroke-width="1.2" />
              <path d="M -22,22 Q -34,8 -28,-10 M 22,22 Q 34,8 28,-10" fill="none" stroke="rgba(244, 114, 182, 0.35)" stroke-width="1.4" stroke-linecap="round" />
              <polygon points="0,-19 5.5,-6 19,-6 8,2.5 12,16 0,8 -12,16 -8,2.5 -19,-6 -5.5,-6"
                       fill="rgba(250, 204, 21, 0.55)" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round" />
              <line x1="0" y1="-19" x2="0" y2="8" stroke="rgba(254, 240, 138, 0.4)" stroke-width="0.8" />
              <line x1="-19" y1="-6" x2="8" y2="2.5" stroke="rgba(254, 240, 138, 0.35)" stroke-width="0.8" />
              <line x1="19" y1="-6" x2="-8" y2="2.5" stroke="rgba(254, 240, 138, 0.35)" stroke-width="0.8" />
            </g>
          `, `
            <!-- Bottom Margin: Dong Son Frieze & Independence Motto -->
            <g transform="translate(36, 6)" opacity="0.55">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#e6b84a" stroke-width="1.2" />
              <line x1="0" y1="16" x2="508" y2="16" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Playfair Display', Georgia, serif" font-size="8.5" font-weight="bold" fill="#fde68a" letter-spacing="2.2">VIỆT NAM DÂN CHỦ CỘNG HÒA · ĐỘC LẬP · TỰ DO · HẠNH PHÚC (02·09·1945)</text>
              <polygon points="504,7 508,12 504,17 500,12" fill="#facc15" />
            </g>
          `, 28);
        } else if (title === 'Mao Trạch Đông') {
          appendSplitSvgDecor(`
            <!-- Top Left: Imperial Vermilion & Gold Seal Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#dc2626" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#facc15" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#facc15" />
            </g>
            <!-- Top Right Sector: Five Stars of the PRC Flag -->
            <g transform="translate(422, 16)">
              <path d="M 0,4 Q 44,0 88,8 L 88,66 Q 44,58 0,64 Z" fill="rgba(220, 38, 38, 0.24)" stroke="rgba(250, 204, 21, 0.4)" stroke-width="1.2" />
              <polygon points="26,14 30,26 43,26 32.5,33.5 36.5,46 26,38.5 15.5,46 19.5,33.5 9,26 22,26"
                       fill="rgba(250, 204, 21, 0.65)" stroke="#fef08a" stroke-width="1" />
              <polygon points="54,8 55.5,12.5 60,12.5 56.5,15 58,19.5 54,17 50,19.5 51.5,15 48,12.5 52.5,12.5"
                       fill="rgba(250, 204, 21, 0.6)" transform="rotate(-25 54 14)" />
              <polygon points="66,18 67.5,22.5 72,22.5 68.5,25 70,29.5 66,27 62,29.5 63.5,25 60,22.5 64.5,22.5"
                       fill="rgba(250, 204, 21, 0.6)" transform="rotate(-45 66 24)" />
              <polygon points="66,34 67.5,38.5 72,38.5 68.5,41 70,45.5 66,43 62,45.5 63.5,41 60,38.5 64.5,38.5"
                       fill="rgba(250, 204, 21, 0.6)" transform="rotate(15 66 40)" />
              <polygon points="54,46 55.5,50.5 60,50.5 56.5,53 58,57.5 54,55 50,57.5 51.5,53 48,50.5 52.5,50.5"
                       fill="rgba(250, 204, 21, 0.6)" transform="rotate(35 54 52)" />
            </g>
          `, `
            <!-- Bottom Margin: Symmetrical Tiananmen Rostrum Silhouette & Inscription -->
            <g transform="translate(36, 2)" opacity="0.5">
              <line x1="0" y1="26" x2="508" y2="26" stroke="#dc2626" stroke-width="1.5" />
              <line x1="0" y1="30" x2="508" y2="30" stroke="#facc15" stroke-width="0.9" />
              <path d="M 184,26 L 324,26 L 316,14 L 192,14 Z" fill="rgba(220, 38, 38, 0.35)" stroke="#facc15" stroke-width="0.9" />
              <path d="M 200,14 L 308,14 L 300,5 L 208,5 Z" fill="rgba(220, 38, 38, 0.45)" stroke="#facc15" stroke-width="0.9" />
              <circle cx="224" cy="24" r="2.5" fill="#facc15" />
              <circle cx="239" cy="24" r="2.5" fill="#facc15" />
              <circle cx="254" cy="23" r="3.5" fill="#facc15" />
              <circle cx="269" cy="24" r="2.5" fill="#facc15" />
              <circle cx="284" cy="24" r="2.5" fill="#facc15" />
              <line x1="168" y1="6" x2="168" y2="26" stroke="#facc15" stroke-width="1.5" />
              <line x1="164" y1="9" x2="172" y2="9" stroke="#facc15" stroke-width="1.2" />
              <line x1="340" y1="6" x2="340" y2="26" stroke="#facc15" stroke-width="1.5" />
              <line x1="336" y1="9" x2="344" y2="9" stroke="#facc15" stroke-width="1.2" />
              <text x="2" y="21" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fde047" letter-spacing="2">TIANANMEN · 01·10·1949</text>
              <text x="506" y="21" text-anchor="end" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fde047" letter-spacing="2">中華人民共和國</text>
            </g>
          `, 36);
        } else if (title === 'Adolf Hitler') {
          appendSplitSvgDecor(`
            <!-- Top Left: Stark Geometric Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#bf1d1d" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#888888" stroke-width="1.2" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#bf1d1d" />
            </g>
            <!-- Top Right Sector: Geometric Iron Cross Watermark -->
            <g transform="translate(466, 52)">
              <path d="M -5,-5 L -16,-22 Q 0,-28 16,-22 L 5,-5 L 22,-16 Q 28,0 22,16 L 5,5 L 16,22 Q 0,28 -16,22 L -5,5 L -22,16 Q -28,0 -22,-16 Z"
                    fill="rgba(255, 255, 255, 0.06)" stroke="rgba(191, 29, 29, 0.55)" stroke-width="1.3" />
              <circle cx="0" cy="0" r="3.5" fill="none" stroke="rgba(255, 255, 255, 0.35)" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Historical Period Registration -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#bf1d1d" stroke-width="1.3" />
              <line x1="0" y1="16" x2="210" y2="16" stroke="#666666" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#e5e5e5" letter-spacing="2">WEIMAR COLLAPSE · THIRD REICH · 1933–1945</text>
              <rect x="502" y="9" width="6" height="6" fill="#bf1d1d" />
            </g>
          `, 28);
        } else if (title === 'Lionel Messi') {
          appendSplitSvgDecor(`
            <!-- Top Left: Albiceleste Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#38bdf8" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#facc15" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2.2" fill="#facc15" />
            </g>
            <!-- Top Right Sector: Sol de Mayo Sunburst, Iconic #10 & 8 Ballon d'Or Stars -->
            <g transform="translate(466, 52)">
              <!-- Sol de Mayo Sun Rays (16 alternating straight/wavy rays) -->
              <g stroke="rgba(250, 204, 21, 0.35)" stroke-width="1.2">
                <line x1="0" y1="-22" x2="0" y2="-38" />
                <line x1="0" y1="22" x2="0" y2="38" />
                <line x1="-22" y1="0" x2="-38" y2="0" />
                <line x1="22" y1="0" x2="38" y2="0" />
                <line x1="15.5" y1="-15.5" x2="26.8" y2="-26.8" />
                <line x1="-15.5" y1="15.5" x2="-26.8" y2="26.8" />
                <line x1="-15.5" y1="-15.5" x2="-26.8" y2="-26.8" />
                <line x1="15.5" y1="15.5" x2="26.8" y2="26.8" />
              </g>
              <!-- 8 Ballon d'Or Golden Orbs orbiting the Sun Ring -->
              <circle cx="0" cy="-29" r="2" fill="#fde047" />
              <circle cx="20.5" cy="-20.5" r="2" fill="#fde047" />
              <circle cx="29" cy="0" r="2" fill="#fde047" />
              <circle cx="20.5" cy="20.5" r="2" fill="#fde047" />
              <circle cx="0" cy="29" r="2" fill="#fde047" />
              <circle cx="-20.5" cy="20.5" r="2" fill="#fde047" />
              <circle cx="-29" cy="0" r="2" fill="#fde047" />
              <circle cx="-20.5" cy="-20.5" r="2" fill="#fde047" />
              <!-- Albiceleste Crest Ring & #10 -->
              <circle cx="0" cy="0" r="20" fill="rgba(56, 189, 248, 0.16)" stroke="#38bdf8" stroke-width="1.4" />
              <circle cx="0" cy="0" r="15" fill="rgba(7, 27, 51, 0.6)" stroke="rgba(250, 204, 21, 0.65)" stroke-width="1.1" />
              <text x="0" y="5.5" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-size="16" font-weight="bold" fill="#fef08a">10</text>
            </g>
          `, `
            <!-- Bottom Margin: Free-Kick Arc, Pitch Center Line & World Champion Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <path d="M 380,14 Q 445,-2 504,12" fill="none" stroke="#facc15" stroke-width="1.2" stroke-dasharray="3 2" />
              <circle cx="505" cy="12" r="2.6" fill="#fef08a" />
              <line x1="0" y1="12" x2="508" y2="12" stroke="#38bdf8" stroke-width="1.2" />
              <line x1="0" y1="16" x2="240" y2="16" stroke="#facc15" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fef08a" letter-spacing="2">LA PULGA · 8× BALLON D'OR · CAMPEÓN DEL MUNDO 2022</text>
            </g>
          `, 28);
        } else if (title === 'Chu Nguyên Chương') {
          appendSplitSvgDecor(`
            <!-- Top Left: Ming Dynasty Crimson & Gold Lacquer Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#eab308" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#b91c1c" stroke-width="1.5" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#facc15" />
            </g>
            <!-- Top Right Sector: Ming Imperial Mian Crown (Bình Thiên Quan) & Vermilion Seal Stamp "明" -->
            <g transform="translate(466, 50)">
              <!-- Imperial Crimson Seal Stamp Backdrop -->
              <rect x="-28" y="-18" width="56" height="52" rx="4" fill="rgba(185, 28, 28, 0.25)" stroke="rgba(234, 179, 8, 0.45)" stroke-width="1.3" />
              <rect x="-24" y="-14" width="48" height="44" rx="2" fill="none" stroke="rgba(234, 179, 8, 0.25)" stroke-width="0.8" />
              <!-- Bình Thiên Quan (Flat Imperial Mian Crown Board + 6 Hanging Jade Tassels) -->
              <line x1="-26" y1="-22" x2="26" y2="-22" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" />
              <path d="M -14,-22 L -11,-28 L 11,-28 L 14,-22 Z" fill="rgba(234, 179, 8, 0.35)" stroke="#fde047" stroke-width="1" />
              <line x1="-18" y1="-22" x2="-18" y2="-13" stroke="#facc15" stroke-width="1" stroke-dasharray="1.5 1.5" />
              <line x1="-9" y1="-22" x2="-9" y2="-13" stroke="#facc15" stroke-width="1" stroke-dasharray="1.5 1.5" />
              <line x1="0" y1="-22" x2="0" y2="-13" stroke="#facc15" stroke-width="1" stroke-dasharray="1.5 1.5" />
              <line x1="9" y1="-22" x2="9" y2="-13" stroke="#facc15" stroke-width="1" stroke-dasharray="1.5 1.5" />
              <line x1="18" y1="-22" x2="18" y2="-13" stroke="#facc15" stroke-width="1" stroke-dasharray="1.5 1.5" />
              <!-- Seal Script Character "明" (Ming) inside the Vermilion Stamp -->
              <text x="0" y="18" text-anchor="middle" font-family="'Noto Serif SC', 'PMingLiU', serif" font-size="27" font-weight="bold" fill="rgba(253, 224, 71, 0.65)">明</text>
            </g>
          `, `
            <!-- Bottom Margin: Ming Great Wall Battlements & Hongwu Inscription -->
            <g transform="translate(36, 4)" opacity="0.52">
              <!-- Great Wall crenellations spanning full width -->
              <path d="M 0,24 L 0,16 L 14,16 L 14,20 L 28,20 L 28,16 L 42,16 L 42,20 L 56,20 L 56,16 L 70,16 L 70,24
                       M 190,24 L 190,14 L 204,14 L 204,19 L 218,19 L 218,14 L 232,14 L 232,19 L 246,19 L 246,14 L 260,14 L 260,19 L 274,19 L 274,14 L 288,14 L 288,19 L 302,19 L 302,14 L 316,14 L 316,24
                       M 438,24 L 438,16 L 452,16 L 452,20 L 466,20 L 466,16 L 480,16 L 480,20 L 494,20 L 494,16 L 508,16 L 508,24"
                    fill="none" stroke="rgba(234, 179, 8, 0.45)" stroke-width="1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#eab308" stroke-width="1.2" />
              <line x1="0" y1="28" x2="508" y2="28" stroke="#b91c1c" stroke-width="1.4" />
              <text x="2" y="10" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fde047" letter-spacing="2">MING DYNASTY · 1368</text>
              <text x="506" y="10" text-anchor="end" font-family="'Noto Serif SC', serif" font-size="9" font-weight="bold" fill="#fde047" letter-spacing="2.5">大明洪武 · 朱元璋</text>
            </g>
          `, 34);
        } else if (title === 'Joseph Stalin') {
          appendSplitSvgDecor(`
            <!-- Top Right Sector: State Emblem of the USSR (Golden Wheat Sheaves & Spasskaya Ruby Star) -->
            <g transform="translate(438, 12)">
              <circle cx="36" cy="42" r="32" fill="rgba(211, 47, 47, 0.12)" stroke="rgba(255, 215, 0, 0.25)" stroke-width="0.8" stroke-dasharray="3 3" />
              <path d="M 36,72 C 16,70 8,50 12,30 C 14,24 18,18 24,14" 
                    fill="none" stroke="#ffd700" stroke-width="1.8" stroke-linecap="round" />
              <g fill="#ffd700" opacity="0.85">
                <ellipse cx="12" cy="52" rx="3" ry="1.8" transform="rotate(-40, 12, 52)" />
                <ellipse cx="9" cy="42" rx="3" ry="1.8" transform="rotate(-20, 9, 42)" />
                <ellipse cx="10" cy="32" rx="3" ry="1.8" transform="rotate(5, 10, 32)" />
                <ellipse cx="15" cy="23" rx="3" ry="1.8" transform="rotate(25, 15, 23)" />
                <ellipse cx="21" cy="16" rx="2.8" ry="1.6" transform="rotate(45, 21, 16)" />
              </g>
              <path d="M 36,72 C 56,70 64,50 60,30 C 58,24 54,18 48,14" 
                    fill="none" stroke="#ffd700" stroke-width="1.8" stroke-linecap="round" />
              <g fill="#ffd700" opacity="0.85">
                <ellipse cx="60" cy="52" rx="3" ry="1.8" transform="rotate(40, 60, 52)" />
                <ellipse cx="63" cy="42" rx="3" ry="1.8" transform="rotate(20, 63, 42)" />
                <ellipse cx="62" cy="32" rx="3" ry="1.8" transform="rotate(-5, 62, 32)" />
                <ellipse cx="57" cy="23" rx="3" ry="1.8" transform="rotate(-25, 57, 23)" />
                <ellipse cx="51" cy="16" rx="2.8" ry="1.6" transform="rotate(-45, 51, 16)" />
              </g>
              <path d="M 26,71 Q 36,76 46,71 Q 48,77 36,79 Q 24,77 26,71 Z" fill="#d32f2f" stroke="#ffd700" stroke-width="1" />
              <polygon points="36,5 38.5,12 46,12 40,16.5 42.5,23.5 36,19 29.5,23.5 32,16.5 26,12 33.5,12" 
                       fill="#d32f2f" stroke="#ffd700" stroke-width="1.2" />
              <g transform="translate(36, 44)">
                <path d="M -10,8 C -15,-4 -5,-14 7,-13 C 14,-12 12,-5 7,0 C 2,4 -3,6 -8,6" 
                      stroke="#ffd700" stroke-width="2.2" fill="none" stroke-linecap="round" />
                <path d="M -8,6 L -12,12" stroke="#ffd700" stroke-width="2.4" stroke-linecap="round" />
                <path d="M -7,11 L 5,-3 M 2,-5 L 7,-1 M 8,-2 L 4,-6 M -7,11 L -10,14" 
                      stroke="#ffd700" stroke-width="2.2" fill="none" stroke-linecap="round" />
              </g>
            </g>
            <!-- Top Left Corner: Imperial Soviet Golden Star Corner Rivet -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,26 L 0,0 L 26,0" fill="none" stroke="#d32f2f" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#ffd700" stroke-width="1.4" />
              <polygon points="5,5 6,2 7,5 10,6 7,7 6,10 5,7 2,6" fill="#ffd700" />
            </g>
          `, `
            <!-- Bottom Margin: Monumental CCCP State Ribbon & Border -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d32f2f" stroke-width="1.8" />
              <line x1="0" y1="16" x2="508" y2="16" stroke="#ffd700" stroke-width="0.8" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="9" font-weight="bold" fill="rgba(255, 215, 0, 0.85)" letter-spacing="3">CCCP · СОЮЗ СОВЕТСКИХ СОЦИАЛИСТИЧЕСКИХ РЕСПУБЛИК</text>
              <circle cx="508" cy="12" r="2.5" fill="#ffd700" />
            </g>
          `, 28);
        } else if (title === 'Phan Châu Trinh') {
          appendSplitSvgDecor(`
            <!-- Top Left: Duy Tan Classical Seal Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#14b8a6" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#eab308" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#eab308" />
            </g>
            <!-- Top Right Sector: Open Duy Tan Book of Enlightenment & "新" (New / Renewal) Stamp -->
            <g transform="translate(466, 52)">
              <!-- Subtle Dawn Rays behind the Book -->
              <line x1="0" y1="-16" x2="0" y2="-32" stroke="rgba(234, 179, 8, 0.4)" stroke-width="1.3" />
              <line x1="-18" y1="-12" x2="-28" y2="-24" stroke="rgba(234, 179, 8, 0.35)" stroke-width="1.2" />
              <line x1="18" y1="-12" x2="28" y2="-24" stroke="rgba(234, 179, 8, 0.35)" stroke-width="1.2" />
              <!-- Open Book Pages -->
              <path d="M -30,18 Q -15,12 0,18 Q 15,12 30,18 L 30,-8 Q 15,-14 0,-8 Q -15,-14 -30,-8 Z"
                    fill="rgba(20, 184, 166, 0.14)" stroke="#14b8a6" stroke-width="1.4" stroke-linejoin="round" />
              <line x1="0" y1="-8" x2="0" y2="18" stroke="#eab308" stroke-width="1.2" />
              <!-- Calligraphic "新" (Tân - Duy Tân Renewal) Seal -->
              <circle cx="0" cy="-16" r="11" fill="rgba(25, 18, 11, 0.7)" stroke="rgba(234, 179, 8, 0.6)" stroke-width="1.1" />
              <text x="0" y="-12" text-anchor="middle" font-family="'Noto Serif SC', serif" font-size="13" font-weight="bold" fill="#fde047">新</text>
            </g>
          `, `
            <!-- Bottom Margin: Three Pillars of Duy Tan Enlightenment -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#14b8a6" stroke-width="1.2" />
              <line x1="0" y1="16" x2="250" y2="16" stroke="#eab308" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Playfair Display', Georgia, serif" font-size="8.5" font-weight="bold" fill="#fef3c7" letter-spacing="2">KHAI DÂN TRÍ · CHẤN DÂN KHÍ · HẬU DÂN SINH (DUY TÂN 1906)</text>
              <circle cx="504" cy="12" r="2.5" fill="#eab308" />
            </g>
          `, 28);
        } else if (title === 'Lê Thái Tổ') {
          appendSplitSvgDecor(`
            <!-- Top Left: Lam Son Royal Gold Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4af37" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#10b981" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#ffd700" />
            </g>
            <!-- Top Right Sector: Thuan Thien Sword & Golden Turtle Crest -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="32" fill="rgba(16, 185, 129, 0.1)" stroke="rgba(212, 175, 55, 0.35)" stroke-width="1" stroke-dasharray="3 3" />
              <path d="M 0,-28 L 3.5,-18 L 2.5,10 L -2.5,10 L -3.5,-18 Z" fill="rgba(255, 215, 0, 0.45)" stroke="#ffd700" stroke-width="1.2" />
              <line x1="-11" y1="10" x2="11" y2="10" stroke="#ffd700" stroke-width="2" stroke-linecap="round" />
              <line x1="0" y1="10" x2="0" y2="21" stroke="#ffd700" stroke-width="2.2" />
              <circle cx="0" cy="23" r="2.5" fill="#10b981" stroke="#ffd700" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Hoan Kiem Ripples & Thuan Thien 1428 -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d4af37" stroke-width="1.2" />
              <line x1="0" y1="16" x2="250" y2="16" stroke="#10b981" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ffd700" letter-spacing="2">LAM SƠN KHỞI NGHĨA · THUẬN THIÊN KIẾM 1428</text>
              <circle cx="504" cy="12" r="2.5" fill="#10b981" />
            </g>
          `, 28);
        } else if (title === 'Khổng Tử') {
          appendSplitSvgDecor(`
            <!-- Top Left: Classical Confucian Jade Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#b58a3e" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#fde68a" stroke-width="1.2" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#b58a3e" />
            </g>
            <!-- Top Right Sector: Jade Bi Medallion & Calligraphic "仁" (Benevolence) -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="34" fill="rgba(181, 138, 62, 0.12)" stroke="rgba(181, 138, 62, 0.45)" stroke-width="1.4" />
              <circle cx="0" cy="0" r="28" fill="none" stroke="rgba(230, 213, 188, 0.25)" stroke-width="0.9" stroke-dasharray="3 3" />
              <text x="0" y="11" text-anchor="middle" font-family="'Noto Serif SC', 'PMingLiU', serif" font-size="30" font-weight="bold" fill="rgba(230, 213, 188, 0.72)">仁</text>
            </g>
          `, `
            <!-- Bottom Margin: Analects Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#b58a3e" stroke-width="1.2" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#fde68a" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#e6d5bc" letter-spacing="2">論語 · LUẬN NGỮ · KHẮC KỶ PHỤC LỄ VI NHÂN</text>
              <circle cx="504" cy="12" r="2.4" fill="#b58a3e" />
            </g>
          `, 28);
        } else if (title === 'Thích-ca Mâu-ni') {
          appendSplitSvgDecor(`
            <!-- Top Left: Bodhi Dharma Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#ffb300" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#fef08a" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#ffb300" />
            </g>
            <!-- Top Right Sector: 8-Spoked Dharmachakra (Wheel of Dharma) & Lotus Pedestal -->
            <g transform="translate(466, 50)">
              <circle cx="0" cy="0" r="26" fill="rgba(255, 179, 0, 0.1)" stroke="#ffb300" stroke-width="1.6" />
              <circle cx="0" cy="0" r="6" fill="rgba(255, 179, 0, 0.35)" stroke="#ffe082" stroke-width="1.2" />
              <line x1="0" y1="-26" x2="0" y2="26" stroke="#ffb300" stroke-width="1.2" />
              <line x1="-26" y1="0" x2="26" y2="0" stroke="#ffb300" stroke-width="1.2" />
              <line x1="-18.4" y1="-18.4" x2="18.4" y2="18.4" stroke="#ffb300" stroke-width="1.2" />
              <line x1="18.4" y1="-18.4" x2="-18.4" y2="18.4" stroke="#ffb300" stroke-width="1.2" />
              <path d="M -22,30 Q -12,24 0,30 Q 12,24 22,30" fill="none" stroke="#ffe082" stroke-width="1.3" />
            </g>
          `, `
            <!-- Bottom Margin: Bodh Gaya & Four Noble Truths -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#ffb300" stroke-width="1.2" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#fef08a" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ffe082" letter-spacing="2">BODH GAYA · TỨ DIỆU ĐẾ · BÁT CHÍNH ĐẠO</text>
              <circle cx="504" cy="12" r="2.5" fill="#ffb300" />
            </g>
          `, 28);
        } else if (title === 'J. Robert Oppenheimer') {
          appendSplitSvgDecor(`
            <!-- Top Left: Manhattan Project Los Alamos Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#ff7700" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#fde047" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#ff7700" />
            </g>
            <!-- Top Right Sector: Nuclear Fission Core & Shockwave Rings -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="36" fill="none" stroke="rgba(255, 119, 0, 0.2)" stroke-width="1" stroke-dasharray="3 3" />
              <circle cx="0" cy="0" r="26" fill="rgba(255, 119, 0, 0.1)" stroke="rgba(255, 119, 0, 0.4)" stroke-width="1.2" />
              <path d="M 0,0 L -11,-19 A 22,22 0 0,1 11,-19 Z" fill="rgba(255, 119, 0, 0.45)" />
              <path d="M 0,0 L 22,0 A 22,22 0 0,1 11,19 Z" fill="rgba(255, 119, 0, 0.45)" />
              <path d="M 0,0 L -11,19 A 22,22 0 0,1 -22,0 Z" fill="rgba(255, 119, 0, 0.45)" />
              <circle cx="0" cy="0" r="5" fill="#fde047" stroke="#120d0a" stroke-width="1.5" />
            </g>
          `, `
            <!-- Bottom Margin: Trinity Test Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#ff7700" stroke-width="1.2" />
              <line x1="0" y1="16" x2="220" y2="16" stroke="#fde047" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#ffb366" letter-spacing="2">TRINITY TEST · 16·07·1945 · LOS ALAMOS</text>
              <circle cx="504" cy="12" r="2.5" fill="#ff7700" />
            </g>
          `, 28);
        } else if (title === 'Immanuel Kant') {
          appendSplitSvgDecor(`
            <!-- Top Left: Königsberg Enlightenment Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4af37" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#94a3b8" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2" fill="#f5e6c8" />
            </g>
            <!-- Top Right Sector: Starry Heavens Above & Moral Law Within -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="34" fill="none" stroke="rgba(212, 175, 55, 0.25)" stroke-width="1" stroke-dasharray="2 3" />
              <path d="M -22,-14 L -6,-20 L 10,-12 L 24,-22 M -6,-20 L -2,-4 L 14,2" fill="none" stroke="rgba(212, 175, 55, 0.45)" stroke-width="1" />
              <circle cx="-22" cy="-14" r="2" fill="#f5e6c8" />
              <circle cx="-6" cy="-20" r="2.4" fill="#d4af37" />
              <circle cx="10" cy="-12" r="2" fill="#f5e6c8" />
              <circle cx="24" cy="-22" r="2.2" fill="#d4af37" />
              <circle cx="-2" cy="-4" r="1.8" fill="#f5e6c8" />
              <circle cx="14" cy="2" r="2" fill="#d4af37" />
              <line x1="-20" y1="18" x2="20" y2="18" stroke="#d4af37" stroke-width="1.4" />
              <line x1="0" y1="8" x2="0" y2="26" stroke="#d4af37" stroke-width="1.4" />
            </g>
          `, `
            <!-- Bottom Margin: Sapere Aude & Königsberg 1781 -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d4af37" stroke-width="1.2" />
              <line x1="0" y1="16" x2="240" y2="16" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#f5e6c8" letter-spacing="2">SAPERE AUDE · KÖNIGSBERG · KRITIK DER REINEN VERNUNFT (1781)</text>
              <circle cx="504" cy="12" r="2.4" fill="#d4af37" />
            </g>
          `, 28);
        } else if (title === 'Aristotle') {
          appendSplitSvgDecor(`
            <!-- Top Left: Hellenic Doric Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#c9a96e" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#785a3a" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#ebd8b7" />
            </g>
            <!-- Top Right Sector: Lyceum Doric Column & Laurel Wreath -->
            <g transform="translate(466, 52)">
              <path d="M -26,18 Q -34,0 -22,-18 M 26,18 Q 34,0 22,-18" fill="none" stroke="rgba(201, 169, 110, 0.55)" stroke-width="1.8" stroke-linecap="round" />
              <rect x="-15" y="-16" width="30" height="4" rx="1" fill="rgba(201, 169, 110, 0.35)" stroke="#c9a96e" stroke-width="1" />
              <rect x="-11" y="-12" width="22" height="30" fill="rgba(201, 169, 110, 0.12)" stroke="#c9a96e" stroke-width="1.2" />
              <line x1="-5" y1="-12" x2="-5" y2="18" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1" />
              <line x1="0" y1="-12" x2="0" y2="18" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1" />
              <line x1="5" y1="-12" x2="5" y2="18" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1" />
              <rect x="-15" y="18" width="30" height="4" rx="1" fill="rgba(201, 169, 110, 0.35)" stroke="#c9a96e" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Greek Meander Key & Lyceum Athens -->
            <g transform="translate(36, 4)" opacity="0.54">
              <path d="M 0,20 L 20,20 L 20,12 L 10,12 L 10,16 L 15,16 M 24,20 L 44,20 L 44,12 L 34,12 L 34,16 L 39,16
                       M 464,20 L 484,20 L 484,12 L 474,12 L 474,16 L 479,16 M 488,20 L 508,20 L 508,12 L 498,12 L 498,16 L 503,16"
                    fill="none" stroke="rgba(201, 169, 110, 0.5)" stroke-width="1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#c9a96e" stroke-width="1.2" />
              <text x="254" y="12" text-anchor="middle" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ebd8b7" letter-spacing="2.2">ATHENS · LYCEUM · NICOMACHEAN ETHICS</text>
            </g>
          `, 32);
        } else if (title === 'Napoleon Bonaparte') {
          appendSplitSvgDecor(`
            <!-- Top Left: French Imperial Tricolor Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4af37" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#1d4ed8" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2.2" fill="#dc2626" />
            </g>
            <!-- Top Right Sector: Imperial "N" Monogram, Laurel Wreath & Crown -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="30" fill="rgba(212, 175, 55, 0.1)" stroke="rgba(212, 175, 55, 0.5)" stroke-width="1.4" stroke-dasharray="5 2" />
              <path d="M -10,-22 L -6,-28 L 0,-23 L 6,-28 L 10,-22 Z" fill="rgba(255, 215, 0, 0.5)" stroke="#ffd700" stroke-width="1" />
              <text x="0" y="10" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-size="28" font-weight="bold" fill="#ffd700">N</text>
            </g>
          `, `
            <!-- Bottom Margin: Imperial Bees Pattern & Code Napoléon -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d4af37" stroke-width="1.3" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ffd700" letter-spacing="2">CODE NAPOLÉON · AUSTERLITZ 1805 · EMPIRE FRANÇAIS</text>
              <circle cx="504" cy="12" r="2.5" fill="#d4af37" />
            </g>
          `, 28);
        } else if (title === 'Isaac Newton') {
          appendSplitSvgDecor(`
            <!-- Top Left: Principia Geometric Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#66ccff" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#facc15" stroke-width="1.2" />
              <polygon points="5,3 8,8 2,8" fill="#66ccff" />
            </g>
            <!-- Top Right Sector: Optical Prism Dispersing White Light into Rainbow Spectrum -->
            <g transform="translate(466, 54)">
              <line x1="-42" y1="4" x2="-10" y2="-2" stroke="rgba(255, 255, 255, 0.7)" stroke-width="2" />
              <polygon points="0,-24 -22,16 22,16" fill="rgba(102, 204, 255, 0.14)" stroke="#66ccff" stroke-width="1.5" stroke-linejoin="round" />
              <line x1="9" y1="-4" x2="40" y2="-11" stroke="#ef4444" stroke-width="1.5" opacity="0.8" />
              <line x1="11" y1="-1" x2="41" y2="-4" stroke="#f59e0b" stroke-width="1.5" opacity="0.8" />
              <line x1="12" y1="2" x2="42" y2="3" stroke="#10b981" stroke-width="1.5" opacity="0.8" />
              <line x1="14" y1="5" x2="41" y2="10" stroke="#3b82f6" stroke-width="1.5" opacity="0.8" />
              <line x1="15" y1="8" x2="40" y2="17" stroke="#a855f7" stroke-width="1.5" opacity="0.8" />
            </g>
          `, `
            <!-- Bottom Margin: Elliptical Planetary Orbit & Principia 1687 -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#66ccff" stroke-width="1.2" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#a855f7" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#cceeff" letter-spacing="2">PHILOSOPHIÆ NATURALIS PRINCIPIA MATHEMATICA · 1687</text>
              <circle cx="504" cy="12" r="2.4" fill="#66ccff" />
            </g>
          `, 28);
        } else if (title === 'Tư Mã Thiên') {
          appendSplitSvgDecor(`
            <!-- Top Left: Han Dynasty Bamboo Scroll Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#c9a96e" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#785a3a" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#e6d5bc" />
            </g>
            <!-- Top Right Sector: Han Bamboo Slips & Calligraphy "史記" (Shiji) -->
            <g transform="translate(466, 52)">
              <rect x="-24" y="-24" width="12" height="48" rx="1.5" fill="rgba(201, 169, 110, 0.14)" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1.1" />
              <rect x="-6" y="-24" width="12" height="48" rx="1.5" fill="rgba(201, 169, 110, 0.14)" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1.1" />
              <rect x="12" y="-24" width="12" height="48" rx="1.5" fill="rgba(201, 169, 110, 0.14)" stroke="rgba(201, 169, 110, 0.45)" stroke-width="1.1" />
              <line x1="-26" y1="-12" x2="26" y2="-12" stroke="rgba(230, 213, 188, 0.4)" stroke-width="1" />
              <line x1="-26" y1="12" x2="26" y2="12" stroke="rgba(230, 213, 188, 0.4)" stroke-width="1" />
              <text x="0" y="3" text-anchor="middle" font-family="'Noto Serif SC', serif" font-size="14" font-weight="bold" fill="#e6d5bc">史記</text>
            </g>
          `, `
            <!-- Bottom Margin: Records of the Grand Historian -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#c9a96e" stroke-width="1.2" />
              <line x1="0" y1="16" x2="240" y2="16" stroke="#d6d3d1" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#e6d5bc" letter-spacing="2">史記 · SHIJÌ · RECORDS OF THE GRAND HISTORIAN</text>
              <circle cx="504" cy="12" r="2.4" fill="#c9a96e" />
            </g>
          `, 28);
        } else if (title === 'Zarathustra') {
          appendSplitSvgDecor(`
            <!-- Top Left: Ancient Persian Avestan Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4a373" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#f97316" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2" fill="#f5ebd6" />
            </g>
            <!-- Top Right Sector: Faravahar Winged Disk & Sacred Flame -->
            <g transform="translate(466, 52)">
              <path d="M -38,-4 Q -20,-12 -6,-2 L -6,8 Q -22,6 -34,12 Z" fill="rgba(212, 163, 115, 0.2)" stroke="#d4a373" stroke-width="1.2" />
              <path d="M 38,-4 Q 20,-12 6,-2 L 6,8 Q 22,6 34,12 Z" fill="rgba(212, 163, 115, 0.2)" stroke="#d4a373" stroke-width="1.2" />
              <circle cx="0" cy="3" r="8" fill="rgba(249, 115, 22, 0.22)" stroke="#f5ebd6" stroke-width="1.4" />
              <path d="M 0,-18 Q 5,-10 0,-5 Q -5,-10 0,-18 Z" fill="rgba(249, 115, 22, 0.65)" stroke="#fde047" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Avesta Sacred Motto -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d4a373" stroke-width="1.2" />
              <line x1="0" y1="16" x2="250" y2="16" stroke="#f97316" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#f5ebd6" letter-spacing="1.8">AVESTA · GOOD THOUGHTS · GOOD WORDS · GOOD DEEDS</text>
              <circle cx="504" cy="12" r="2.4" fill="#f97316" />
            </g>
          `, 28);
        } else if (title === 'Võ Nguyên Giáp') {
          appendSplitSvgDecor(`
            <!-- Top Left: Military Tactical Map Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#dc2626" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#eab308" stroke-width="1.3" />
              <polygon points="5,5 8,2 8,8" fill="#eab308" />
            </g>
            <!-- Top Right Sector: Dien Bien Phu Topographic Basin Contours & Victory Star -->
            <g transform="translate(466, 52)">
              <!-- Concentric Topographic Contour Rings (Lòng chảo Điện Biên) -->
              <ellipse cx="0" cy="4" rx="40" ry="26" fill="none" stroke="rgba(163, 230, 53, 0.16)" stroke-width="1" stroke-dasharray="4 3" transform="rotate(-12)" />
              <ellipse cx="0" cy="3" rx="31" ry="20" fill="none" stroke="rgba(234, 179, 8, 0.25)" stroke-width="1" transform="rotate(-12)" />
              <ellipse cx="0" cy="2" rx="22" ry="14" fill="rgba(220, 38, 38, 0.16)" stroke="rgba(220, 38, 38, 0.4)" stroke-width="1.1" transform="rotate(-12)" />
              <!-- Tactical Convergence Arrows (56 ngày đêm khoét núi ngủ hầm) -->
              <path d="M -36,-16 Q -22,-8 -14,-4" fill="none" stroke="#eab308" stroke-width="1.2" />
              <path d="M 36,-14 Q 22,-7 14,-4" fill="none" stroke="#eab308" stroke-width="1.2" />
              <path d="M -32,22 Q -18,14 -12,9" fill="none" stroke="#eab308" stroke-width="1.2" />
              <!-- Golden-Crimson Victory Star at the Center -->
              <polygon points="0,-16 4.5,-5 16,-5 6.5,2 10,13 0,6.5 -10,13 -6.5,2 -16,-5 -4.5,-5"
                       fill="rgba(220, 38, 38, 0.65)" stroke="#fde047" stroke-width="1.3" stroke-linejoin="round" />
            </g>
          `, `
            <!-- Bottom Margin: Northwest Mountain & Muong Thanh Basin Cross-Section -->
            <g transform="translate(36, 4)" opacity="0.52">
              <path d="M 0,24 L 45,10 L 88,18 L 135,7 L 190,22 L 318,22 L 372,8 L 420,17 L 465,11 L 508,24"
                    fill="none" stroke="rgba(163, 230, 53, 0.38)" stroke-width="1.1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#dc2626" stroke-width="1.3" />
              <line x1="0" y1="28" x2="260" y2="28" stroke="#eab308" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="254" y="17" text-anchor="middle" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fde68a" letter-spacing="2">ĐIỆN BIÊN PHỦ · 07·05·1954 · QUYẾT CHIẾN QUYẾT THẮNG</text>
            </g>
          `, 34);
        } else if (title === 'Julius Caesar') {
          appendSplitSvgDecor(`
            <!-- Top Left: Roman Imperial Purple & Gold Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4af37" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#b91c1c" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#d4af37" />
            </g>
            <!-- Top Right Sector: Roman Laurel Wreath & SPQR Standard -->
            <g transform="translate(466, 52)">
              <path d="M -28,16 Q -36,-6 -18,-24 M 28,16 Q 36,-6 18,-24" fill="none" stroke="#d4af37" stroke-width="2" stroke-linecap="round" />
              <circle cx="0" cy="0" r="21" fill="rgba(212, 175, 55, 0.14)" stroke="rgba(212, 175, 55, 0.55)" stroke-width="1.3" />
              <text x="0" y="4.5" text-anchor="middle" font-family="'Georgia', serif" font-size="12.5" font-weight="bold" fill="#f3e3b3" letter-spacing="1.5">SPQR</text>
            </g>
          `, `
            <!-- Bottom Margin: Roman Triumphal Arches & Veni Vidi Vici -->
            <g transform="translate(36, 4)" opacity="0.54">
              <path d="M 410,24 L 410,16 A 10,10 0 0,1 430,16 L 430,24 M 442,24 L 442,16 A 10,10 0 0,1 462,16 L 462,24 M 474,24 L 474,16 A 10,10 0 0,1 494,16 L 494,24"
                    fill="none" stroke="rgba(212, 175, 55, 0.48)" stroke-width="1.1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#d4af37" stroke-width="1.2" />
              <text x="2" y="13" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#f3e3b3" letter-spacing="2">VENI · VIDI · VICI · RUBICON 49 BC</text>
            </g>
          `, 32);
        } else if (title === 'Thiên hoàng Minh Trị') {
          appendSplitSvgDecor(`
            <!-- Top Left: Meiji Imperial Crimson Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#bc002d" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#d4af37" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#d4af37" />
            </g>
            <!-- Top Right Sector: 16-Petal Imperial Chrysanthemum Seal (Kikkamon) -->
            <g transform="translate(466, 52)">
              <g stroke="rgba(212, 175, 55, 0.55)" fill="rgba(188, 0, 45, 0.25)" stroke-width="1">
                <ellipse cx="0" cy="-18" rx="4" ry="12" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(45)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(90)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(135)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(180)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(225)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(270)" />
                <ellipse cx="0" cy="-18" rx="4" ry="12" transform="rotate(315)" />
              </g>
              <circle cx="0" cy="0" r="8" fill="#bc002d" stroke="#d4af37" stroke-width="1.4" />
            </g>
          `, `
            <!-- Bottom Margin: Traditional Seigaiha Waves & Meiji Restoration -->
            <g transform="translate(36, 4)" opacity="0.52">
              <path d="M 380,24 A 16,16 0 0,1 412,24 M 412,24 A 16,16 0 0,1 444,24 M 444,24 A 16,16 0 0,1 476,24 M 476,24 A 16,16 0 0,1 508,24"
                    fill="none" stroke="rgba(255, 204, 210, 0.4)" stroke-width="1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#bc002d" stroke-width="1.3" />
              <text x="2" y="13" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ffccd2" letter-spacing="2">明治維新 · MEIJI RESTORATION · 1868</text>
            </g>
          `, 32);
        } else if (title === 'Yuri Gagarin') {
          appendSplitSvgDecor(`
            <!-- Top Left: Kosmos Vostok Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#2979ff" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#ff1744" stroke-width="1.3" />
              <polygon points="5,2 6.2,4.5 9,4.5 6.8,6.2 7.5,8.8 5,7.2 2.5,8.8 3.2,6.2 1,4.5 3.8,4.5" fill="#fde047" />
            </g>
            <!-- Top Right Sector: Vostok 1 Orbital Trajectory & Earth Horizon -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="6" r="22" fill="rgba(41, 121, 255, 0.2)" stroke="#2979ff" stroke-width="1.4" />
              <ellipse cx="0" cy="4" rx="38" ry="13" fill="none" stroke="rgba(255, 255, 255, 0.45)" stroke-width="1.2" transform="rotate(-22)" />
              <g transform="translate(26, -12) rotate(-22)">
                <circle cx="0" cy="0" r="4.5" fill="#ff1744" stroke="#ffffff" stroke-width="1" />
                <line x1="-8" y1="-2" x2="-16" y2="-4" stroke="#60a5fa" stroke-width="1.2" />
                <line x1="-8" y1="2" x2="-15" y2="4" stroke="#60a5fa" stroke-width="1.2" />
              </g>
              <circle cx="-30" cy="-24" r="1.4" fill="#ffffff" />
              <circle cx="32" cy="22" r="1.2" fill="#fde047" />
            </g>
          `, `
            <!-- Bottom Margin: Vostok 1 Flight Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#2979ff" stroke-width="1.3" />
              <line x1="0" y1="16" x2="220" y2="16" stroke="#ff1744" stroke-width="1" stroke-dasharray="8 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#d8e6ff" letter-spacing="2.2">VOSTOK 1 · 12·04·1961 · ПОЕХАЛИ!</text>
              <polygon points="508,12 502,9 502,15" fill="#ff1744" />
            </g>
          `, 28);
        } else if (title === 'Kawabata Yasunari') {
          appendSplitSvgDecor(`
            <!-- Top Left: Wabi-Sabi Shoji Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#6b9071" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#f9a8d4" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2" fill="#f1f5f0" />
            </g>
            <!-- Top Right Sector: Raku Tea Bowl (Chawan), Rising Steam, Crescent Moon & Drifting Sakura/Snow -->
            <g transform="translate(466, 54)">
              <!-- Crescent Moon -->
              <path d="M -28,-22 A 14,14 0 0,1 -14,-32 A 11,11 0 0,0 -28,-22" fill="rgba(241, 245, 240, 0.35)" />
              <!-- Subtle Rising Tea Steam -->
              <path d="M -8,-4 Q -12,-14 -6,-22 M 2,-6 Q 6,-16 0,-24 M 11,-4 Q 15,-13 9,-20"
                    fill="none" stroke="rgba(241, 245, 240, 0.35)" stroke-width="1.2" stroke-linecap="round" />
              <!-- Raku Ceramic Chawan (Hand-shaped tea bowl) -->
              <path d="M -22,2 Q -22,22 0,22 Q 22,22 22,2 Z"
                    fill="rgba(58, 90, 64, 0.38)" stroke="#a3b18a" stroke-width="1.5" stroke-linejoin="round" />
              <ellipse cx="0" cy="2" rx="22" ry="4" fill="rgba(163, 177, 138, 0.2)" stroke="#e2e8f0" stroke-width="1.2" />
              <!-- Foot ring (Koudai) -->
              <path d="M -10,22 L -8,26 L 8,26 L 10,22" fill="none" stroke="#a3b18a" stroke-width="1.3" />
              <!-- Falling Sakura Petal & Snowflakes (Xứ Tuyết / Ngàn cánh hạc) -->
              <path d="M 26,-16 Q 33,-14 31,-7 Q 25,-9 26,-16 Z" fill="rgba(249, 168, 212, 0.6)" />
              <path d="M -32,6 Q -26,8 -28,14 Q -33,12 -32,6 Z" fill="rgba(249, 168, 212, 0.5)" />
              <circle cx="28" cy="12" r="1.5" fill="rgba(255, 255, 255, 0.65)" />
              <circle cx="-26" cy="-8" r="1.2" fill="rgba(255, 255, 255, 0.55)" />
              <circle cx="16" cy="-26" r="1.3" fill="rgba(255, 255, 255, 0.5)" />
            </g>
          `, `
            <!-- Bottom Margin: Yukiguni (Snow Country) Mountain Ridge & Inscription -->
            <g transform="translate(36, 4)" opacity="0.52">
              <path d="M 0,24 L 65,13 L 125,20 L 200,8 L 280,22 L 365,11 L 435,19 L 508,24"
                    fill="none" stroke="rgba(241, 245, 240, 0.38)" stroke-width="1.1" />
              <path d="M 176,12 L 200,8 L 222,12" fill="none" stroke="#f9a8d4" stroke-width="1.1" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#6b9071" stroke-width="1.2" />
              <text x="2" y="12" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#e2e8f0" letter-spacing="2">雪国 · YUKIGUNI · NOBEL LITERATURE 1968</text>
              <circle cx="504" cy="24" r="2.2" fill="#f9a8d4" />
            </g>
          `, 32);
        } else if (title === 'Milan Kundera') {
          appendSplitSvgDecor(`
            <!-- Top Left: Prague Literary Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#81c784" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#e2e8f0" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2" fill="#81c784" />
            </g>
            <!-- Top Right Sector: Falling Feather (Unbearable Lightness) & Spiral -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="32" fill="none" stroke="rgba(129, 199, 132, 0.22)" stroke-width="1" stroke-dasharray="3 3" />
              <path d="M -22,18 C -16,8 -6,-1 12,-14 C 24,-22 28,-24 28,-24 C 28,-24 22,-13 8,1 C -6,12 -14,17 -22,18 Z"
                    fill="rgba(232, 245, 233, 0.14)" stroke="#e8f5e9" stroke-width="1.3" />
              <line x1="-18" y1="15" x2="24" y2="-20" stroke="#81c784" stroke-width="1" />
              <line x1="2" y1="-5" x2="10" y2="-14" stroke="rgba(232, 245, 233, 0.45)" stroke-width="0.9" />
              <line x1="-6" y1="1" x2="2" y2="-8" stroke="rgba(232, 245, 233, 0.45)" stroke-width="0.9" />
            </g>
          `, `
            <!-- Bottom Margin: Unbearable Lightness of Being 1984 -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#81c784" stroke-width="1.2" />
              <line x1="0" y1="16" x2="240" y2="16" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#e8f5e9" letter-spacing="1.8">L'INSOUTENABLE LÉGÈRETÉ DE L'ÊTRE · PRAHA 1984</text>
              <circle cx="504" cy="12" r="2.4" fill="#81c784" />
            </g>
          `, 28);
        } else if (title === 'Trần Hưng Đạo') {
          appendSplitSvgDecor(`
            <!-- Top Left: Tran Dynasty Crimson-Gold Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4af37" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#991b1b" stroke-width="1.4" />
              <polygon points="5,3 8,8 2,8" fill="#ffd700" />
            </g>
            <!-- Top Right Sector: War Shield & Crossed Swords -->
            <g transform="translate(466, 52)">
              <line x1="-26" y1="-22" x2="26" y2="22" stroke="#ffd700" stroke-width="2" stroke-linecap="round" />
              <line x1="26" y1="-22" x2="-26" y2="22" stroke="#ffd700" stroke-width="2" stroke-linecap="round" />
              <path d="M -16,-16 L 16,-16 L 16,4 Q 16,18 0,24 Q -16,18 -16,4 Z"
                    fill="rgba(153, 27, 27, 0.55)" stroke="#d4af37" stroke-width="1.6" />
              <polygon points="0,-9 2.5,-2 9.5,-2 4,2.5 6,9.5 0,5 -6,9.5 -4,2.5 -9.5,-2 -2.5,-2" fill="#ffd700" />
            </g>
          `, `
            <!-- Bottom Margin: Bach Dang River Waves & Stakes -->
            <g transform="translate(36, 4)" opacity="0.54">
              <path d="M 0,22 Q 30,17 60,22 T 120,22 T 180,22 T 240,22 T 300,22 T 360,22 T 420,22 T 480,22 L 508,22"
                    fill="none" stroke="rgba(212, 175, 55, 0.45)" stroke-width="1.1" />
              <path d="M 410,24 L 415,12 L 420,24 M 445,24 L 450,10 L 455,24 M 480,24 L 485,13 L 490,24"
                    fill="rgba(212, 175, 55, 0.5)" />
              <line x1="0" y1="24" x2="508" y2="24" stroke="#d4af37" stroke-width="1.2" />
              <text x="2" y="12" font-family="'Georgia', serif" font-size="8.5" font-weight="bold" fill="#ffd700" letter-spacing="2">HỊCH TƯỚNG SĨ · BẠCH ĐẰNG GIANG 1288</text>
            </g>
          `, 32);
        } else if (title === 'Galileo Galilei') {
          appendSplitSvgDecor(`
            <!-- Top Left: Florentine Starry Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#66ccff" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#facc15" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#facc15" />
            </g>
            <!-- Top Right Sector: Refractor Telescope & Jovian Moons -->
            <g transform="translate(466, 52)">
              <circle cx="-22" cy="-22" r="1.5" fill="#facc15" />
              <circle cx="28" cy="-18" r="1.3" fill="#cceeff" />
              <circle cx="32" cy="14" r="1.5" fill="#facc15" />
              <g transform="rotate(-28)">
                <rect x="-24" y="-4" width="44" height="8" rx="1.5" fill="rgba(102, 204, 255, 0.2)" stroke="#66ccff" stroke-width="1.4" />
                <rect x="16" y="-5.5" width="7" height="11" rx="1" fill="rgba(250, 204, 21, 0.3)" stroke="#facc15" stroke-width="1.2" />
                <line x1="-24" y1="0" x2="-30" y2="0" stroke="#66ccff" stroke-width="2" />
              </g>
              <line x1="-2" y1="4" x2="-14" y2="26" stroke="rgba(102, 204, 255, 0.5)" stroke-width="1.3" />
              <line x1="-2" y1="4" x2="10" y2="26" stroke="rgba(102, 204, 255, 0.5)" stroke-width="1.3" />
            </g>
          `, `
            <!-- Bottom Margin: Heliocentric Orbit & Eppur Si Muove -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#66ccff" stroke-width="1.2" />
              <line x1="0" y1="16" x2="230" y2="16" stroke="#facc15" stroke-width="0.9" stroke-dasharray="4 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#cceeff" letter-spacing="2">EPPUR SI MUOVE · SIDEREUS NUNCIUS · 1610</text>
              <circle cx="504" cy="12" r="2.6" fill="#facc15" />
            </g>
          `, 28);
        } else if (title === 'Simone de Beauvoir') {
          appendSplitSvgDecor(`
            <!-- Top Left: Parisian Feminist Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d870ad" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#9d174d" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2" fill="#fce4ec" />
            </g>
            <!-- Top Right Sector: Open Book & Venus Liberation Symbol (♀) -->
            <g transform="translate(466, 52)">
              <path d="M -28,16 Q -14,10 0,16 Q 14,10 28,16 L 28,-8 Q 14,-14 0,-8 Q -14,-14 -28,-8 Z"
                    fill="rgba(216, 112, 173, 0.14)" stroke="rgba(216, 112, 173, 0.5)" stroke-width="1.3" />
              <circle cx="0" cy="-12" r="11" fill="rgba(24, 9, 26, 0.65)" stroke="#f9a8d4" stroke-width="1.8" />
              <line x1="0" y1="-1" x2="0" y2="14" stroke="#f9a8d4" stroke-width="1.8" />
              <line x1="-6" y1="7" x2="6" y2="7" stroke="#f9a8d4" stroke-width="1.8" />
            </g>
          `, `
            <!-- Bottom Margin: Le Deuxième Sexe 1949 -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#d870ad" stroke-width="1.2" />
              <line x1="0" y1="16" x2="230" y2="16" stroke="#f9a8d4" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#fce4ec" letter-spacing="2">LE DEUXIÈME SEXE · PARIS 1949 · FEMINISM</text>
              <circle cx="504" cy="12" r="2.4" fill="#d870ad" />
            </g>
          `, 28);
        } else if (title === 'Michel Foucault') {
          appendSplitSvgDecor(`
            <!-- Top Left: Panopticon Blueprint Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#9b5de5" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#c084fc" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2" fill="#f3e8ff" />
            </g>
            <!-- Top Right Sector: Concentric Panopticon Surveillance Architecture -->
            <g transform="translate(466, 52)">
              <circle cx="0" cy="0" r="34" fill="none" stroke="rgba(155, 93, 229, 0.35)" stroke-width="1.3" stroke-dasharray="6 3" />
              <circle cx="0" cy="0" r="24" fill="none" stroke="rgba(192, 132, 252, 0.45)" stroke-width="1.2" />
              <circle cx="0" cy="0" r="10" fill="rgba(155, 93, 229, 0.25)" stroke="#c084fc" stroke-width="1.4" />
              <circle cx="0" cy="0" r="3" fill="#f3e8ff" />
              <line x1="0" y1="-34" x2="0" y2="-10" stroke="rgba(155, 93, 229, 0.35)" stroke-width="1" />
              <line x1="0" y1="10" x2="0" y2="34" stroke="rgba(155, 93, 229, 0.35)" stroke-width="1" />
              <line x1="-34" y1="0" x2="-10" y2="0" stroke="rgba(155, 93, 229, 0.35)" stroke-width="1" />
              <line x1="10" y1="0" x2="34" y2="0" stroke="rgba(155, 93, 229, 0.35)" stroke-width="1" />
              <line x1="-24" y1="-24" x2="-7" y2="-7" stroke="rgba(155, 93, 229, 0.25)" stroke-width="1" />
              <line x1="24" y1="24" x2="7" y2="7" stroke="rgba(155, 93, 229, 0.25)" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Surveiller et Punir 1975 -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#9b5de5" stroke-width="1.2" />
              <line x1="0" y1="16" x2="250" y2="16" stroke="#c084fc" stroke-width="0.9" stroke-dasharray="4 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#f3e8ff" letter-spacing="2">SURVEILLER ET PUNIR · PANOPTICON · 1975</text>
              <circle cx="504" cy="12" r="2.4" fill="#9b5de5" />
            </g>
          `, 28);
        } else if (title === 'Trần Đức Thảo') {
          appendSplitSvgDecor(`
            <!-- Top Left: Philosophical Monograph Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#2dd4bf" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#d4a373" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2" fill="#e2e8f0" />
            </g>
            <!-- Top Right Sector: Phenomenology & Dialectical Materialism Intersecting Lenses -->
            <g transform="translate(466, 52)">
              <!-- Outer Horizon Ring (Lebenswelt / Lifeworld) -->
              <circle cx="0" cy="0" r="36" fill="none" stroke="rgba(212, 163, 115, 0.28)" stroke-width="1" stroke-dasharray="3 3" />
              <!-- Left Sphere: Consciousness / Phenomenology -->
              <circle cx="-11" cy="0" r="21" fill="rgba(45, 212, 191, 0.12)" stroke="#2dd4bf" stroke-width="1.3" />
              <!-- Right Sphere: Praxis / Dialectical Materialism -->
              <circle cx="11" cy="0" r="21" fill="rgba(212, 163, 115, 0.12)" stroke="#d4a373" stroke-width="1.3" />
              <!-- Central Synthesis Focal Point -->
              <path d="M 0,-18 Q 10,0 0,18 Q -10,0 0,-18 Z" fill="rgba(226, 232, 240, 0.18)" stroke="#e2e8f0" stroke-width="1" />
              <circle cx="0" cy="0" r="2.8" fill="#fef08a" />
            </g>
          `, `
            <!-- Bottom Margin: Paris 1951 Monograph Inscription -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#2dd4bf" stroke-width="1.2" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#d4a373" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#e2e8f0" letter-spacing="1.6">PHÉNOMÉNOLOGIE ET MATÉRIALISME DIALECTIQUE · PARIS 1951</text>
              <circle cx="504" cy="12" r="2.4" fill="#d4a373" />
            </g>
          `, 28);
        } else if (title === 'Friedrich Nietzsche') {
          appendSplitSvgDecor(`
            <!-- Top Left: Zarathustra Dawn Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#f59e0b" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#ea580c" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2.2" fill="#fef3c7" />
            </g>
            <!-- Top Right Sector: Zarathustra Dawn Sun & Eternal Recurrence (Ewige Wiederkunft) Ring -->
            <g transform="translate(466, 52)">
              <!-- Eternal Recurrence Twin-Arc Ring with Cycle Arrows -->
              <path d="M -32,0 A 32,32 0 0,1 32,0" fill="none" stroke="rgba(251, 191, 36, 0.55)" stroke-width="1.5" />
              <polygon points="32,2 28,-5 36,-4" fill="#fbbf24" />
              <path d="M 32,0 A 32,32 0 0,1 -32,0" fill="none" stroke="rgba(234, 88, 12, 0.55)" stroke-width="1.5" stroke-dasharray="5 3" />
              <polygon points="-32,-2 -28,5 -36,4" fill="#ea580c" />
              <!-- Radiant Dawn Sun Rays -->
              <line x1="0" y1="-26" x2="0" y2="-19" stroke="#fde68a" stroke-width="1.4" />
              <line x1="18" y1="-18" x2="13" y2="-13" stroke="#fde68a" stroke-width="1.2" />
              <line x1="-18" y1="-18" x2="-13" y2="-13" stroke="#fde68a" stroke-width="1.2" />
              <line x1="25" y1="-3" x2="18" y2="-3" stroke="#fde68a" stroke-width="1.2" />
              <line x1="-25" y1="-3" x2="-18" y2="-3" stroke="#fde68a" stroke-width="1.2" />
              <!-- Rising Dawn Sun above Alpine Horizon -->
              <path d="M -14,3 A 14,14 0 0,1 14,3 Z" fill="rgba(251, 191, 36, 0.55)" stroke="#fef3c7" stroke-width="1.3" />
              <!-- Engadin Alpine Peaks Silhouette -->
              <path d="M -24,14 L -9,2 L 1,10 L 12,-1 L 24,14 Z" fill="rgba(27, 12, 5, 0.75)" stroke="#f59e0b" stroke-width="1.1" stroke-linejoin="round" />
            </g>
          `, `
            <!-- Bottom Margin: Eternal Recurrence Wave & Amor Fati Inscription -->
            <g transform="translate(36, 6)" opacity="0.55">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#f59e0b" stroke-width="1.2" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#ea580c" stroke-width="0.9" stroke-dasharray="6 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#fef3c7" letter-spacing="2">AMOR FATI · EWIGE WIEDERKUNFT · ALSO SPRACH ZARATHUSTRA</text>
              <circle cx="504" cy="12" r="2.5" fill="#fbbf24" />
            </g>
          `, 28);
        } else if (title === 'Jean-Paul Sartre') {
          appendSplitSvgDecor(`
            <!-- Top Left: Saint-Germain-des-Prés Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#b89742" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#78350f" stroke-width="1.3" />
              <circle cx="5" cy="5" r="2" fill="#ebdcb9" />
            </g>
            <!-- Top Right Sector: Café de Flore Coffee Cup with Rising Existential Steam -->
            <g transform="translate(466, 54)">
              <path d="M -8,-4 Q -12,-14 -6,-22 M 2,-6 Q 6,-16 0,-24 M 11,-4 Q 15,-13 9,-20"
                    fill="none" stroke="rgba(235, 220, 185, 0.42)" stroke-width="1.3" stroke-linecap="round" />
              <path d="M -18,2 L -14,22 Q 0,26 14,22 L 18,2 Z"
                    fill="rgba(184, 151, 66, 0.16)" stroke="#b89742" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M 16,6 Q 26,6 25,13 Q 24,18 14,17" fill="none" stroke="#b89742" stroke-width="1.4" />
              <ellipse cx="0" cy="25" rx="22" ry="3.5" fill="none" stroke="rgba(184, 151, 66, 0.55)" stroke-width="1.2" />
            </g>
          `, `
            <!-- Bottom Margin: Café de Flore & Existentialism -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#b89742" stroke-width="1.2" />
              <line x1="0" y1="16" x2="250" y2="16" stroke="#d6d3d1" stroke-width="0.9" stroke-dasharray="5 4" />
              <text x="2" y="7" font-family="'Georgia', serif" font-size="8.5" font-style="italic" fill="#ebdcb9" letter-spacing="2">CAFÉ DE FLORE · L'EXISTENTIALISME EST UN HUMANISME</text>
              <circle cx="504" cy="12" r="2.4" fill="#b89742" />
            </g>
          `, 28);
        } else if (title === 'Magnus Carlsen') {
          appendSplitSvgDecor(`
            <!-- Top Left: Chessboard Coordinate Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#38bdf8" stroke-width="2" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#f59e0b" stroke-width="1.3" />
              <rect x="3" y="3" width="3.5" height="3.5" fill="#f59e0b" />
            </g>
            <!-- Top Right Sector: Isometric Chessboard Quartet, Tactical Arrow & Staunton King Crown -->
            <g transform="translate(466, 52)">
              <polygon points="0,4 28,16 0,28 -28,16" fill="rgba(56, 189, 248, 0.14)" stroke="rgba(56, 189, 248, 0.45)" stroke-width="1" />
              <polygon points="28,16 44,23 16,35 0,28" fill="rgba(15, 23, 42, 0.55)" stroke="rgba(56, 189, 248, 0.35)" stroke-width="1" />
              <polygon points="-28,16 0,28 -16,35 -44,23" fill="rgba(15, 23, 42, 0.55)" stroke="rgba(56, 189, 248, 0.35)" stroke-width="1" />
              <polygon points="0,28 16,35 -12,47 -28,40" fill="rgba(245, 158, 11, 0.18)" stroke="rgba(245, 158, 11, 0.45)" stroke-width="1" />
              <path d="M -14,14 L -18,-5 L -7,1 L 0,-11 L 7,1 L 18,-5 L 14,14 Z"
                    fill="rgba(56, 189, 248, 0.28)" stroke="#e2e8f0" stroke-width="1.5" stroke-linejoin="round" />
              <line x1="0" y1="-11" x2="0" y2="-21" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" />
              <line x1="-4.5" y1="-16.5" x2="4.5" y2="-16.5" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" />
              <rect x="-14" y="14" width="28" height="3.5" rx="1" fill="rgba(245, 158, 11, 0.45)" stroke="#f59e0b" stroke-width="1" />
              <path d="M -22,22 Q -32,-12 -6,-18" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="3 2" />
              <polygon points="-4,-18 -9,-21 -8,-15" fill="#f59e0b" />
            </g>
          `, `
            <!-- Bottom Margin: FIDE Algebraic Notation Bar & Elo Record -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#38bdf8" stroke-width="1.2" />
              <line x1="0" y1="16" x2="220" y2="16" stroke="#f59e0b" stroke-width="1" stroke-dasharray="8 4" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#e2e8f0" letter-spacing="2.2">GM MAGNUS CARLSEN · PEAK ELO 2882 · 5× WORLD CHESS CHAMPION</text>
              <rect x="502" y="9" width="6" height="6" fill="#38bdf8" />
            </g>
          `, 28);
        } else if (title === 'Patrice Lumumba') {
          appendSplitSvgDecor(`
            <!-- Top Right: DR Congo Flag Diagonal Sashes & Iconic Golden Star -->
            <g transform="translate(430, 0)">
              <polygon points="150,0 150,110 55,0" fill="rgba(2, 132, 199, 0.22)" />
              <polygon points="150,22 150,68 62,0 18,0" fill="rgba(220, 38, 38, 0.35)" />
              <line x1="18" y1="0" x2="150" y2="22" stroke="#facc15" stroke-width="1.8" />
              <line x1="62" y1="0" x2="150" y2="68" stroke="#facc15" stroke-width="1.8" />
              <g transform="translate(68, 52)">
                <circle cx="0" cy="0" r="26" fill="none" stroke="rgba(250, 204, 21, 0.2)" stroke-dasharray="3 3" />
                <polygon points="0,-17 5,-5 17,-5 7,3 11,15 0,7 -11,15 -7,3 -17,-5 -5,-5" 
                         fill="rgba(250, 204, 21, 0.45)" stroke="#fde047" stroke-width="1.5" />
                <line x1="0" y1="-20" x2="0" y2="-26" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
                <line x1="15" y1="-15" x2="20" y2="-20" stroke="rgba(250, 204, 21, 0.7)" stroke-width="1.2" stroke-linecap="round" />
                <line x1="20" y1="0" x2="26" y2="0" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
                <line x1="-20" y1="0" x2="-26" y2="0" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" />
                <line x1="-15" y1="-15" x2="-20" y2="-20" stroke="rgba(250, 204, 21, 0.7)" stroke-width="1.2" stroke-linecap="round" />
              </g>
            </g>
            <!-- Top Left Corner: Tricolor Framing Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,32 L 0,0 L 32,0" fill="none" stroke="#0284c7" stroke-width="2" />
              <path d="M 4,24 L 4,4 L 24,4" fill="none" stroke="#facc15" stroke-width="1.5" />
              <circle cx="4" cy="4" r="2.5" fill="#dc2626" />
            </g>
          `, `
            <!-- Bottom Margin: DR Congo Tricolor Finish & Independence Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#facc15" stroke-width="1.4" />
              <line x1="0" y1="16" x2="260" y2="16" stroke="#dc2626" stroke-width="1.2" />
              <line x1="260" y1="16" x2="508" y2="16" stroke="#0284c7" stroke-width="1.2" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#fef08a" letter-spacing="2">RÉPUBLIQUE DU CONGO · 30·06·1960 · INDÉPENDANCE</text>
              <circle cx="505" cy="12" r="2.5" fill="#facc15" />
            </g>
          `, 28);
        } else if (title === 'Vladimir Lenin') {
          appendSplitSvgDecor(`
            <!-- Top Right Sector: Waving Revolutionary Bolshevik Red Banner -->
            <g transform="translate(420, 10)">
              <polygon points="90,8 90,65 20,78 12,68" fill="rgba(230, 57, 70, 0.08)" />
              <line x1="12" y1="6" x2="12" y2="82" stroke="#ffd700" stroke-width="2.2" stroke-linecap="round" />
              <polygon points="12,1 8,7 16,7" fill="#ffd700" />
              <circle cx="12" cy="7" r="1.5" fill="#b45309" />
              <path d="M 12,9 Q 34,1 56,10 T 92,6 L 92,50 Q 70,44 48,53 T 12,47 Z" 
                    fill="rgba(218, 32, 32, 0.52)" stroke="rgba(255, 215, 0, 0.65)" stroke-width="1.4" stroke-linejoin="round" />
              <path d="M 54,10 Q 56,30 52,52" fill="none" stroke="rgba(255, 255, 255, 0.18)" stroke-width="1.2" />
              <polygon points="32,16 33.5,20.5 38,20.5 34.5,23 36,27.5 32,25 28,27.5 29.5,23 26,20.5 30.5,20.5" 
                       fill="#d90429" stroke="#ffd700" stroke-width="1" />
              <g transform="translate(32, 36)">
                <path d="M -8,7 C -12,-3 -4,-12 6,-11 C 12,-10 10,-4 5,0 C 1,4 -3,5 -7,5" 
                      stroke="#ffd700" stroke-width="1.8" fill="none" stroke-linecap="round" />
                <path d="M -7,5 L -10,10" stroke="#ffd700" stroke-width="2" stroke-linecap="round" />
                <path d="M -5,9 L 5,-3 M 2,-5 L 7,-1 M 8,-2 L 4,-6 M -5,9 L -8,12" 
                      stroke="#ffd700" stroke-width="1.8" fill="none" stroke-linecap="round" />
              </g>
            </g>
            <!-- Top Left: Minimal Constructivist Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,24 L 0,0 L 24,0" fill="none" stroke="#e63946" stroke-width="2" />
              <path d="M 4,16 L 4,4 L 16,4" fill="none" stroke="#f5eedc" stroke-width="1.2" />
              <rect x="2" y="2" width="3" height="3" fill="#ffd700" />
            </g>
          `, `
            <!-- Bottom Margin: October 1917 RSFSR Constructivist Registration Border -->
            <g transform="translate(36, 6)" opacity="0.52">
              <line x1="0" y1="12" x2="508" y2="12" stroke="#e63946" stroke-width="1.2" />
              <line x1="0" y1="16" x2="180" y2="16" stroke="#ffd700" stroke-width="0.8" stroke-dasharray="4 3" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="rgba(245, 238, 220, 0.85)" letter-spacing="2.5">RSFSR · OCTOBER 1917 · ВСЯ ВЛАСТЬ СОВЕТАМ!</text>
              <polygon points="508,12 503,9 503,15" fill="#e63946" />
            </g>
          `, 28);
        } else if (title === 'Leonardo da Vinci') {
          appendSplitSvgDecor(`
            <!-- Top Left: Renaissance Codex Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4a373" stroke-width="1.8" />
              <path d="M 5,20 L 5,5 L 20,5" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 2" />
              <circle cx="5" cy="5" r="2" fill="#f59e0b" />
            </g>
            <!-- Top Right Sector: Vitruvian Man Geometry -->
            <g transform="translate(466, 52)" opacity="0.65">
              <circle cx="0" cy="0" r="32" fill="none" stroke="#d4a373" stroke-width="1.3" />
              <rect x="-26" y="-22" width="52" height="52" fill="none" stroke="rgba(245, 158, 11, 0.55)" stroke-width="1.1" />
              <circle cx="0" cy="-14" r="5" fill="none" stroke="#fef3c7" stroke-width="1.3" />
              <line x1="0" y1="-9" x2="0" y2="10" stroke="#fef3c7" stroke-width="1.4" />
              <line x1="-26" y1="-4" x2="26" y2="-4" stroke="#fef3c7" stroke-width="1.2" />
              <line x1="-22" y1="-15" x2="22" y2="-15" stroke="rgba(254, 243, 199, 0.6)" stroke-width="1" />
              <line x1="0" y1="10" x2="-12" y2="30" stroke="#fef3c7" stroke-width="1.3" />
              <line x1="0" y1="10" x2="12" y2="30" stroke="#fef3c7" stroke-width="1.3" />
              <line x1="0" y1="10" x2="-20" y2="25" stroke="rgba(254, 243, 199, 0.55)" stroke-width="1" />
              <line x1="0" y1="10" x2="20" y2="25" stroke="rgba(254, 243, 199, 0.55)" stroke-width="1" />
            </g>
          `, `
            <!-- Bottom Margin: Codex Atlanticus Inscription -->
            <g transform="translate(36, 6)" opacity="0.54">
              <line x1="0" y1="13" x2="508" y2="13" stroke="#d4a373" stroke-width="1.2" />
              <line x1="0" y1="16" x2="508" y2="16" stroke="rgba(245, 158, 11, 0.5)" stroke-width="0.7" stroke-dasharray="6 3" />
              <text x="2" y="8" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#fef3c7" letter-spacing="2">FIRENZE · 1452–1519 · UOMO UNIVERSALE · CODEX ATLANTICUS</text>
              <circle cx="505" cy="13" r="2" fill="#f59e0b" />
            </g>
          `, 28);
        } else if (title === 'Nikola Tesla') {
          appendSplitSvgDecor(`
            <!-- Top Left: High-Voltage Circuit Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#38bdf8" stroke-width="2" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#a78bfa" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#38bdf8" />
            </g>
            <!-- Top Right Sector: Wardenclyffe Tower / Tesla Coil & Electric Arcs -->
            <g transform="translate(466, 54)" opacity="0.72">
              <ellipse cx="0" cy="-22" rx="18" ry="6" fill="rgba(56, 189, 248, 0.18)" stroke="#38bdf8" stroke-width="1.4" />
              <line x1="-10" y1="26" x2="-4" y2="-16" stroke="#a78bfa" stroke-width="1.3" />
              <line x1="10" y1="26" x2="4" y2="-16" stroke="#a78bfa" stroke-width="1.3" />
              <line x1="-8" y1="14" x2="8" y2="14" stroke="#38bdf8" stroke-width="1.1" />
              <line x1="-6" y1="2" x2="6" y2="2" stroke="#38bdf8" stroke-width="1.1" />
              <line x1="-5" y1="-8" x2="5" y2="-8" stroke="#38bdf8" stroke-width="1.1" />
              <path d="M -18,-22 L -28,-28 L -24,-18 L -36,-23" fill="none" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 18,-22 L 28,-28 L 24,-18 L 36,-23" fill="none" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 0,-28 L -4,-38 L 4,-36 L 0,-45" fill="none" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" />
            </g>
          `, `
            <!-- Bottom Margin: AC Sine Wave & Wardenclyffe Inscription -->
            <g transform="translate(36, 4)" opacity="0.56">
              <path d="M 0,18 Q 20,8 40,18 T 80,18 T 120,18 T 160,18 T 200,18 T 240,18 T 280,18 T 320,18 T 360,18 T 400,18 T 440,18 T 480,18 L 508,18" fill="none" stroke="#38bdf8" stroke-width="1.2" />
              <text x="2" y="9" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#e0f2fe" letter-spacing="2">WARDENCLYFFE · ALTERNATING CURRENT · 3 · 6 · 9</text>
              <circle cx="505" cy="18" r="2.2" fill="#a78bfa" />
            </g>
          `, 30);
        } else if (title === 'Thành Cát Tư Hãn') {
          appendSplitSvgDecor(`
            <!-- Top Left: Steppe Bronze Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d97706" stroke-width="2" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#38bdf8" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#d97706" />
            </g>
            <!-- Top Right Sector: Mongol Recurve Bow & Soyombo Sun/Crescent -->
            <g transform="translate(466, 52)" opacity="0.72">
              <path d="M -14,-28 C -2,-20 -2,-8 -14,0 C -2,8 -2,20 -14,28" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" />
              <line x1="-14" y1="-28" x2="-14" y2="28" stroke="rgba(254, 243, 199, 0.55)" stroke-width="1" />
              <line x1="-22" y1="0" x2="22" y2="0" stroke="#fef3c7" stroke-width="1.4" />
              <polygon points="26,0 19,-3.5 19,3.5" fill="#d97706" />
              <circle cx="10" cy="-18" r="5" fill="none" stroke="#38bdf8" stroke-width="1.3" />
              <path d="M 3,-12 A 8,8 0 0,0 17,-12" fill="none" stroke="#d97706" stroke-width="1.4" stroke-linecap="round" />
            </g>
          `, `
            <!-- Bottom Margin: Steppe Horizon & Mongol Empire Inscription -->
            <g transform="translate(36, 6)" opacity="0.55">
              <path d="M 0,15 L 140,15 L 155,10 L 170,15 L 340,15 L 352,11 L 364,15 L 508,15" fill="none" stroke="#d97706" stroke-width="1.3" />
              <text x="2" y="8" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#fef3c7" letter-spacing="2">MONGOL EMPIRE · 1206 · ETERNAL BLUE SKY</text>
              <circle cx="505" cy="15" r="2" fill="#38bdf8" />
            </g>
          `, 28);
        } else if (title === 'Alexander Đại Đế') {
          appendSplitSvgDecor(`
            <!-- Top Left: Macedonian Gold Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#eab308" stroke-width="2" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#991b1b" stroke-width="1.4" />
              <circle cx="5" cy="5" r="2.2" fill="#eab308" />
            </g>
            <!-- Top Right Sector: 16-Ray Vergina Sun -->
            <g transform="translate(466, 52)" opacity="0.7">
              <circle cx="0" cy="0" r="7" fill="#eab308" opacity="0.8" />
              <circle cx="0" cy="0" r="11" fill="none" stroke="#fef9c3" stroke-width="1" />
              <g stroke="#eab308" stroke-linecap="round">
                <line x1="0" y1="-13" x2="0" y2="-32" stroke-width="1.8" />
                <line x1="0" y1="13" x2="0" y2="32" stroke-width="1.8" />
                <line x1="-13" y1="0" x2="-32" y2="0" stroke-width="1.8" />
                <line x1="13" y1="0" x2="32" y2="0" stroke-width="1.8" />
                <line x1="-9" y1="-9" x2="-23" y2="-23" stroke-width="1.6" />
                <line x1="9" y1="9" x2="23" y2="23" stroke-width="1.6" />
                <line x1="9" y1="-9" x2="23" y2="-23" stroke-width="1.6" />
                <line x1="-9" y1="9" x2="-23" y2="23" stroke-width="1.6" />
                <line x1="-5" y1="-12" x2="-11" y2="-26" stroke-width="1" />
                <line x1="5" y1="-12" x2="11" y2="-26" stroke-width="1" />
                <line x1="-5" y1="12" x2="-11" y2="26" stroke-width="1" />
                <line x1="5" y1="12" x2="11" y2="26" stroke-width="1" />
                <line x1="-12" y1="-5" x2="-26" y2="-11" stroke-width="1" />
                <line x1="-12" y1="5" x2="-26" y2="11" stroke-width="1" />
                <line x1="12" y1="-5" x2="26" y2="-11" stroke-width="1" />
                <line x1="12" y1="5" x2="26" y2="11" stroke-width="1" />
              </g>
            </g>
          `, `
            <!-- Bottom Margin: Greek Meander Line & Macedon Inscription -->
            <g transform="translate(36, 6)" opacity="0.56">
              <path d="M 0,14 L 460,14 L 460,10 L 470,10 L 470,17 L 480,17 L 480,10 L 490,10 L 490,14 L 508,14" fill="none" stroke="#eab308" stroke-width="1.3" />
              <text x="2" y="8" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#fef9c3" letter-spacing="2">MACEDON · 336–323 BC · BASILEUS ALEXANDROS</text>
              <circle cx="505" cy="14" r="2" fill="#dc2626" />
            </g>
          `, 28);
        } else if (title === 'Trịnh Công Sơn') {
          appendSplitSvgDecor(`
            <!-- Top Left: Poetic Autumn Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.72">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#d4a373" stroke-width="1.8" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#f5ebd6" stroke-width="1" opacity="0.7" />
              <circle cx="5" cy="5" r="2" fill="#d4a373" />
            </g>
            <!-- Top Right Sector: Acoustic Guitar Soundhole & Flying Crane -->
            <g transform="translate(466, 52)" opacity="0.7">
              <circle cx="0" cy="4" r="22" fill="none" stroke="#d4a373" stroke-width="1.6" />
              <circle cx="0" cy="4" r="18" fill="none" stroke="rgba(245, 235, 214, 0.45)" stroke-width="1" stroke-dasharray="3 2" />
              <line x1="-10" y1="-26" x2="-10" y2="32" stroke="rgba(245, 235, 214, 0.35)" stroke-width="0.9" />
              <line x1="-5" y1="-26" x2="-5" y2="32" stroke="rgba(245, 235, 214, 0.35)" stroke-width="0.9" />
              <line x1="0" y1="-26" x2="0" y2="32" stroke="rgba(245, 235, 214, 0.45)" stroke-width="0.9" />
              <line x1="5" y1="-26" x2="5" y2="32" stroke="rgba(245, 235, 214, 0.35)" stroke-width="0.9" />
              <line x1="10" y1="-26" x2="10" y2="32" stroke="rgba(245, 235, 214, 0.35)" stroke-width="0.9" />
              <path d="M -28,-18 Q -20,-26 -14,-18 Q -8,-26 0,-18" fill="none" stroke="#f5ebd6" stroke-width="1.4" stroke-linecap="round" />
            </g>
          `, `
            <!-- Bottom Margin: 5-Line Musical Staff & Huế Sài Gòn Inscription -->
            <g transform="translate(36, 4)" opacity="0.54">
              <line x1="0" y1="12" x2="508" y2="12" stroke="rgba(212, 163, 115, 0.55)" stroke-width="0.8" />
              <line x1="0" y1="15" x2="508" y2="15" stroke="rgba(212, 163, 115, 0.55)" stroke-width="0.8" />
              <line x1="0" y1="18" x2="508" y2="18" stroke="rgba(212, 163, 115, 0.55)" stroke-width="0.8" />
              <line x1="0" y1="21" x2="508" y2="21" stroke="rgba(212, 163, 115, 0.55)" stroke-width="0.8" />
              <text x="2" y="8" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#f5ebd6" letter-spacing="2">HUẾ · SÀI GÒN · DIỄM XƯA · NỐI VÒNG TAY LỚN</text>
              <circle cx="496" cy="16" r="2.3" fill="#d4a373" />
            </g>
          `, 28);
        } else if (title === 'Marie Curie') {
          appendSplitSvgDecor(`
            <!-- Top Left: Laboratory Emerald Bracket -->
            <g transform="translate(16, 16)" opacity="0.75">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#34d399" stroke-width="2" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#e2e8f0" stroke-width="1.2" />
              <circle cx="5" cy="5" r="2.2" fill="#34d399" />
            </g>
            <!-- Top Right Sector: Radium Atom (Ra · 88) & Electron Orbits -->
            <g transform="translate(466, 52)" opacity="0.74">
              <ellipse cx="0" cy="0" rx="34" ry="12" fill="none" stroke="#34d399" stroke-width="1.3" transform="rotate(30)" />
              <ellipse cx="0" cy="0" rx="34" ry="12" fill="none" stroke="#a7f3d0" stroke-width="1.2" transform="rotate(-30)" />
              <ellipse cx="0" cy="0" rx="34" ry="12" fill="none" stroke="rgba(226, 232, 240, 0.4)" stroke-width="1" transform="rotate(90)" />
              <circle cx="0" cy="0" r="11" fill="rgba(52, 211, 153, 0.2)" stroke="#34d399" stroke-width="1.2" />
              <text x="0" y="3" text-anchor="middle" font-family="'Courier New', monospace" font-size="8.5" font-weight="bold" fill="#ecfdf5">Ra 88</text>
              <circle cx="29" cy="17" r="2.2" fill="#34d399" />
              <circle cx="-29" cy="17" r="2.2" fill="#e2e8f0" />
            </g>
          `, `
            <!-- Bottom Margin: Radioactive Spectrum & Nobel Laureate Inscription -->
            <g transform="translate(36, 6)" opacity="0.56">
              <line x1="0" y1="14" x2="508" y2="14" stroke="#34d399" stroke-width="1.2" />
              <line x1="420" y1="10" x2="420" y2="18" stroke="#34d399" stroke-width="1.2" />
              <line x1="440" y1="11" x2="440" y2="17" stroke="#a7f3d0" stroke-width="1" />
              <line x1="460" y1="9" x2="460" y2="19" stroke="#34d399" stroke-width="1.4" />
              <line x1="480" y1="11" x2="480" y2="17" stroke="#e2e8f0" stroke-width="1" />
              <text x="2" y="8" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#ecfdf5" letter-spacing="2">PARIS · 2× NOBEL LAUREATE · RADIUM &amp; POLONIUM</text>
              <circle cx="505" cy="14" r="2.2" fill="#34d399" />
            </g>
          `, 28);
        } else if (title === 'Nelson Mandela') {
          appendSplitSvgDecor(`
            <!-- Top Left: Rainbow Nation Corner Bracket -->
            <g transform="translate(16, 16)" opacity="0.76">
              <path d="M 0,28 L 0,0 L 28,0" fill="none" stroke="#facc15" stroke-width="2" />
              <path d="M 5,18 L 5,5 L 18,5" fill="none" stroke="#0284c7" stroke-width="1.4" />
              <circle cx="5" cy="5" r="2.4" fill="#dc2626" />
            </g>
            <!-- Top Right Sector: Freedom Sun Rising Behind 3 Robben Island Bars -->
            <g transform="translate(466, 52)" opacity="0.72">
              <circle cx="0" cy="0" r="14" fill="rgba(250, 204, 21, 0.25)" stroke="#facc15" stroke-width="1.4" />
              <line x1="0" y1="-20" x2="0" y2="-30" stroke="#facc15" stroke-width="1.5" stroke-linecap="round" />
              <line x1="14" y1="-14" x2="22" y2="-22" stroke="#facc15" stroke-width="1.4" stroke-linecap="round" />
              <line x1="-14" y1="-14" x2="-22" y2="-22" stroke="#facc15" stroke-width="1.4" stroke-linecap="round" />
              <line x1="20" y1="0" x2="30" y2="0" stroke="#facc15" stroke-width="1.5" stroke-linecap="round" />
              <line x1="-20" y1="0" x2="-30" y2="0" stroke="#facc15" stroke-width="1.5" stroke-linecap="round" />
              <line x1="-12" y1="-26" x2="-12" y2="26" stroke="#e2e8f0" stroke-width="2.2" opacity="0.65" />
              <line x1="0" y1="-26" x2="0" y2="26" stroke="#e2e8f0" stroke-width="2.2" opacity="0.65" />
              <line x1="12" y1="-26" x2="12" y2="26" stroke="#e2e8f0" stroke-width="2.2" opacity="0.65" />
            </g>
          `, `
            <!-- Bottom Margin: Rainbow Nation Tricolor Line & 1994 Inscription -->
            <g transform="translate(36, 6)" opacity="0.56">
              <line x1="0" y1="12" x2="170" y2="12" stroke="#dc2626" stroke-width="1.5" />
              <line x1="170" y1="12" x2="340" y2="12" stroke="#facc15" stroke-width="1.5" />
              <line x1="340" y1="12" x2="508" y2="12" stroke="#0284c7" stroke-width="1.5" />
              <text x="2" y="7" font-family="'Courier New', monospace" font-size="8.2" font-weight="bold" fill="#fef9c3" letter-spacing="2">ROBBEN ISLAND · LONG WALK TO FREEDOM · 1994</text>
              <circle cx="505" cy="12" r="2.2" fill="#facc15" />
            </g>
          `, 28);
        }

        modalEl.style.paddingBottom = '50px';
        modalEl.insertBefore(decor, modalEl.firstChild);
      }

      // Ensure other modal elements stack above decoration
      document.getElementById('modal-close').style.zIndex = '2';
      document.getElementById('modal-header').style.position = 'relative';
      document.getElementById('modal-header').style.zIndex = '1';
      document.getElementById('modal-desc').style.position = 'relative';
      document.getElementById('modal-desc').style.zIndex = '1';
      document.getElementById('modal-relations').style.position = 'relative';
      document.getElementById('modal-relations').style.zIndex = '1';

      document.getElementById('modal-accent-bar').style.background = person.color;
      document.getElementById('modal-title').textContent = person.title;
      // Portrait image
      const portrait = document.getElementById('modal-portrait');
      if (person.image) {
        portrait.src = person.image;
        portrait.alt = person.title;
        portrait.style.display = 'block';
      } else {
        portrait.src = '';
        portrait.style.display = 'none';
      }

      const born = formatYear(person.born);
      const died = formatYear(person.died);
      document.getElementById('modal-years').textContent = `${born} – ${died}`;

      const tagsDiv = document.getElementById('modal-tags');
      tagsDiv.innerHTML = '';
      person.tags.forEach((tag) => {
        const cat = CATEGORIES.find(c => c.id === tag);
        if (!cat) return;
        const span = document.createElement('span');
        span.className = 'modal-tag';
        span.textContent = cat.label;
        span.style.background = cat.color;
        tagsDiv.appendChild(span);
      });

      if (person.themes) {
        person.themes.forEach(theme => {
          const span = document.createElement('span');
          span.className = 'theme-tag';
          let displayName = theme;
          if (theme === 'Khang chien chong Phap') {
            displayName = 'French Indochina War';
          } else if (theme === 'Khang chien chong My') {
            displayName = 'Vietnam War';
          }
          span.textContent = displayName;
          tagsDiv.appendChild(span);
        });
      }

      document.getElementById('modal-desc').textContent = person.desc || 'No description available.';

      // Handle Relations
      const relationsBox = document.getElementById('modal-relations');
      const relationsList = document.getElementById('relations-list');
      relationsList.innerHTML = '';

      if (person.relations && person.relations.length > 0) {
        relationsBox.style.display = 'block';
        person.relations.forEach((relTitle, relIdx) => {
          // Find the object for color/details
          const relPerson = [...vietnamesePeople, ...worldPeople].find(rp => rp.title === relTitle)
            || people.find(rp => rp.title === relTitle);
          if (!relPerson) return;

          const chip = document.createElement('div');
          chip.className = 'relation-chip';
          if (person.relationReasons && person.relationReasons[relIdx]) {
            chip.title = person.relationReasons[relIdx];
          }
          chip.innerHTML = `<span style="color:${relPerson.color}">●</span> ${relTitle}`;
          chip.addEventListener('click', () => {
            flyToPerson(relTitle);
          });
          relationsList.appendChild(chip);
        });
      } else {
        relationsBox.style.display = 'none';
      }



      modal.classList.add('show');
    }

    // ─── CAMERA MOTION (SMOOTH PAN) ──────────────────────────
    let animationId = null;
    function flyToPerson(targetTitle) {
      // Find person across all datasets
      const p = [...vietnamesePeople, ...worldPeople].find(rp => rp.title === targetTitle)
        || people.find(rp => rp.title === targetTitle);
      if (!p) return;

      modal.classList.remove('show');

      const startX = vpX;
      const startY = vpY;

      // Calculate Target X (center of lifespan)
      const midYear = (p.born + Math.min(p.died, CURRENT_YEAR - 1)) / 2;
      const targetX = midYear - (canvas.width / 2) / vpScale;

      // Calculate Target Y
      const H = canvas.height;
      const layout = getLayout(H);
      let targetY = 0;
      if (p.position === 'top') {
        targetY = H / 2 - layout.axisY + SECTION_GAP + p.lane * LANE_H + BAR_H / 2 + vpY;
      } else {
        targetY = H / 2 - layout.axisY - AXIS_H - SECTION_GAP - p.lane * LANE_H - BAR_H / 2 + vpY;
      }
      // Note: the Y calculation in our app is relative to vpY=0 being centered axis.
      // We want to arrive at a state where p is centered.

      // Actually, let's use the search-box logic for target calculation
      const searchVpX = midYear - (canvas.width / 2) / vpScale;
      let searchVpY = 0;
      const naturalAxisY = Math.max((maxVietLane + 1) * LANE_H + TOP_PAD + 20, H / 2 - AXIS_H / 2);
      if (p.position === 'top') {
        searchVpY = H / 2 - naturalAxisY + SECTION_GAP + p.lane * LANE_H + BAR_H / 2;
      } else {
        searchVpY = H / 2 - naturalAxisY - AXIS_H - SECTION_GAP - p.lane * LANE_H - BAR_H / 2;
      }

      const duration = 1200; // ms
      const startTime = performance.now();

      if (animationId) cancelAnimationFrame(animationId);

      function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing: easeInOutCubic
        const ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        vpX = startX + (searchVpX - startX) * ease;
        vpY = startY + (searchVpY - startY) * ease;

        render();

        if (progress < 1) {
          animationId = requestAnimationFrame(animate);
        } else {
          showModal(p);
          animationId = null;
        }
      }

      animationId = requestAnimationFrame(animate);
    }

    modalClose.addEventListener('click', () => modal.classList.remove('show'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('show'); });

    // ─── SIDEBAR ─────────────────────────────────────────────
    const sidebar = document.getElementById('sidebar');

    function buildSidebar() {
      const allBtn = document.getElementById('select-all-btn');
      allBtn.addEventListener('click', () => {
        if (activeCategories.size === CATEGORIES.length) {
          activeCategories.clear();
        } else {
          CATEGORIES.forEach(c => activeCategories.add(c.id));
        }
        recomputeLanes();
        snapToAxis();
        updateSidebar();
        render();
      });

      CATEGORIES.forEach(cat => {
        const btn = document.createElement('div');
        btn.className = 'filter-btn active';
        btn.dataset.cat = cat.id;
        btn.innerHTML = `
      <div class="filter-dot" style="background:${cat.color}"></div>
      <span class="filter-label">${cat.label}</span>
      <span class="filter-count">${catCounts[cat.id] || 0}</span>
    `;
        btn.addEventListener('click', () => {
          const allActive = activeCategories.size === CATEGORIES.length;
          let restoredAll = false;
          if (allActive) {
            // Solo mode: keep only the clicked category
            activeCategories.clear();
            activeCategories.add(cat.id);
          } else if (activeCategories.has(cat.id) && activeCategories.size === 1) {
            // Last one being deselected → restore all
            CATEGORIES.forEach(c => activeCategories.add(c.id));
            restoredAll = true;
          } else {
            // Normal toggle
            if (activeCategories.has(cat.id)) {
              activeCategories.delete(cat.id);
            } else {
              activeCategories.add(cat.id);
            }
          }
          recomputeLanes();
          if (!restoredAll) panToFilteredPeople();
          snapToAxis();
          updateSidebar();
          render();
        });
        sidebar.appendChild(btn);
      });

      // Section toggles — Layout rows
      const secDiv = document.createElement('div');
      secDiv.id = 'sidebar-section';

      // Layout toggle header
      const layoutHeader = document.createElement('div');
      layoutHeader.style.cssText = 'font-size:9px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--text-dim);padding:8px 6px 4px;';
      layoutHeader.textContent = 'Layout';
      secDiv.appendChild(layoutHeader);

      const layoutRow = document.createElement('div');
      layoutRow.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:2px 4px 8px;width:100%;box-sizing:border-box;';

      const baseBtnStyle = 'min-width:0;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:flex-start;gap:5px;border-radius:6px;padding:6px 6px;font-size:10px;font-weight:600;font-family:Inter,sans-serif;letter-spacing:0;cursor:pointer;transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1);outline:none;white-space:nowrap;';
      const iconWrapStyle = 'width:16px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;font-size:11px;line-height:1;';

      function updateBtnAppearance(btn, isActive, activeRgb) {
        if (isActive) {
          btn.style.background = `linear-gradient(135deg, rgba(${activeRgb}, 0.16) 0%, rgba(${activeRgb}, 0.05) 100%)`;
          btn.style.border = `1px solid rgba(${activeRgb}, 0.48)`;
          btn.style.color = `rgb(${activeRgb})`;
          btn.style.boxShadow = `0 2px 8px rgba(${activeRgb}, 0.12), inset 0 1px 0 rgba(255,255,255,0.06)`;
        } else {
          btn.style.background = 'rgba(255, 255, 255, 0.025)';
          btn.style.border = '1px solid rgba(255, 255, 255, 0.06)';
          btn.style.color = 'rgba(255, 255, 255, 0.38)';
          btn.style.boxShadow = 'none';
        }
      }

      function wireHover(btn, activeRgb, stateGetter) {
        btn.addEventListener('mouseenter', () => {
          if (!stateGetter()) {
            btn.style.background = 'rgba(255, 255, 255, 0.06)';
            btn.style.border = '1px solid rgba(255, 255, 255, 0.16)';
            btn.style.color = 'rgba(255, 255, 255, 0.72)';
          } else {
            btn.style.background = `linear-gradient(135deg, rgba(${activeRgb}, 0.24) 0%, rgba(${activeRgb}, 0.09) 100%)`;
            btn.style.border = `1px solid rgba(${activeRgb}, 0.68)`;
            btn.style.boxShadow = `0 3px 10px rgba(${activeRgb}, 0.22)`;
          }
        });
        btn.addEventListener('mouseleave', () => {
          updateBtnAppearance(btn, stateGetter(), activeRgb);
        });
      }

      const vietBtn = document.createElement('button');
      vietBtn.style.cssText = baseBtnStyle;
      // High quality inline SVG of Vietnam Flag with rounded corners and border shadow
      vietBtn.innerHTML = `<span style="${iconWrapStyle}"><svg id="vn-flag-svg" viewBox="0 0 30 20" width="14" height="9.5" style="border-radius:1.5px;box-shadow:0 1px 2px rgba(0,0,0,0.3);transition:filter 0.2s ease;">
        <rect width="30" height="20" fill="#da251d"/>
        <polygon points="15,4 16.18,7.62 19.8,7.62 16.88,9.76 18,13.38 15,11.2 12,13.38 13.12,9.76 10.2,7.62 13.82,7.62" fill="#ffff00"/>
      </svg></span><span>Việt Nam</span>`;
      vietBtn.title = 'Toggle Vietnamese section';
      
      // Override updateBtnAppearance slightly for VN flag desaturation
      const originalUpdate = updateBtnAppearance;
      updateBtnAppearance = function(btn, isActive, activeRgb) {
        originalUpdate(btn, isActive, activeRgb);
        const flag = btn.querySelector('#vn-flag-svg');
        if (flag) {
          flag.style.filter = isActive ? 'none' : 'grayscale(0.8) opacity(0.35)';
        }
      };

      updateBtnAppearance(vietBtn, showVietnamese, '201, 169, 110');
      wireHover(vietBtn, '201, 169, 110', () => showVietnamese);

      // Wire mouseenter/mouseleave hover flag brightness
      vietBtn.addEventListener('mouseenter', () => {
        const flag = vietBtn.querySelector('#vn-flag-svg');
        if (flag) {
          if (!showVietnamese) {
            flag.style.filter = 'grayscale(0.3) opacity(0.75)';
          } else {
            flag.style.filter = 'none';
          }
        }
      });
      vietBtn.addEventListener('mouseleave', () => {
        const flag = vietBtn.querySelector('#vn-flag-svg');
        if (flag) {
          flag.style.filter = showVietnamese ? 'none' : 'grayscale(0.8) opacity(0.35)';
        }
      });

      vietBtn.addEventListener('click', () => {
        showVietnamese = !showVietnamese;
        updateBtnAppearance(vietBtn, showVietnamese, '201, 169, 110');
        render();
      });

      const worldBtn = document.createElement('button');
      worldBtn.style.cssText = baseBtnStyle;
      worldBtn.innerHTML = `<span style="${iconWrapStyle}">🌍</span><span>World</span>`;
      worldBtn.title = 'Toggle World section';
      updateBtnAppearance(worldBtn, showWorld, '74, 143, 160');
      wireHover(worldBtn, '74, 143, 160', () => showWorld);
      worldBtn.addEventListener('click', () => {
        showWorld = !showWorld;
        updateBtnAppearance(worldBtn, showWorld, '74, 143, 160');
        render();
      });

      const imgBtn = document.createElement('button');
      imgBtn.style.cssText = baseBtnStyle;
      imgBtn.innerHTML = `<span style="${iconWrapStyle}">🖼️</span><span>Images</span>`;
      imgBtn.title = 'Show only people with images';
      updateBtnAppearance(imgBtn, showImagesOnly, '200, 200, 200');
      wireHover(imgBtn, '200, 200, 200', () => showImagesOnly);
      imgBtn.addEventListener('click', () => {
        showImagesOnly = !showImagesOnly;
        updateBtnAppearance(imgBtn, showImagesOnly, '200, 200, 200');
        getVisiblePeople();
        recomputeLanes();
        snapToAxis();
        render();
      });

      layoutRow.appendChild(vietBtn);
      layoutRow.appendChild(worldBtn);
      layoutRow.appendChild(imgBtn);

      const featBtn = document.createElement('button');
      featBtn.style.cssText = baseBtnStyle;
      featBtn.innerHTML = `<span style="${iconWrapStyle}">⭐</span><span>Featured</span>`;
      featBtn.title = 'Show only featured (specially decorated) profiles';
      updateBtnAppearance(featBtn, showFeaturedOnly, '255, 215, 0');
      wireHover(featBtn, '255, 215, 0', () => showFeaturedOnly);
      featBtn.addEventListener('click', () => {
        showFeaturedOnly = !showFeaturedOnly;
        updateBtnAppearance(featBtn, showFeaturedOnly, '255, 215, 0');
        getVisiblePeople();
        recomputeLanes();
        snapToAxis();
        render();
      });
      layoutRow.appendChild(featBtn);

      secDiv.appendChild(layoutRow);

      // Nationality filters
      const natHeader = document.createElement('div');
      natHeader.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:6px 6px 4px;border-top:1px solid rgba(212,175,55,0.12);margin-top:4px;';
      natHeader.innerHTML = '<span style="font-size:9px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--text-dim)">Nationality</span><span id="nat-clear" style="font-size:10px;color:var(--accent);cursor:pointer;opacity:.7;" title="Show all">All</span>';
      secDiv.appendChild(natHeader);

      // nat-clear listener wired after DOM appended at end of buildSidebar

      const NATION_DEFS = [
        { id: 'Vietnamese', label: 'Vietnamese', color: '#c9a96e' },
        { id: 'American', label: 'American', color: '#5b6ea8' },
        { id: 'British', label: 'British', color: '#cf4b4b' },
        { id: 'French', label: 'French', color: '#3d6fa8' },
        { id: 'German', label: 'German', color: '#b8860b' },
        { id: 'Italian', label: 'Italian', color: '#27ae60' },
        { id: 'Spanish', label: 'Spanish', color: '#c0392b' },
        { id: 'Russian', label: 'Russian', color: '#c0392b' },
        { id: 'Chinese', label: 'Chinese', color: '#e74c3c' },
        { id: 'Taiwanese', label: 'Taiwanese', color: '#e67e22' },
        { id: 'Japanese', label: 'Japanese', color: '#e57373' },
        { id: 'Korean', label: 'Korean', color: '#5c85d6' },
        { id: 'Iranian', label: 'Iranian', color: '#52b788' },
        { id: 'Australian', label: 'Australian', color: '#f39c12' },
        { id: 'Greek/Roman', label: 'Greek/Roman', color: '#9b59b6' },
        { id: 'Scandinavian', label: 'Scandinavian', color: '#4682b4' },
        { id: 'ASEAN', label: 'ASEAN', color: '#2ec4b6' },
        { id: 'Latin American', label: 'Latin American', color: '#f46036' },
        { id: 'African', label: 'African', color: '#8d6e63' },
        { id: 'Others', label: 'Others', color: '#666666' },
      ];

      // Count per nationality from raw data, taking grouping logic into account
      const natCounts = {};
      [...vietnameseRaw, ...worldRaw].forEach(p => {
        const n = p.nationality || '';
        const isKnown = KNOWN_NATS.has(n);
        NATION_DEFS.forEach(nd => {
          let matches = false;
          if (nd.id === 'Others') {
            matches = !isKnown;
          } else if (nd.id === n || (NATIONALITY_GROUPS[nd.id] && NATIONALITY_GROUPS[nd.id].has(n))) {
            matches = true;
          }

          if (matches) {
            natCounts[nd.id] = (natCounts[nd.id] || 0) + 1;
          }
        });
      });

      const natContainer = document.createElement('div');
      natContainer.id = 'nat-container';
      secDiv.appendChild(natContainer);

      NATION_DEFS.forEach(nd => {
        const cnt = natCounts[nd.id] || 0;
        const btn = document.createElement('div');
        btn.className = 'filter-btn nat-btn';
        btn.dataset.nat = nd.id;
        btn.draggable = true; // Make it draggable for reordering
        btn.title = 'Drag to reorder';
        btn.innerHTML = `<span class="filter-label" style="font-size:11px; margin-left: 2px;">${nd.label}</span><span class="filter-count">${cnt}</span>`;

        // Drag and Drop Logic
        btn.addEventListener('dragstart', (e) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', nd.id);
          setTimeout(() => btn.style.opacity = '0.5', 0);
        });
        btn.addEventListener('dragend', () => {
          btn.style.opacity = '1';
        });
        btn.addEventListener('dragover', (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        });
        btn.addEventListener('drop', (e) => {
          e.preventDefault();
          const draggedId = e.dataTransfer.getData('text/plain');
          if (draggedId !== nd.id) {
            const draggedNode = natContainer.querySelector(`[data-nat="${draggedId}"]`);
            const buttons = Array.from(natContainer.children);
            const draggedIndex = buttons.indexOf(draggedNode);
            const dropIndex = buttons.indexOf(btn);
            if (draggedIndex > -1 && dropIndex > -1) {
              if (draggedIndex < dropIndex) {
                btn.after(draggedNode);
              } else {
                btn.before(draggedNode);
              }
            }
          }
        });

        btn.addEventListener('click', () => {
          if (activeNationalities.has(nd.id)) {
            activeNationalities.delete(nd.id);
            btn.classList.remove('nat-active');
          } else {
            activeNationalities.add(nd.id);
            btn.classList.add('nat-active');
          }
          recomputeLanes();
          panToFilteredPeople();
          snapToAxis();
          render();
        });
        natContainer.appendChild(btn);
      });





      sidebar.appendChild(secDiv);

      // Wire nat-all button to toggle all/none (like Categories)
      const ncBtn = secDiv.querySelector('#nat-clear');
      if (ncBtn) ncBtn.addEventListener('click', () => {
        if (activeNationalities.size === NATION_DEFS.length) {
          // All are selected → deselect all (show everything)
          activeNationalities.clear();
          secDiv.querySelectorAll('.nat-btn').forEach(b => b.classList.remove('nat-active'));
        } else {
          // Some or none selected → select all
          NATION_DEFS.forEach(nd => activeNationalities.add(nd.id));
          secDiv.querySelectorAll('.nat-btn').forEach(b => b.classList.add('nat-active'));
        }
        recomputeLanes();
        snapToAxis();
        render();
      });

      // Instructions
      const hint = document.createElement('div');
      hint.style.cssText = 'font-size:10px;color:#4a4038;padding:10px 8px 4px;line-height:1.6;border-top:1px solid var(--border);margin-top:8px;';
      hint.innerHTML = '🖱 Scroll to zoom<br>⇧ Shift+scroll to pan up/down<br>🖐 Drag to pan<br>👆 Click bar for details';
      secDiv.appendChild(hint);
    }

    function updateSidebar() {
      document.querySelectorAll('.filter-btn').forEach(btn => {
        const cat = btn.dataset.cat;
        if (activeCategories.has(cat)) {
          btn.classList.remove('dimmed');
          btn.classList.add('active');
        } else {
          btn.classList.add('dimmed');
          btn.classList.remove('active');
        }
      });
    }

    // ─── THEMES LOGIC ──────────────────────────────────────────────
    const btnThemes = document.getElementById('btn-themes');
    const themesPanel = document.getElementById('themes-panel');

    btnThemes.addEventListener('click', (e) => {
      e.stopPropagation();
      themesPanel.classList.toggle('show');
    });

    // Theme metadata: icons, descriptions
    const THEME_GROUP_META = {
      'Music':      { icon: '🎼', color: '#d4a0ff' },
      'Cinema':     { icon: '🎬', color: '#70e4c4' },
      'World History': { icon: '🌍', color: '#ff9966' },
      'VN History': { icon: '<svg viewBox="0 0 30 20" width="16" height="11" style="vertical-align: middle; display: inline-block; border-radius: 1px; box-shadow: 0 1px 2px rgba(0,0,0,0.5);"><rect width="30" height="20" fill="#da251d"/><polygon points="15,4 16.17,7.62 20,7.62 16.9,9.88 18.08,13.5 15,11.24 11.92,13.5 13.1,9.88 10,7.62 13.83,7.62" fill="#ffff00"/></svg>', color: '#ffd700' },
      'Science':    { icon: '🧬', color: '#66ccff' },
      'Philosophy': { icon: '📜', color: '#c4a8ff' },
      'Literature': { icon: '📖', color: '#f9c784' },
      'Sport':      { icon: '🏅', color: '#76d754' },
      'Politics':   { icon: '🏛️', color: '#ff4d4d' },
    };
    const THEME_SUB_META = {
      'Classical Music': { icon: '🎻', desc: 'Bach to Brahms era' },
      'Rocker':          { icon: '🎸', desc: 'Biểu tượng và nghệ sĩ nhạc Rock' },
      'Film Directors':  { icon: '🎬', desc: 'Các đạo diễn điện ảnh kinh điển & đương đại' },
      'French New Wave': { icon: '🎞', desc: 'La Nouvelle Vague, 1950s–70s' },
      'Xuan Thu Chien Quoc': { icon: '🏹', desc: '770 TCN – 221 TCN · Bách gia chư tử' },
      'Tam Quoc':        { icon: '🛡️', desc: '184 – 280 · Thời kỳ Tam Quốc' },
      'Renaissance':     { icon: '🎨', desc: 'TK 14–17 · Phục Hưng nghệ thuật, khoa học & nhân văn châu Âu' },
      'Napoleonic Era':  { icon: '⚜️', desc: '1789–1815 · Cách mạng Pháp & Đế chế Napoléon' },
      'World War I':     { icon: '⚔️', desc: '1914–1918 · The Great War' },
      'World War II':    { icon: '💣', desc: '1939–1945 · The Second World War' },
      'African Independence': { icon: '🌍', desc: '1950s–1990s · Giải phóng dân tộc & chống Apartheid châu Phi' },
      'Khang chien chong Phap': { icon: '🪖', desc: '1945–1954 · Kháng chiến chống Pháp' },
      'Khang chien chong My': { icon: '🎖️', desc: '1954–1975 · Kháng chiến chống Mỹ' },
      'Psychoanalysis':  { icon: '🛋️', desc: 'Depth psychology & the unconscious' },
      'Quantum Physics': { icon: '⚛️', desc: 'Quantum mechanics & modern physics' },
      'Existentialism':  { icon: '🌀', desc: 'Existence precedes essence' },
      'Tho Moi':         { icon: '🌸', desc: 'Thơ lãng mạn VN 1932–1945' },
      'Chess':           { icon: '♟️', desc: 'Masters of the 64 squares' },
      'Ancient Philosophy': { icon: '🏛️', desc: 'Triết học Hy Lạp & Trung Hoa cổ đại' },
      'Football':        { icon: '⚽', desc: 'Football / Soccer legends & managers' },
      'Tennis':          { icon: '🎾', desc: 'Tennis stars' },
      'Chinese Communism': { icon: '⭐', desc: 'Sự trỗi dậy của Đảng Cộng sản Trung Quốc' },
      'Feminism Movement': { icon: '♀️', desc: 'Tư tưởng & phong trào nữ quyền qua các thời kỳ' },
      'VN Modern Communism': { icon: '☭', desc: 'Đảng Cộng sản Việt Nam từ năm 1975 đến nay' },
      'US Presidents': { icon: '🦅', desc: 'Các vị Tổng thống nước Mỹ trong lịch sử' },
      'Bat dong chinh kien VN': { icon: '📣', desc: 'Các nhân vật bất đồng chính kiến, hoạt động dân chủ tại Việt Nam' },
      'Giai Nobel':      { icon: '🥇', desc: 'Các nhân vật đoạt giải thưởng Nobel danh giá thế giới' },
    };

    function deactivateTheme(allBtns) {
      currentThemeFilter = null;
      allBtns.forEach(b => b.classList.remove('active'));
      btnThemes.classList.remove('active-theme');
      btnThemes.querySelector('i').textContent = '📜';
      document.getElementById('themes-active-banner').classList.remove('show');
      
      // Reset view to original state
      vpScale = Math.max(canvas.width / 700, 0.6);
      vpX = 1500 - (canvas.width / 2) / vpScale;
      
      recomputeLanes();
      snapToAxis();
      render();
    }

    function initThemes() {
      if (typeof THEMES_DEF === 'undefined') return;
      const panelBody = document.getElementById('themes-panel-body');
      const scrollHint = document.getElementById('themes-scroll-hint');
      panelBody.innerHTML = '';

      const allThemeBtns = [];

      // Declare checkScroll in scope of the entire initThemes function
      const checkScroll = () => {
        if (!scrollHint || !panelBody) return;
        const atBottom = panelBody.scrollHeight - panelBody.scrollTop <= panelBody.clientHeight + 8;
        scrollHint.classList.toggle('hidden', atBottom);
      };

      THEMES_DEF.forEach((group, groupIdx) => {
        const meta = THEME_GROUP_META[group.id] || { icon: '📂', color: '#aaa' };

        // Count people in each sub-theme
        const subCounts = {};
        group.subThemes.forEach(sub => {
          subCounts[sub.id] = RAW_DATA.filter(p => p.themes && p.themes.includes(sub.id)).length;
        });

        const groupDiv = document.createElement('div');
        groupDiv.className = 'theme-group collapsed'; // start collapsed
        groupDiv.dataset.theme = group.id;

        // Header with chevron
        const header = document.createElement('div');
        header.className = 'theme-group-header';
        header.innerHTML = `
          <span class="theme-group-icon">${meta.icon}</span>
          <div class="theme-group-info">
            <div class="theme-group-name">${group.label}</div>
            <div class="theme-group-count">${group.subThemes.length} movement${group.subThemes.length > 1 ? 's' : ''}</div>
          </div>
          <span class="theme-group-chevron">▼</span>`;

        // Accordion toggle on header click
        header.addEventListener('click', () => {
          groupDiv.classList.toggle('collapsed');
          // Trigger checkScroll after transition completes
          setTimeout(checkScroll, 150);
        });

        groupDiv.appendChild(header);

        // Sub-theme buttons
        const sublist = document.createElement('div');
        sublist.className = 'theme-sublist';

        group.subThemes.forEach(sub => {
          const subMeta = THEME_SUB_META[sub.id] || { icon: '▸', desc: '' };
          const btn = document.createElement('button');
          btn.className = 'theme-btn';
          btn.dataset.themeId = sub.id;
          if (subMeta.desc) btn.title = subMeta.desc;
          btn.innerHTML = `
            <span class="theme-btn-icon">${subMeta.icon}</span>
            <span class="theme-btn-label">${sub.label}</span>
            <span class="theme-btn-count">${subCounts[sub.id]}</span>`;

          allThemeBtns.push(btn);

          btn.addEventListener('click', (e) => {
            e.stopPropagation(); // don't bubble to header accordion
            if (currentThemeFilter === sub.id) {
              deactivateTheme(allThemeBtns);
            } else {
              currentThemeFilter = sub.id;
              allThemeBtns.forEach(b => b.classList.remove('active'));
              btn.classList.add('active');
              btnThemes.classList.add('active-theme');
              btnThemes.querySelector('i').textContent = '🔍';
              // Show banner with icon & historical period description
              const activeTextEl = document.getElementById('themes-active-text');
              activeTextEl.innerHTML = `${subMeta.icon} <strong>${sub.label}</strong>${subMeta.desc ? `<span class="theme-active-desc">${subMeta.desc}</span>` : ''}`;
              document.getElementById('themes-active-banner').classList.add('show');
              recomputeLanes();
              
              // Zoom and pan to center around the active theme characters
              const themePeople = [...vietnamesePeople, ...worldPeople];
              if (themePeople.length > 0) {
                const minYear = Math.min(...themePeople.map(p => p.born));
                const maxYear = Math.max(...themePeople.map(p => p.died));
                const yearSpan = Math.max(maxYear - minYear, 50);
                const centerYear = minYear + (maxYear - minYear) / 2;
                
                // Set scale to fit the span in ~70% of screen width
                const idealScale = (canvas.width * 0.7) / yearSpan;
                vpScale = Math.min(Math.max(idealScale, 0.15), 10.0);
                
                // Pan to center
                vpX = centerYear - (canvas.width / 2) / vpScale;
              }
              
              snapToAxis();
              render();
            }
          });
          sublist.appendChild(btn);
        });

        groupDiv.appendChild(sublist);
        panelBody.appendChild(groupDiv);
      });

      // Scroll hint: hide when scrolled to bottom
      if (scrollHint) {
        panelBody.addEventListener('scroll', checkScroll);
        // Initial check after a brief delay (content must render first)
        setTimeout(checkScroll, 100);
      }

      // Prevent wheel events on themes panel from zooming or scrolling the canvas underneath
      themesPanel.addEventListener('wheel', (e) => {
        e.stopPropagation();
      }, { passive: true });

      // Wire clear button
      const clearBtn = document.getElementById('themes-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deactivateTheme(allThemeBtns);
        });
      }
    }


    // ─── QUIZ MODE ───────────────────────────────────────────
    (function() {
      const overlay   = document.getElementById('quiz-overlay');
      const startScr  = document.getElementById('quiz-start');
      const questionScr = document.getElementById('quiz-question');
      const resultScr = document.getElementById('quiz-result');
      const confirmModal = document.getElementById('quiz-confirm-modal');
      const confirmMsg   = document.getElementById('quiz-confirm-msg');

      let quizState = { questions: [], current: 0, score: 0, answered: [] };

      function isQuizInProgress() {
        return questionScr.classList.contains('show');
      }
      function hideExitConfirm() {
        if (confirmModal) {
          confirmModal.classList.remove('show');
          confirmModal.setAttribute('aria-hidden', 'true');
        }
      }
      function showExitConfirm() {
        if (!confirmModal) { closeQuiz(); return; }
        const step = Math.min(quizState.current + 1, quizState.questions.length || 10);
        const total = quizState.questions.length || 10;
        if (confirmMsg) {
          confirmMsg.textContent = `Bạn đang làm dở câu ${step}/${total}. Thoát bây giờ sẽ mất tiến độ hiện tại.`;
        }
        confirmModal.classList.add('show');
        confirmModal.setAttribute('aria-hidden', 'false');
      }
      function requestCloseQuiz() {
        if (isQuizInProgress()) {
          if (confirmModal && confirmModal.classList.contains('show')) {
            hideExitConfirm();
          } else {
            showExitConfirm();
          }
        } else {
          closeQuiz();
        }
      }

      function openQuiz() {
        hideExitConfirm();
        overlay.classList.add('show');
        showStart();
      }
      function closeQuiz() {
        hideExitConfirm();
        overlay.classList.remove('show');
        closeQuizDropdown();
      }

      function showStart() {
        startScr.style.display = '';
        questionScr.classList.remove('show');
        resultScr.classList.remove('show');
      }

      // Shuffle util
      function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }

      let currentHintUsed = false;

      
      const CAT_ICONS = {
        'Art': '🎨', 'Science': '🔬', 'Military': '⚔️',
        'Political': '🏛️', 'Literature': '📖', 'Philosophy': '📜',
        'Medical': '⚕️', 'Business': '💼', 'Sport': '🏅',
        'Religious': '🕌', 'Entertainment': '🎭', 'Criminal': '⛓️', 'Others': '✦'
      };
  
      function startQuiz() {
        // Pick 10 random people with a desc
        const pool = people.filter(p => p.desc && p.desc.trim().length > 20);
        const questions = shuffle(pool).slice(0, 10);
        quizState = { questions, current: 0, score: 0, answered: [] };
        currentHintUsed = false;
        startScr.style.display = 'none';
        resultScr.classList.remove('show');
        showQuestion();
      }

      function showQuestion() {
        const q = quizState.questions[quizState.current];
        const idx = quizState.current;
        currentHintUsed = false;

        questionScr.classList.add('show');

        // Dynamic Accent Color per Category
        const qBox = document.getElementById('quiz-box');
        if (qBox) {
          const hex = (q.color || '#4ade80').replace('#','');
          const r = parseInt(hex.slice(0,2),16) || 74;
          const g = parseInt(hex.slice(2,4),16) || 222;
          const b = parseInt(hex.slice(4,6),16) || 128;
          qBox.style.setProperty('--qaccent', q.color || '#4ade80');
          qBox.style.setProperty('--qaccent-rgb', `${r},${g},${b}`);
        }

        // Header & Live Score
        document.getElementById('quiz-progress-bar').style.width = (idx / 10 * 100) + '%';
        document.getElementById('quiz-counter').textContent = `CÂU ${idx + 1} / 10`;
        document.getElementById('quiz-live-score').textContent = `⭐ ${quizState.score} / 100đ`;

        // Clue: meta pills with icons
        const metaEl = document.getElementById('quiz-meta');
        metaEl.innerHTML = '';
        const years = document.createElement('span');
        years.className = 'quiz-meta-pill';
        const bornStr = q.born < 0 ? `${Math.abs(q.born)} BC` : q.born;
        const diedStr = (q.died >= 2025) ? 'nay' : (q.died < 0 ? `${Math.abs(q.died)} BC` : q.died);
        years.textContent = `📅 ${bornStr} – ${diedStr}`;
        metaEl.appendChild(years);

        const catPill = document.createElement('span');
        catPill.className = 'quiz-meta-pill';
        const catIcon = CAT_ICONS[q.primary_tag] || '✦';
        catPill.textContent = `${catIcon} ${q.primary_tag}`;
        catPill.style.color = q.color;
        catPill.style.borderColor = q.color + '44';
        metaEl.appendChild(catPill);

        if (q.nationality) {
          const natPill = document.createElement('span');
          natPill.className = 'quiz-meta-pill';
          natPill.textContent = `🌍 ${q.nationality}`;
          metaEl.appendChild(natPill);
        }

        // Adaptive glow based on category color
        const clueBox = document.getElementById('quiz-clue-box');
        if (clueBox) {
          clueBox.style.borderColor = (q.color || '#4ade80') + '44';
          clueBox.style.boxShadow = `0 8px 32px rgba(0, 0, 0, 0.5), 0 0 25px ${q.color || '#4ade80'}18`;
        }

        // Hint Image Button
        const hintBtn = document.createElement('button');
        hintBtn.id = 'quiz-hint-btn';
        hintBtn.className = 'quiz-hint-btn';
        const hintBox = document.getElementById('quiz-hint-box');
        const hintImg = document.getElementById('quiz-hint-img');
        hintBox.style.display = 'none';
        hintImg.src = '';

        if (q.image && q.image.trim() !== '') {
          hintBtn.innerHTML = '👁️ Mở ảnh gợi ý (-5đ)';
          hintBtn.title = 'Xem chân dung nhân vật (Trả lời đúng câu này nhận tối đa 5 điểm)';
          hintBtn.addEventListener('click', () => {
            if (answered || currentHintUsed) return;
            currentHintUsed = true;
            hintBtn.disabled = true;
            hintBtn.classList.add('revealed');
            hintBtn.innerHTML = '✓ Đã mở ảnh (Tối đa 5đ)';
            hintImg.src = q.image;
            hintBox.style.display = 'flex';
          });
        } else {
          hintBtn.style.display = 'none';
        }
        metaEl.appendChild(hintBtn);

        // Desc — strip name occurrences (full names first, then individual word tokens)
        let desc = q.desc || '';
        const stopWords = new Set([
          'of', 'the', 'de', 'da', 'di', 'von', 'der', 'and', 'del', 'du', 'la', 'le',
          'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x',
          'nam', 'việt'
        ]);

        const rawTokens = [];
        [q.title, q.fullName].forEach(name => {
          if (!name) return;
          const parts = name.split(/[\s\-,\(\)]+/);
          parts.forEach(p => {
            const clean = p.trim().replace(/['"“”‘’]/g, '');
            if (clean) rawTokens.push(clean);
          });
        });

        const tokensToHide = [];
        const seen = new Set();

        const isVietnamese = q.nationality === 'Vietnamese';
        let firstWord = '';
        if (isVietnamese) {
          const parts = q.title.trim().split(/[\s\-,\(\)]+/);
          if (parts.length > 0) {
            firstWord = parts[0].trim().toLowerCase();
          }
        }

        // Add full names first so they are replaced before individual words
        [q.title, q.fullName].forEach(name => {
          if (name && name.trim() && name.trim().length > 2) {
            const val = name.trim();
            if (isVietnamese) return;
            if (!seen.has(val.toLowerCase())) {
              tokensToHide.push(val);
              seen.add(val.toLowerCase());
            }
          }
        });

        rawTokens.forEach(tok => {
          const lower = tok.toLowerCase();
          if (lower.length < 2) return;
          if (stopWords.has(lower)) return;
          if (isVietnamese && lower === firstWord) return;
          if (seen.has(lower)) return;
          tokensToHide.push(tok);
          seen.add(lower);
        });

        // Sort by length descending to replace longer phrases first
        tokensToHide.sort((a, b) => b.length - a.length);

        // Replace each token in desc safely using unicode word boundaries
        tokensToHide.forEach(tok => {
          const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`(?<=^|[^a-zA-Z0-9\\u00C0-\\u017F\\u1EA0-\\u1EF9])${escaped}(?=$|[^a-zA-Z0-9\\u00C0-\\u017F\\u1EA0-\\u1EF9])`, 'gi');
          desc = desc.replace(regex, (match) => {
            const firstChar = match.charAt(0);
            const isCapitalized = firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase();
            return isCapitalized ? '___' : match;
          });
        });

        const descEl = document.getElementById('quiz-desc');
        descEl.innerHTML = desc.replace(/___/g, '<span class="quiz-blank">___</span>');

        // Reset answer area
        const input = document.getElementById('quiz-input');
        input.value = '';
        input.disabled = false;
        input.className = '';
        input.focus();
        closeQuizDropdown();

        // Reset feedback & next btn
        const fb = document.getElementById('quiz-feedback');
        fb.className = '';
        fb.style.display = 'none';
        document.getElementById('quiz-next-btn').classList.remove('show');
      }

      // ── Quiz Dropdown ──
      const qInput = document.getElementById('quiz-input');
      const qDrop  = document.getElementById('quiz-dropdown');
      let qFocusIdx = -1;
      let answered  = false;

      function buildQuizDropdown(query) {
        const q = query.trim();
        qDrop.innerHTML = '';
        if (q.length < 2) { qDrop.classList.remove('show'); return; }

        const ascii = isPureAscii(q);
        const qn = ascii ? stripAll(q) : q.toLowerCase();

        const results = people.filter(p => {
          if (ascii) {
            return p.titleClean.includes(qn) || p.fullNameClean.includes(qn);
          } else {
            return p.titleLower.includes(qn) || p.fullNameLower.includes(qn);
          }
        }).slice(0, 7);
        if (!results.length) { qDrop.classList.remove('show'); return; }

        qFocusIdx = -1;
        results.forEach((person, i) => {
          const item = document.createElement('div');
          item.className = 'quiz-dd-item';

          // If image hint was revealed, hide avatars in search dropdown to prevent visual matching
          if (!currentHintUsed && person.image) {
            const img = document.createElement('img');
            img.className = 'quiz-dd-avatar';
            img.src = person.image;
            img.onerror = () => { img.replaceWith(makeQuizPh(person)); };
            item.appendChild(img);
          } else {
            item.appendChild(makeQuizPh(person));
          }

          const nameEl = document.createElement('div');
          nameEl.className = 'quiz-dd-name';
          const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          nameEl.innerHTML = person.title.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
          item.appendChild(nameEl);

          item.addEventListener('mouseenter', () => setQuizFocus(i));
          item.addEventListener('click', () => submitAnswer(person));
          qDrop.appendChild(item);
        });

        // Position dropdown using fixed coords
        const rect = qInput.getBoundingClientRect();
        qDrop.style.left  = rect.left + 'px';
        qDrop.style.width = rect.width + 'px';
        // Decide above or below based on available space
        const spaceBelow = window.innerHeight - rect.bottom - 8;
        if (spaceBelow >= 180) {
          qDrop.style.top    = (rect.bottom + 4) + 'px';
          qDrop.style.bottom = '';
        } else {
          qDrop.style.bottom = (window.innerHeight - rect.top + 4) + 'px';
          qDrop.style.top    = '';
        }

        qDrop.classList.add('show');
      }

      function makeQuizPh(person) {
        const el = document.createElement('div');
        el.className = 'quiz-dd-placeholder';
        el.textContent = person.title.charAt(0);
        el.style.color = person.color;
        el.style.borderColor = person.color + '44';
        return el;
      }

      function setQuizFocus(idx) {
        const items = qDrop.querySelectorAll('.quiz-dd-item');
        items.forEach((it, i) => it.classList.toggle('focused', i === idx));
        qFocusIdx = idx;
      }

      function closeQuizDropdown() {
        qDrop.classList.remove('show');
        qDrop.innerHTML = '';
        qFocusIdx = -1;
      }

      qInput.addEventListener('input', e => {
        if (answered) return;
        buildQuizDropdown(e.target.value);
      });

      qInput.addEventListener('keydown', e => {
        if (answered) return;
        const items = qDrop.querySelectorAll('.quiz-dd-item');
        if (qDrop.classList.contains('show') && items.length) {
          if (e.key === 'ArrowDown') { e.preventDefault(); setQuizFocus(Math.min(qFocusIdx + 1, items.length - 1)); return; }
          if (e.key === 'ArrowUp')   { e.preventDefault(); setQuizFocus(Math.max(qFocusIdx - 1, 0)); return; }
          if (e.key === 'Enter' && qFocusIdx >= 0) { e.preventDefault(); items[qFocusIdx].click(); return; }
          if (e.key === 'Escape') { closeQuizDropdown(); return; }
        }
      });

      // ── Submit Answer ──
      function submitAnswer(selected) {
        answered = true;
        closeQuizDropdown();

        const hintBtn = document.getElementById('quiz-hint-btn');
        if (hintBtn) hintBtn.disabled = true;

        const correct = quizState.questions[quizState.current];
        const isCorrect = selected.title === correct.title;
        const points = isCorrect ? (currentHintUsed ? 5 : 10) : 0;

        quizState.score += points;
        quizState.answered.push({ person: correct, isCorrect, points, usedHint: currentHintUsed });

        // Update live score display with flash animation
        const liveScoreEl = document.getElementById('quiz-live-score');
        if (liveScoreEl) {
          liveScoreEl.textContent = `⭐ ${quizState.score} / 100đ`;
          liveScoreEl.classList.remove('score-flash');
          void liveScoreEl.offsetWidth;
          liveScoreEl.classList.add('score-flash');
        }

        // Style input
        qInput.value = selected.title;
        qInput.disabled = true;
        qInput.className = isCorrect ? 'correct' : 'wrong';

        if (!isCorrect) {
          const qBox = document.getElementById('quiz-box');
          qBox.classList.remove('shake-anim');
          void qBox.offsetWidth; // trigger reflow
          qBox.classList.add('shake-anim');
        }

        // Feedback box
        const fb = document.getElementById('quiz-feedback');
        fb.style.display = '';
        fb.className = isCorrect ? 'show correct-fb' : 'show wrong-fb';

        const fbVerdict = document.getElementById('quiz-fb-verdict');
        if (isCorrect) {
          fbVerdict.innerHTML = points === 10 
            ? '✓ Chính xác! <span style="color:#4ade80;font-weight:700;margin-left:6px;">(+10 điểm)</span>' 
            : '✓ Chính xác! <span style="color:#86efac;font-weight:700;margin-left:6px;">(+5 điểm · Đã mở ảnh)</span>';
        } else {
          fbVerdict.innerHTML = '✗ Chưa đúng <span style="color:#f87171;font-weight:700;margin-left:6px;">(0 điểm)</span>';
        }
        document.getElementById('quiz-fb-answer').textContent = correct.title;

        const bs = correct.born < 0 ? `${Math.abs(correct.born)} BC` : correct.born;
        const ds = correct.died >= 2025 ? 'nay' : (correct.died < 0 ? `${Math.abs(correct.died)} BC` : correct.died);
        document.getElementById('quiz-fb-years').textContent = `${bs} – ${ds} · ${correct.nationality || ''}`;

        const portrait = document.getElementById('quiz-fb-portrait');
        if (correct.image) {
          portrait.src = correct.image;
          portrait.style.display = 'block';
          portrait.onerror = () => { portrait.style.display = 'none'; };
        } else {
          portrait.style.display = 'none';
        }

        // Show next / finish btn
        const nextBtn = document.getElementById('quiz-next-btn');
        const isLast = quizState.current >= 9;
        nextBtn.textContent = isLast ? 'Xem kết quả →' : 'Câu tiếp theo →';
        nextBtn.classList.add('show');
      }

      // ── Next Question ──
      document.getElementById('quiz-next-btn').addEventListener('click', () => {
        answered = false;
        quizState.current++;
        if (quizState.current >= 10) {
          showResult();
        } else {
          showQuestion();
        }
      });

      // ── Result Screen ──
      function showResult() {
        questionScr.classList.remove('show');
        resultScr.classList.add('show');

        document.getElementById('quiz-progress-bar').style.width = '100%';

        // Rolling score counter animation
        const scoreNumEl = document.getElementById('quiz-score-num');
        const targetScore = quizState.score;
        let currentCount = 0;
        const duration = 1200;
        const startTime = performance.now();

        function animateCounter(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const easeOut = 1 - Math.pow(1 - progress, 3);
          currentCount = Math.round(easeOut * targetScore);
          scoreNumEl.textContent = currentCount;
          if (progress < 1) {
            requestAnimationFrame(animateCounter);
          } else {
            scoreNumEl.textContent = targetScore;
          }
        }
        requestAnimationFrame(animateCounter);

        // Rank Badges & Messages
        let rankBadge = '';
        let rankMsg = '';
        if (targetScore >= 95) {
          rankBadge = '<div class="quiz-rank-badge">👑 Đại Học Giả Toàn Thư</div>';
          rankMsg = 'Kiến thức sử học đỉnh cao, vô cùng xuất sắc! 🌟';
        } else if (targetScore >= 75) {
          rankBadge = '<div class="quiz-rank-badge">📜 Nhà Thông Thái Xuất Chúng</div>';
          rankMsg = 'Khả năng nhận diện nhân vật rất cừ khôi! 🏆';
        } else if (targetScore >= 50) {
          rankBadge = '<div class="quiz-rank-badge">🧭 Nhà Thám Hiểm Lịch Sử</div>';
          rankMsg = 'Kết quả khá tốt, tiếp tục khám phá nhé! 🎉';
        } else if (targetScore >= 30) {
          rankBadge = '<div class="quiz-rank-badge">🕯️ Học Viên Lịch Sử</div>';
          rankMsg = 'Không tệ, thêm chút nữa là đạt mốc cao rồi! 👍';
        } else {
          rankBadge = '<div class="quiz-rank-badge">🌱 Tập Sự Khám Phá</div>';
          rankMsg = 'Đừng nản lòng, chơi lại để mở rộng tri thức nhé! 💪';
        }

        const rankWrap = document.getElementById('quiz-rank-wrap');
        if (rankWrap) rankWrap.innerHTML = rankBadge;
        document.getElementById('quiz-score-msg').textContent = rankMsg;

        // Dots
        const dotsEl = document.getElementById('quiz-result-dots');
        dotsEl.innerHTML = '';
        quizState.answered.forEach(a => {
          const d = document.createElement('div');
          let dotCls = 'wrong';
          if (a.points === 10) dotCls = 'correct';
          else if (a.points === 5) dotCls = 'half';
          d.className = 'quiz-dot ' + dotCls;
          d.title = `${a.person.title}: ${a.points} điểm`;
          dotsEl.appendChild(d);
        });

        // List
        const listEl = document.getElementById('quiz-result-items');
        listEl.innerHTML = '';
        quizState.answered.forEach(a => {
          const p = a.person;
          const item = document.createElement('div');
          let itemCls = 'ri-wrong';
          if (a.points === 10) itemCls = 'ri-correct';
          else if (a.points === 5) itemCls = 'ri-half';
          item.className = 'quiz-result-item ' + itemCls;

          if (p.image) {
            const img = document.createElement('img');
            img.src = p.image;
            img.onerror = () => { img.replaceWith(makeRiPh(p)); };
            item.appendChild(img);
          } else {
            item.appendChild(makeRiPh(p));
          }

          const nameEl = document.createElement('div');
          nameEl.className = 'ri-name';
          nameEl.textContent = p.title;
          item.appendChild(nameEl);

          const bs = p.born < 0 ? `${Math.abs(p.born)} BC` : p.born;
          const ds = p.died >= 2025 ? 'nay' : (p.died < 0 ? `${Math.abs(p.died)} BC` : p.died);
          const yr = document.createElement('div');
          yr.className = 'ri-years';
          yr.textContent = `${bs} – ${ds}`;
          item.appendChild(yr);

          const scoreBadge = document.createElement('span');
          scoreBadge.className = `ri-score-tag ri-score-${a.points}`;
          scoreBadge.textContent = a.points > 0 ? `+${a.points}đ` : '0đ';
          item.appendChild(scoreBadge);

          const icon = document.createElement('div');
          icon.className = 'ri-icon';
          icon.textContent = a.isCorrect ? '✓' : '✗';
          icon.style.color = a.points === 10 ? '#22c55e' : (a.points === 5 ? '#86efac' : '#f87171');
          item.appendChild(icon);

          listEl.appendChild(item);
        });
      }

      function makeRiPh(person) {
        const el = document.createElement('div');
        el.className = 'ri-ph';
        el.textContent = person.title.charAt(0);
        el.style.color = person.color;
        el.style.borderColor = person.color + '55';
        return el;
      }

      // ── Wire buttons ──
      document.getElementById('quiz-btn').addEventListener('click', openQuiz);
      document.getElementById('quiz-start-btn').addEventListener('click', () => { answered = false; startQuiz(); });
      document.getElementById('quiz-start-close').addEventListener('click', closeQuiz);
      document.getElementById('quiz-replay-btn').addEventListener('click', () => { answered = false; startQuiz(); });
      document.getElementById('quiz-close-btn').addEventListener('click', closeQuiz);

      // Close on backdrop click & Escape (with confirm if mid-quiz)
      overlay.addEventListener('click', e => { if (e.target === overlay) requestCloseQuiz(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('show')) requestCloseQuiz(); });

      // Exit confirm modal actions
      if (confirmModal) {
        document.getElementById('quiz-confirm-cancel').addEventListener('click', hideExitConfirm);
        document.getElementById('quiz-confirm-exit').addEventListener('click', closeQuiz);
        confirmModal.addEventListener('click', e => { if (e.target === confirmModal) hideExitConfirm(); });
      }
    })();

    // ─── INIT ────────────────────────────────────────────────
    initThemes();
    buildSidebar();
    window.addEventListener('resize', () => { resize(); });
    resize();