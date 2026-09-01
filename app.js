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
      'Jean-Paul Sartre', 'Magnus Carlsen'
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

    function matchesNationality(p) {
      if (activeNationalities.size === 0) return true; // none selected = show all
      let nat = p.nationality || '';
      // Check if this person belongs to any defined nationality group
      const KNOWN_NATS = new Set([
        'Vietnamese','American','British','French','German','Italian','Spanish','Russian',
        'Chinese','Chinese/Taiwanese','Taiwanese','ASEAN/Taiwanese',
        'North Korean','South Korean','Korean',
        'Iranian','Australian','Greek','Roman','Greek/Roman',
        'Scandinavian','Norwegian','Swedish','Danish','Finnish',
        'Thai','Malaysian','Indonesian','Filipino','Singaporean','Cambodian','Lao','Burmese','Bruneian','ASEAN',
        'Latin American','African','Pakistani'
      ]);
      const isKnown = KNOWN_NATS.has(nat);
      if (activeNationalities.has('Others') && !isKnown) return true;
      if (activeNationalities.has('Korean') && (nat === 'North Korean' || nat === 'South Korean' || nat === 'Korean')) return true;
      if (activeNationalities.has('ASEAN') && (nat === 'Vietnamese' || nat === 'ASEAN' || nat === 'Thai' || nat === 'Malaysian' || nat === 'Indonesian' || nat === 'Filipino' || nat === 'Singaporean' || nat === 'Cambodian' || nat === 'Lao' || nat === 'Burmese' || nat === 'Bruneian' || nat === 'ASEAN/Taiwanese')) return true;
      if (activeNationalities.has('Greek/Roman') && (nat === 'Greek' || nat === 'Roman' || nat === 'Greek/Roman')) return true;
      if (activeNationalities.has('Chinese') && (nat === 'Chinese' || nat === 'Chinese/Taiwanese')) return true;
      if (activeNationalities.has('Taiwanese') && (nat === 'Taiwanese' || nat === 'Chinese/Taiwanese' || nat === 'ASEAN/Taiwanese')) return true;
      if (activeNationalities.has('Scandinavian') && (nat === 'Scandinavian' || nat === 'Norwegian' || nat === 'Swedish' || nat === 'Danish' || nat === 'Finnish')) return true;
      return activeNationalities.has(nat);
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

      // Apply custom background styling if special
      if (title === 'Hồ Chí Minh') {
        modalEl.style.background = 'linear-gradient(135deg, #2d0a0b 0%, #1e1107 100%)';
        modalEl.style.borderColor = '#ffd54f';
        modalEl.style.boxShadow = '0 0 40px rgba(218, 165, 32, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#ffe082';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        
        portraitEl.style.borderColor = '#ffd54f';
        portraitEl.style.boxShadow = '0 0 15px rgba(253, 216, 53, 0.4)';
      } else if (title === 'Mao Trạch Đông') {
        // Simplified title font & shadow per user request
        modalEl.style.background = 'linear-gradient(135deg, #420606 0%, #1c0202 70%, #0d0d0d 100%)';
        modalEl.style.borderColor = '#ff1744';
        modalEl.style.boxShadow = '0 0 40px rgba(255, 23, 68, 0.35), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#ffea00';
        titleEl.style.fontFamily = "'Playfair Display', serif";
        titleEl.style.textShadow = 'none';
        
        portraitEl.style.borderColor = '#ff1744';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 23, 68, 0.4)';
      } else if (title === 'Adolf Hitler') {
        modalEl.style.background = 'linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 60%, #050505 100%)';
        modalEl.style.borderColor = '#bf1d1d';
        modalEl.style.boxShadow = '0 0 35px rgba(191, 29, 29, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#f5f5f5';
        titleEl.style.textShadow = '0 0 8px rgba(191, 29, 29, 0.5)';
        
        portraitEl.style.borderColor = '#bf1d1d';
        portraitEl.style.boxShadow = '0 0 15px rgba(191, 29, 29, 0.4)';
      } else if (title === 'Sigmund Freud') {
        modalEl.style.background = 'linear-gradient(135deg, #0e051d 0%, #20063b 60%, #4a0d4c 100%)';
        modalEl.style.borderColor = '#00e5ff';
        modalEl.style.boxShadow = '0 0 50px rgba(0, 229, 255, 0.35), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#e1f5fe';
        titleEl.style.textShadow = '0 0 10px #00e5ff, 0 0 20px #d500f9';
        
        portraitEl.style.borderColor = '#d500f9';
        portraitEl.style.boxShadow = '0 0 15px rgba(213, 0, 249, 0.5)';
      } else if (title === 'Albert Einstein') {
        modalEl.style.background = 'linear-gradient(135deg, #000411 0%, #001233 40%, #002855 100%)';
        modalEl.style.borderColor = '#bd93f9';
        modalEl.style.boxShadow = '0 0 40px rgba(189, 147, 249, 0.35), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#e8eaed';
        titleEl.style.textShadow = '0 0 8px rgba(189, 147, 249, 0.8)';
        
        portraitEl.style.borderColor = '#bd93f9';
        portraitEl.style.boxShadow = '0 0 15px rgba(189, 147, 249, 0.4)';
      } else if (title === 'Lionel Messi') {
        // Messi: Football & Golden theme
        modalEl.style.background = 'linear-gradient(135deg, #0c1a2f 0%, #172a45 60%, #0d1a2d 100%)';
        modalEl.style.borderColor = '#ffd700';
        modalEl.style.boxShadow = '0 0 40px rgba(255, 215, 0, 0.25), 0 20px 60px rgba(0, 0, 0, 0.8)';
        
        titleEl.style.color = '#ffd700';
        titleEl.style.textShadow = '0 0 10px rgba(255, 215, 0, 0.3)';
        
        portraitEl.style.borderColor = '#ffd700';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 215, 0, 0.3)';
      } else if (title === 'Chu Nguyên Chương') {
        // Chu Nguyen Chuong: Imperial Chinese Dynasty style
        modalEl.style.background = 'linear-gradient(135deg, #2c0808 0%, #4a1212 50%, #1f0505 100%)';
        modalEl.style.borderColor = '#ffd700';
        modalEl.style.boxShadow = '0 0 35px rgba(255, 215, 0, 0.3), 0 20px 60px rgba(0, 0, 0, 0.8)';
        
        titleEl.style.color = '#ffb300';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.6)';
        
        portraitEl.style.borderColor = '#ffd700';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 215, 0, 0.4)';
      } else if (title === 'Joseph Stalin') {
        // Stalin: Brutalist Soviet theme
        modalEl.style.background = 'linear-gradient(135deg, #2b2b2b 0%, #1e1111 60%, #141414 100%)';
        modalEl.style.borderColor = '#d32f2f';
        modalEl.style.boxShadow = '0 0 35px rgba(211, 47, 47, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        
        titleEl.style.color = '#ff5252';
        titleEl.style.textShadow = '0 1px 3px rgba(0,0,0,0.8)';
        
        portraitEl.style.borderColor = '#d32f2f';
        portraitEl.style.boxShadow = '0 0 15px rgba(211, 47, 47, 0.3)';
      } else if (title === 'J. Robert Oppenheimer') {
        modalEl.style.background = 'linear-gradient(135deg, #120d0a 0%, #1c1512 60%, #0d0d0d 100%)';
        modalEl.style.borderColor = '#ff7700';
        modalEl.style.boxShadow = '0 0 45px rgba(255, 119, 0, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffb366';
        titleEl.style.textShadow = '0 0 8px rgba(255, 119, 0, 0.4)';
        portraitEl.style.borderColor = '#ff7700';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 119, 0, 0.3)';
      } else if (title === 'Immanuel Kant') {
        modalEl.style.background = 'linear-gradient(135deg, #090a0f 0%, #151821 70%, #050505 100%)';
        modalEl.style.borderColor = '#d4af37';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 175, 55, 0.2), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#f5e6c8';
        titleEl.style.textShadow = '0 0 10px rgba(212, 175, 55, 0.25)';
        portraitEl.style.borderColor = '#d4af37';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 175, 55, 0.25)';
      } else if (title === 'Aristotle') {
        modalEl.style.background = 'linear-gradient(135deg, #171512 0%, #2b251d 60%, #0d0d0d 100%)';
        modalEl.style.borderColor = '#c9a96e';
        modalEl.style.boxShadow = '0 0 45px rgba(201, 169, 110, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#c9a96e';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        portraitEl.style.borderColor = '#c9a96e';
        portraitEl.style.boxShadow = '0 0 15px rgba(201, 169, 110, 0.3)';
      } else if (title === 'Napoleon Bonaparte') {
        modalEl.style.background = 'linear-gradient(135deg, #091326 0%, #152647 60%, #080d1a 100%)';
        modalEl.style.borderColor = '#d4af37';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 175, 55, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffd700';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        portraitEl.style.borderColor = '#d4af37';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 175, 55, 0.3)';
      } else if (title === 'Phan Châu Trinh') {
        modalEl.style.background = 'linear-gradient(135deg, #101615 0%, #1a2422 60%, #0d1211 100%)';
        modalEl.style.borderColor = '#00bfa5';
        modalEl.style.boxShadow = '0 0 45px rgba(0, 191, 165, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#e0f2f1';
        titleEl.style.textShadow = '0 0 8px rgba(0, 191, 165, 0.4)';
        portraitEl.style.borderColor = '#00bfa5';
        portraitEl.style.boxShadow = '0 0 15px rgba(0, 191, 165, 0.3)';
      } else if (title === 'Lê Thái Tổ') {
        modalEl.style.background = 'linear-gradient(135deg, #1c1505 0%, #2e2107 60%, #0f0b02 100%)';
        modalEl.style.borderColor = '#d4af37';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 175, 55, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffd700';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.6)';
        portraitEl.style.borderColor = '#d4af37';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 175, 55, 0.35)';
      } else if (title === 'Khổng Tử') {
        modalEl.style.background = 'linear-gradient(135deg, #16120e 0%, #2b1f16 60%, #0d0d0d 100%)';
        modalEl.style.borderColor = '#b58a3e';
        modalEl.style.boxShadow = '0 0 45px rgba(181, 138, 62, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#e6d5bc';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        portraitEl.style.borderColor = '#b58a3e';
        portraitEl.style.boxShadow = '0 0 15px rgba(181, 138, 62, 0.3)';
      } else if (title === 'Thích-ca Mâu-ni') {
        modalEl.style.background = 'linear-gradient(135deg, #1c0e00 0%, #301a02 60%, #0d0600 100%)';
        modalEl.style.borderColor = '#ffb300';
        modalEl.style.boxShadow = '0 0 50px rgba(255, 179, 0, 0.35), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffe082';
        titleEl.style.textShadow = '0 0 12px rgba(255, 179, 0, 0.5)';
        portraitEl.style.borderColor = '#ffb300';
        portraitEl.style.boxShadow = '0 0 20px rgba(255, 179, 0, 0.4)';
      } else if (title === 'Isaac Newton') {
        modalEl.style.background = 'linear-gradient(135deg, #0a0b12 0%, #151926 60%, #05060a 100%)';
        modalEl.style.borderColor = '#66ccff';
        modalEl.style.boxShadow = '0 0 45px rgba(102, 204, 255, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#cceeff';
        titleEl.style.textShadow = '0 0 10px rgba(102, 204, 255, 0.4)';
        portraitEl.style.borderColor = '#66ccff';
        portraitEl.style.boxShadow = '0 0 15px rgba(102, 204, 255, 0.3)';
      } else if (title === 'Tư Mã Thiên') {
        modalEl.style.background = 'linear-gradient(135deg, #16120e 0%, #2b1f16 60%, #0d0d0d 100%)';
        modalEl.style.borderColor = '#c9a96e';
        modalEl.style.boxShadow = '0 0 45px rgba(201, 169, 110, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#e6d5bc';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        portraitEl.style.borderColor = '#c9a96e';
        portraitEl.style.boxShadow = '0 0 15px rgba(201, 169, 110, 0.3)';
      } else if (title === 'Zarathustra') {
        modalEl.style.background = 'linear-gradient(135deg, #1b120c 0%, #2e1d13 60%, #0d0906 100%)';
        modalEl.style.borderColor = '#d4a373';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 163, 115, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#f5ebd6';
        titleEl.style.textShadow = '0 0 8px rgba(212, 163, 115, 0.4)';
        portraitEl.style.borderColor = '#d4a373';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 163, 115, 0.3)';
      } else if (title === 'Võ Nguyên Giáp') {
        modalEl.style.background = 'linear-gradient(135deg, #1f0b0d 0%, #301114 60%, #0d0304 100%)';
        modalEl.style.borderColor = '#990000';
        modalEl.style.boxShadow = '0 0 45px rgba(215, 38, 61, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffccd2';
        titleEl.style.textShadow = '0 0 10px rgba(215, 38, 61, 0.4)';
        portraitEl.style.borderColor = '#990000';
        portraitEl.style.boxShadow = '0 0 15px rgba(215, 38, 61, 0.35)';
      } else if (title === 'Julius Caesar') {
        modalEl.style.background = 'linear-gradient(135deg, #14081c 0%, #230d30 60%, #08030b 100%)';
        modalEl.style.borderColor = '#d4af37';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 175, 55, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#f3e3b3';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.6)';
        portraitEl.style.borderColor = '#d4af37';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 175, 55, 0.35)';
      } else if (title === 'Thiên hoàng Minh Trị') {
        modalEl.style.background = 'linear-gradient(135deg, #1c0307 0%, #2e050c 60%, #0d0103 100%)';
        modalEl.style.borderColor = '#bc002d';
        modalEl.style.boxShadow = '0 0 45px rgba(188, 0, 45, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffccd2';
        titleEl.style.textShadow = '0 2px 4px rgba(0,0,0,0.5)';
        portraitEl.style.borderColor = '#bc002d';
        portraitEl.style.boxShadow = '0 0 15px rgba(188, 0, 45, 0.3)';
      } else if (title === 'Yuri Gagarin') {
        modalEl.style.background = 'linear-gradient(135deg, #090e1a 0%, #111a30 60%, #04070d 100%)';
        modalEl.style.borderColor = '#2979ff';
        modalEl.style.boxShadow = '0 0 45px rgba(41, 121, 255, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#d8e6ff';
        titleEl.style.textShadow = '0 0 10px rgba(41, 121, 255, 0.5)';
        portraitEl.style.borderColor = '#ff1744';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 23, 68, 0.3)';
      } else if (title === 'Kawabata Yasunari') {
        modalEl.style.background = 'linear-gradient(135deg, #0d1a0f 0%, #152618 60%, #060d07 100%)';
        modalEl.style.borderColor = '#2f5233';
        modalEl.style.boxShadow = '0 0 45px rgba(47, 82, 51, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#dcebdc';
        titleEl.style.textShadow = '0 0 8px rgba(47, 82, 51, 0.4)';
        portraitEl.style.borderColor = '#2f5233';
        portraitEl.style.boxShadow = '0 0 15px rgba(47, 82, 51, 0.3)';
      } else if (title === 'Milan Kundera') {
        modalEl.style.background = 'linear-gradient(135deg, #101511 0%, #19241b 60%, #0b0e0c 100%)';
        modalEl.style.borderColor = '#81c784';
        modalEl.style.boxShadow = '0 0 45px rgba(129, 199, 132, 0.2), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#e8f5e9';
        titleEl.style.textShadow = '0 0 8px rgba(129, 199, 132, 0.3)';
        portraitEl.style.borderColor = '#81c784';
        portraitEl.style.boxShadow = '0 0 15px rgba(129, 199, 132, 0.25)';
      } else if (title === 'Trần Hưng Đạo') {
        modalEl.style.background = 'linear-gradient(135deg, #24070a 0%, #3a0d12 60%, #100204 100%)';
        modalEl.style.borderColor = '#d4af37';
        modalEl.style.boxShadow = '0 0 45px rgba(212, 175, 55, 0.3), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffd700';
        titleEl.style.textShadow = '0 2px 5px rgba(0, 0, 0, 0.6)';
        portraitEl.style.borderColor = '#d4af37';
        portraitEl.style.boxShadow = '0 0 15px rgba(212, 175, 55, 0.35)';
      } else if (title === 'Galileo Galilei') {
        modalEl.style.background = 'linear-gradient(135deg, #09121a 0%, #112233 60%, #04090d 100%)';
        modalEl.style.borderColor = '#66ccff';
        modalEl.style.boxShadow = '0 0 45px rgba(102, 204, 255, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#cceeff';
        titleEl.style.textShadow = '0 0 10px rgba(102, 204, 255, 0.4)';
        portraitEl.style.borderColor = '#66ccff';
        portraitEl.style.boxShadow = '0 0 15px rgba(102, 204, 255, 0.3)';
      } else if (title === 'Simone de Beauvoir') {
        modalEl.style.background = 'linear-gradient(135deg, #18091a 0%, #2e1030 60%, #0c040d 100%)';
        modalEl.style.borderColor = '#d870ad';
        modalEl.style.boxShadow = '0 0 45px rgba(216, 112, 173, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#fce4ec';
        titleEl.style.textShadow = '0 0 10px rgba(216, 112, 173, 0.4)';
        portraitEl.style.borderColor = '#d870ad';
        portraitEl.style.boxShadow = '0 0 15px rgba(216, 112, 173, 0.3)';
      } else if (title === 'Michel Foucault') {
        modalEl.style.background = 'linear-gradient(135deg, #100a1c 0%, #1e1430 60%, #08050e 100%)';
        modalEl.style.borderColor = '#9b5de5';
        modalEl.style.boxShadow = '0 0 45px rgba(155, 93, 229, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#f3e8ff';
        titleEl.style.textShadow = '0 0 10px rgba(155, 93, 229, 0.4)';
        portraitEl.style.borderColor = '#9b5de5';
        portraitEl.style.boxShadow = '0 0 15px rgba(155, 93, 229, 0.3)';
      } else if (title === 'Trần Đức Thảo') {
        modalEl.style.background = 'linear-gradient(135deg, #091715 0%, #122c28 60%, #050d0c 100%)';
        modalEl.style.borderColor = '#2ec4b6';
        modalEl.style.boxShadow = '0 0 45px rgba(46, 196, 182, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#cbf3f0';
        titleEl.style.textShadow = '0 0 10px rgba(46, 196, 182, 0.4)';
        portraitEl.style.borderColor = '#2ec4b6';
        portraitEl.style.boxShadow = '0 0 15px rgba(46, 196, 182, 0.3)';
      } else if (title === 'Friedrich Nietzsche') {
        modalEl.style.background = 'linear-gradient(135deg, #1e0d07 0%, #30170b 60%, #0f0502 100%)';
        modalEl.style.borderColor = '#ff9f1c';
        modalEl.style.boxShadow = '0 0 45px rgba(255, 159, 28, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ffe6cc';
        titleEl.style.textShadow = '0 0 10px rgba(255, 159, 28, 0.4)';
        portraitEl.style.borderColor = '#ff9f1c';
        portraitEl.style.boxShadow = '0 0 15px rgba(255, 159, 28, 0.3)';
      } else if (title === 'Jean-Paul Sartre') {
        modalEl.style.background = 'linear-gradient(135deg, #1c1511 0%, #0f0b09 100%)';
        modalEl.style.borderColor = '#b89742';
        modalEl.style.boxShadow = '0 0 45px rgba(184, 151, 66, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#ebdcb9';
        titleEl.style.textShadow = '0 0 10px rgba(184, 151, 66, 0.4)';
        portraitEl.style.borderColor = '#b89742';
        portraitEl.style.boxShadow = '0 0 15px rgba(184, 151, 66, 0.3)';
      } else if (title === 'Magnus Carlsen') {
        modalEl.style.background = 'linear-gradient(135deg, #0b132b 0%, #1c2541 60%, #0b0c10 100%)';
        modalEl.style.borderColor = '#00b4d8';
        modalEl.style.boxShadow = '0 0 45px rgba(0, 180, 216, 0.25), 0 20px 60px rgba(0, 0, 0, 0.9)';
        titleEl.style.color = '#edf2f4';
        titleEl.style.textShadow = '0 0 10px rgba(0, 180, 216, 0.4)';
        portraitEl.style.borderColor = '#00b4d8';
        portraitEl.style.boxShadow = '0 0 15px rgba(0, 180, 216, 0.3)';
      }

      // Inject background decor elements if special
      if (['Hồ Chí Minh', 'Adolf Hitler', 'Mao Trạch Đông', 'Sigmund Freud', 'Albert Einstein', 'Lionel Messi', 'Chu Nguyên Chương', 'Joseph Stalin', 'J. Robert Oppenheimer', 'Immanuel Kant', 'Aristotle', 'Napoleon Bonaparte', 'Phan Châu Trinh', 'Lê Thái Tổ', 'Khổng Tử', 'Thích-ca Mâu-ni', 'Isaac Newton', 'Tư Mã Thiên', 'Zarathustra', 'Võ Nguyên Giáp', 'Julius Caesar', 'Thiên hoàng Minh Trị', 'Yuri Gagarin', 'Kawabata Yasunari', 'Milan Kundera', 'Trần Hưng Đạo', 'Galileo Galilei', 'Simone de Beauvoir', 'Michel Foucault', 'Trần Đức Thảo', 'Friedrich Nietzsche', 'Jean-Paul Sartre', 'Magnus Carlsen'].includes(title)) {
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

        if (title === 'Albert Einstein') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Glowing atom and E=mc2 -->
            <g transform="translate(460, 80)">
              <ellipse cx="0" cy="0" rx="35" ry="12" stroke="rgba(189, 147, 249, 0.25)" fill="none" stroke-width="1.2" transform="rotate(30)" />
              <ellipse cx="0" cy="0" rx="35" ry="12" stroke="rgba(0, 229, 255, 0.25)" fill="none" stroke-width="1.2" transform="rotate(-30)" />
              <ellipse cx="0" cy="0" rx="35" ry="12" stroke="rgba(255, 255, 255, 0.2)" fill="none" stroke-width="1.2" transform="rotate(90)" />
              <circle cx="0" cy="0" r="5" fill="#00e5ff" filter="drop-shadow(0 0 4px #00e5ff)" />
              <circle cx="30" cy="-17" r="2.5" fill="#bd93f9" />
              <circle cx="-30" cy="17" r="2" fill="#fff" />
              <text x="0" y="45" font-family="'Courier New', Courier, monospace" font-size="12" font-weight="bold" fill="rgba(0, 229, 255, 0.4)" text-anchor="middle" letter-spacing="1">E=mc²</text>
            </g>
            
            <!-- Background space-time grid curving at the center -->
            <g opacity="0.04" stroke="#bd93f9" stroke-width="0.8" fill="none">
              <path d="M 30,150 Q 290,190 550,150" />
              <path d="M 30,180 Q 290,230 550,180" />
              <path d="M 30,210 Q 290,260 550,210" />
              <path d="M 100,140 Q 150,210 100,260" />
              <path d="M 200,140 Q 250,210 200,260" />
              <path d="M 300,140 Q 270,210 300,260" />
              <path d="M 400,140 Q 370,210 400,260" />
              <path d="M 500,140 Q 450,210 500,260" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Sigmund Freud') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Glowing Psychology Symbol Ψ (Psi) inside a dream circle -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="30" stroke="rgba(213, 0, 249, 0.15)" fill="none" stroke-width="1.5" stroke-dasharray="3,3" />
              <circle cx="0" cy="0" r="38" stroke="rgba(0, 229, 255, 0.08)" fill="none" stroke-width="1" />
              <path d="M -12,-15 L -12,0 C -12,8 12,8 12,0 L 12,-15 M 0,-20 L 0,15 M -6,15 L 6,15" 
                    stroke="rgba(0, 229, 255, 0.5)" 
                    fill="none" 
                    stroke-width="2.5" 
                    stroke-linecap="round" 
                    stroke-linejoin="round"
                    filter="drop-shadow(0 0 6px rgba(0, 229, 255, 0.6))" />
            </g>
            
            <!-- Bottom background: Stylized Iceberg lines (Conscious vs Unconscious) -->
            <g opacity="0.05" stroke="#d500f9" stroke-width="1.2" fill="none">
              <line x1="30" y1="180" x2="550" y2="180" stroke-dasharray="10,5" stroke="#00e5ff" stroke-width="1.5" />
              <path d="M 240,180 L 270,140 L 300,180" />
              <path d="M 230,180 L 200,240 L 320,245 L 310,180" stroke-width="2" />
              <text x="320" y="172" font-family="sans-serif" font-size="8" fill="#00e5ff" letter-spacing="1">CONSCIOUS</text>
              <text x="330" y="200" font-family="sans-serif" font-size="8" fill="#d500f9" letter-spacing="1">UNCONSCIOUS</text>
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Hồ Chí Minh') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Dong Son drum concentric rings -->
            <circle cx="330" cy="120" r="140" stroke="rgba(253,216,53,0.06)" fill="none" stroke-width="1" />
            <circle cx="330" cy="120" r="130" stroke="rgba(253,216,53,0.08)" fill="none" stroke-width="2" stroke-dasharray="4,6" />
            <circle cx="330" cy="120" r="115" stroke="rgba(253,216,53,0.05)" fill="none" stroke-width="3" />
            <circle cx="330" cy="120" r="95" stroke="rgba(253,216,53,0.06)" fill="none" stroke-width="1" />
            
            <!-- Majestic Vietnamese Golden Star -->
            <polygon points="330,40 339,68 368,68 345,85 354,113 330,96 306,113 315,85 292,68 321,68" fill="rgba(253,216,53,0.25)" filter="drop-shadow(0 0 12px rgba(253,216,53,0.4))"/>
            
            <!-- Subtle sun rays radiating from the center -->
            <line x1="330" y1="25" x2="330" y2="0" stroke="rgba(253,216,53,0.12)" stroke-width="2" />
            <line x1="330" y1="215" x2="330" y2="240" stroke="rgba(253,216,53,0.12)" stroke-width="2" />
            <line x1="235" y1="120" x2="210" y2="120" stroke="rgba(253,216,53,0.12)" stroke-width="2" />
            <line x1="425" y1="120" x2="450" y2="120" stroke="rgba(253,216,53,0.12)" stroke-width="2" />
            <line x1="265" y1="55" x2="245" y2="35" stroke="rgba(253,216,53,0.1)" stroke-width="1.5" />
            <line x1="395" y1="185" x2="415" y2="205" stroke="rgba(253,216,53,0.1)" stroke-width="1.5" />
            <line x1="395" y1="55" x2="415" y2="35" stroke="rgba(253,216,53,0.1)" stroke-width="1.5" />
            <line x1="265" y1="185" x2="245" y2="205" stroke="rgba(253,216,53,0.1)" stroke-width="1.5" />
          `;
          decor.appendChild(svg);
        } else if (title === 'Mao Trạch Đông') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- 5 Stars of the Chinese Flag -->
            <g transform="translate(240, 20)">
              <!-- Big Star -->
              <polygon points="40,0 49,28 78,28 55,45 64,73 40,56 16,73 25,45 2,28 31,28" fill="rgba(255,234,0,0.25)" filter="drop-shadow(0 0 10px rgba(255,234,0,0.3))"/>
              
              <!-- 4 Small Stars arranged in an arc facing the big star -->
              <polygon points="100,5 103,14 113,14 105,20 108,29 100,23 92,29 95,20 87,14 97,14" fill="rgba(255,234,0,0.22)" transform="rotate(30 100 15)"/>
              <polygon points="120,25 123,34 133,34 125,40 128,49 120,43 112,49 115,40 107,34 117,34" fill="rgba(255,234,0,0.22)" transform="rotate(45 120 35)"/>
              <polygon points="120,55 123,64 133,64 125,70 128,79 120,73 112,79 115,70 107,64 117,64" fill="rgba(255,234,0,0.22)" transform="rotate(15 120 65)"/>
              <polygon points="100,75 103,84 113,84 105,90 108,99 100,93 92,99 95,90 87,84 97,84" fill="rgba(255,234,0,0.22)" transform="rotate(-15 100 85)"/>
            </g>
            
            <!-- Silhouette of Tiananmen Square / Gate of Heavenly Peace at the bottom -->
            <g transform="translate(0, 180)" fill="rgba(180,0,0,0.15)">
              <rect x="0" y="50" width="400" height="30" />
              <path d="M120,50 L280,50 L270,30 L130,30 Z" fill="rgba(180,0,0,0.18)"/>
              <path d="M140,30 L260,30 L250,15 L150,15 Z" fill="rgba(180,0,0,0.22)"/>
              <!-- Portrait box -->
              <rect x="188" y="35" width="24" height="15" fill="rgba(120,0,0,0.3)"/>
              <!-- Pillars / archways -->
              <rect x="135" y="60" width="15" height="20" fill="rgba(0,0,0,0.15)"/>
              <rect x="165" y="60" width="15" height="20" fill="rgba(0,0,0,0.15)"/>
              <rect x="190" y="55" width="20" height="25" fill="rgba(0,0,0,0.2)"/>
              <rect x="220" y="60" width="15" height="20" fill="rgba(0,0,0,0.15)"/>
              <rect x="250" y="60" width="15" height="20" fill="rgba(0,0,0,0.15)"/>
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Adolf Hitler') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Geometric Iron Cross watermark -->
            <g transform="translate(460, 80) scale(0.95)">
              <path d="M -6,-6 L -20,-25 Q 0,-32 20,-25 L 6,-6 L 25,-20 Q 32,0 25,20 L 6,6 L 20,25 Q 0,32 -20,25 L -6,6 L -25,20 Q -32,0 -25,-20 Z" fill="rgba(255, 255, 255, 0.03)" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1.2"/>
              <circle cx="0" cy="0" r="4" fill="none" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1"/>
            </g>
            <!-- Stark geometrical rays -->
            <line x1="0" y1="0" x2="400" y2="260" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
            <line x1="60" y1="0" x2="400" y2="226" stroke="rgba(255,255,255,0.02)" stroke-width="1"/>
            <line x1="0" y1="50" x2="400" y2="310" stroke="rgba(255,255,255,0.02)" stroke-width="1"/>
            <path d="M280,10 L370,10 L370,100 L280,100 Z" stroke="rgba(255,255,255,0.03)" fill="none" stroke-width="1"/>
            <path d="M300,30 L350,30 L350,80 L300,80 Z" stroke="rgba(255,255,255,0.03)" fill="none" stroke-width="1"/>
            <path d="M315,20 L315,90" stroke="rgba(255,0,0,0.04)" stroke-width="1"/>
            <path d="M280,55 L370,55" stroke="rgba(255,0,0,0.04)" stroke-width="1"/>`;
          decor.appendChild(svg);
        } else if (title === 'Lionel Messi') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Stylized Golden Sun of May & Jersey 10 -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="45" stroke="rgba(255, 215, 0, 0.04)" fill="none" stroke-width="2"/>
              <circle cx="0" cy="0" r="35" stroke="rgba(255, 215, 0, 0.08)" fill="none" stroke-width="1" stroke-dasharray="2,4"/>
              
              <!-- Faint Sun Rays -->
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(22.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(45)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(67.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(90)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(112.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(135)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(157.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(180)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(202.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(225)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(247.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(270)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(292.5)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(315)" />
              <line x1="0" y1="0" x2="0" y2="-40" stroke="rgba(255, 215, 0, 0.12)" stroke-width="1.5" transform="rotate(337.5)" />
              
              <!-- Sun Center -->
              <circle cx="0" cy="0" r="15" fill="rgba(255, 215, 0, 0.15)" />
              <!-- Number 10 at center of the sun -->
              <text x="0" y="5" font-family="'Inter', sans-serif" font-size="14" font-weight="900" fill="rgba(255, 215, 0, 0.6)" text-anchor="middle">10</text>
            </g>
            
            <!-- Bottom: Soccer field outline -->
            <g opacity="0.06" stroke="#ffd700" stroke-width="1.5" fill="none">
              <rect x="30" y="160" width="520" height="90" rx="4" />
              <path d="M 290,160 L 290,250" />
              <circle cx="290" cy="205" r="35" />
              <!-- Penalty Area -->
              <rect x="30" y="185" width="60" height="40" />
              <rect x="490" y="185" width="60" height="40" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Chu Nguyên Chương') {
          decor.style.backgroundImage = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\' fill=\'rgba(255,215,0,0.04)\'%3E%3Ctext x=\'50\' y=\'75\' font-family=\'serif\' font-size=\'64\' font-weight=\'bold\' text-anchor=\'middle\'%3E%E6%98%8E%3C/text%3E%3C/svg%3E")';
          decor.style.backgroundSize = '160px 160px';
          decor.style.backgroundRepeat = 'no-repeat';
          decor.style.backgroundPosition = '95% 95%';
        } else if (title === 'Joseph Stalin') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Hammer & Sickle & Star watermark -->
            <g transform="translate(460, 80) scale(1.1)">
              <!-- Star -->
              <polygon points="0,-28 8,-11 26,-9 13,3 17,21 0,12 -17,21 -13,3 -26,-9 -8,-11" fill="none" stroke="rgba(255, 82, 82, 0.12)" stroke-width="1.2" />
              <!-- Hammer -->
              <path d="M -9,12 L 5,-2 M 3,-5 L 8,0 M 9,-1 L 4,-6 M -9,12 L -12,15" stroke="rgba(255, 82, 82, 0.22)" stroke-width="1.8" fill="none" stroke-linecap="round" />
              <!-- Sickle -->
              <path d="M -12,10 C -18,-2 -6,-16 8,-15 C 16,-14 14,-6 8,0 C 2,6 -4,8 -10,8" stroke="rgba(255, 82, 82, 0.22)" stroke-width="1.8" fill="none" stroke-linecap="round" />
              <path d="M -10,8 L -14,14" stroke="rgba(255, 82, 82, 0.22)" stroke-width="1.8" fill="none" stroke-linecap="round" />
            </g>
            <!-- Bottom: Constructivist gear -->
            <g transform="translate(540, 220)" opacity="0.04" stroke="#ff5252" fill="none" stroke-width="1.5">
              <circle cx="0" cy="0" r="40" />
              <circle cx="0" cy="0" r="28" stroke-dasharray="6,6" />
              <circle cx="0" cy="0" r="15" />
              <path d="M -40, -5 L -45, -5 L -45, 5 L -40, 5 
                       M 40, -5 L 45, -5 L 45, 5 L 40, 5
                       M -5, -40 L -5, -45 L 5, -45 L 5, -40
                       M -5, 40 L -5, 45 L 5, 45 L 5, 40" />
              <g transform="rotate(45)">
                <path d="M -40, -5 L -45, -5 L -45, 5 L -40, 5 
                         M 40, -5 L 45, -5 L 45, 5 L 40, 5
                         M -5, -40 L -5, -45 L 5, -45 L 5, -40
                         M -5, 40 L -5, 45 L 5, 45 L 5, 40" />
              </g>
            </g>`;
          decor.appendChild(svg);
        } else if (title === 'Phan Châu Trinh') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Quill & Scroll watermark -->
            <g transform="translate(460, 80)">
              <path d="M-25,-12 C-10,-18 10,-8 25,-12 L25,18 C10,22 -10,12 -25,18 Z" fill="rgba(0, 191, 165, 0.05)" stroke="rgba(0, 191, 165, 0.2)" stroke-width="1.2" />
              <path d="M-25,-12 C-28,-12 -28,18 -25,18" stroke="rgba(0, 191, 165, 0.3)" stroke-width="2" fill="none" />
              <path d="M5,-20 C2,-5 -12,12 -22,22" stroke="rgba(0, 191, 165, 0.4)" stroke-width="1.5" fill="none" stroke-linecap="round" />
              <path d="M-22,22 L-20,18" stroke="rgba(0, 191, 165, 0.4)" stroke-width="1" />
              <line x1="-15" y1="-5" x2="15" y2="-5" stroke="rgba(0, 191, 165, 0.15)" stroke-width="1" />
              <line x1="-15" y1="2" x2="15" y2="2" stroke="rgba(0, 191, 165, 0.15)" stroke-width="1" />
              <line x1="-15" y1="9" x2="5" y2="9" stroke="rgba(0, 191, 165, 0.15)" stroke-width="1" />
            </g>
            <!-- Bottom: Rays of Enlightenment -->
            <g opacity="0.04" stroke="#00bfa5" fill="none" stroke-width="1">
              <circle cx="290" cy="220" r="10" />
              <circle cx="290" cy="220" r="30" stroke-dasharray="3,3" />
              <line x1="290" y1="180" x2="290" y2="260" />
              <line x1="250" y1="220" x2="330" y2="220" />
            </g>`;
          decor.appendChild(svg);
        } else if (title === 'Lê Thái Tổ') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Returning Sword and wave/turtle watermark -->
            <g transform="translate(460, 80)">
              <path d="M-30,20 Q-15,15 0,20 Q15,25 30,20" stroke="rgba(212, 175, 55, 0.25)" fill="none" stroke-width="1" />
              <path d="M-25,25 Q-10,22 5,25 Q20,28 30,25" stroke="rgba(212, 175, 55, 0.15)" fill="none" stroke-width="0.8" />
              <path d="M-15,15 C-20,10 -15,0 0,0 C15,0 20,10 15,15 Z" fill="rgba(212, 175, 55, 0.05)" />
              <path d="M-2,-25 L2,-25 L3,10 L-3,10 Z" fill="rgba(212, 175, 55, 0.12)" stroke="rgba(212, 175, 55, 0.35)" stroke-width="1" />
              <line x1="0" y1="-25" x2="0" y2="10" stroke="rgba(212, 175, 55, 0.35)" stroke-width="0.5" />
              <path d="M-8,10 L8,10 L6,13 L-6,13 Z" fill="rgba(212, 175, 55, 0.4)" />
              <rect x="-1.5" y="13" width="3" height="8" fill="rgba(212, 175, 55, 0.3)" />
              <circle cx="0" cy="22" r="2.5" fill="rgba(212, 175, 55, 0.4)" />
              <path d="M-4,-28 L4,-28 L6,10 L-6,10 Z" fill="none" stroke="rgba(212, 175, 55, 0.08)" stroke-width="3" />
            </g>`;
          decor.appendChild(svg);
        } else if (title === 'Khổng Tử') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Chinese "Nhân" (仁) Character watermark -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="32" stroke="rgba(181, 138, 62, 0.15)" fill="none" stroke-width="1.2" />
              <circle cx="0" cy="0" r="28" stroke="rgba(181, 138, 62, 0.08)" fill="none" stroke-width="0.8" stroke-dasharray="3,3" />
              <text x="0" y="14" font-family="'Noto Serif TC', 'SimSun', serif, 'Times New Roman'" font-size="38" fill="rgba(181, 138, 62, 0.3)" font-weight="bold" text-anchor="middle">仁</text>
              <path d="M-35,25 Q-25,10 -25,-15 Q-25,-30 -30,-40" stroke="rgba(181, 138, 62, 0.12)" fill="none" stroke-width="1" />
              <path d="M-27,-2 Q-20,-5 -15,-2" stroke="rgba(181, 138, 62, 0.1)" fill="none" stroke-width="0.8" />
              <path d="M-26,-15 Q-15,-20 -8,-15" stroke="rgba(181, 138, 62, 0.1)" fill="none" stroke-width="0.8" />
            </g>`;
          decor.appendChild(svg);
        } else if (title === 'Thích-ca Mâu-ni') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Dharmachakra & Lotus watermark -->
            <g transform="translate(460, 80) scale(1.1)">
              <circle cx="0" cy="-6" r="20" stroke="rgba(255, 179, 0, 0.25)" fill="none" stroke-width="1.5" />
              <circle cx="0" cy="-6" r="4" stroke="rgba(255, 179, 0, 0.25)" fill="none" stroke-width="1" />
              <line x1="0" y1="-26" x2="0" y2="14" stroke="rgba(255, 179, 0, 0.25)" stroke-width="1.2" />
              <line x1="-20" y1="-6" x2="20" y2="-6" stroke="rgba(255, 179, 0, 0.25)" stroke-width="1.2" />
              <line x1="-14" y1="-20" x2="14" y2="8" stroke="rgba(255, 179, 0, 0.2)" stroke-width="1" />
              <line x1="-14" y1="8" x2="14" y2="-20" stroke="rgba(255, 179, 0, 0.2)" stroke-width="1" />
              <path d="M-18,12 C-10,8 10,8 18,12 C10,18 -10,18 -18,12 Z" fill="rgba(255, 179, 0, 0.08)" stroke="rgba(255, 179, 0, 0.25)" stroke-width="1" />
              <path d="M-12,12 C-6,4 6,4 12,12" fill="none" stroke="rgba(255, 179, 0, 0.25)" stroke-width="1" />
              <path d="M-5,12 C-2,2 2,2 5,12" fill="none" stroke="rgba(255, 179, 0, 0.35)" stroke-width="1" />
            </g>
            <!-- Bottom: Halos -->
            <g opacity="0.04" stroke="#ffb300" fill="none">
              <circle cx="290" cy="220" r="15" stroke-width="1"/>
              <circle cx="290" cy="220" r="40" stroke-width="1.2" stroke-dasharray="4,4"/>
              <circle cx="290" cy="220" r="70" stroke-width="1"/>
              <circle cx="290" cy="220" r="110" stroke-width="1.5"/>
            </g>`;
          decor.appendChild(svg);
        } else if (title === 'J. Robert Oppenheimer') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Nuclear Fission / Radioactivity -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="32" stroke="rgba(255, 119, 0, 0.08)" fill="none" stroke-width="1"/>
              <path d="M-6,-2 C-1.5,-4 1.5,-4 6,-2 L14,-16 C6,-21 -6,-21 -14,-16 Z" fill="rgba(255, 119, 0, 0.25)" />
              <path d="M-5,4 C-8,1 -9,-2 -11,-6 L-26,-1 C-22,8 -16,14 -9,19 Z" fill="rgba(255, 119, 0, 0.25)" />
              <path d="M11,-6 C9,-2 8,1 5,4 L13,19 C20,14 26,8 30,-1 Z" fill="rgba(255, 119, 0, 0.25)" />
              <circle cx="0" cy="0" r="6" fill="#ff7700" />
              <path d="M -35,0 L -25,0" stroke="rgba(255, 119, 0, 0.3)" stroke-width="1.5" />
              <path d="M 35,0 L 25,0" stroke="rgba(255, 119, 0, 0.3)" stroke-width="1.5" />
              <path d="M 0,-35 L 0,-25" stroke="rgba(255, 119, 0, 0.3)" stroke-width="1.5" />
              <path d="M 0,35 L 0,25" stroke="rgba(255, 119, 0, 0.3)" stroke-width="1.5" />
            </g>
            <!-- Bottom: Shockwave circles -->
            <g opacity="0.05" stroke="#ff7700" fill="none">
              <circle cx="290" cy="220" r="10" stroke-width="1"/>
              <circle cx="290" cy="220" r="25" stroke-width="1.5" stroke-dasharray="3,3"/>
              <circle cx="290" cy="220" r="45" stroke-width="1"/>
              <circle cx="290" cy="220" r="70" stroke-width="2" stroke-dasharray="8,4"/>
              <circle cx="290" cy="220" r="105" stroke-width="1.5"/>
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Immanuel Kant') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Constellation & moral law -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="35" stroke="rgba(212, 175, 55, 0.12)" fill="none" stroke-width="1.2" />
              <circle cx="0" cy="0" r="28" stroke="rgba(255, 255, 255, 0.05)" fill="none" stroke-width="0.8" stroke-dasharray="4,4" />
              <circle cx="-15" cy="-15" r="1.5" fill="#fff" opacity="0.6" />
              <circle cx="15" cy="-20" r="2" fill="#d4af37" opacity="0.8" />
              <circle cx="20" cy="15" r="1" fill="#fff" opacity="0.5" />
              <circle cx="-25" cy="10" r="1.8" fill="#fff" opacity="0.7" />
              <line x1="-15" y1="-15" x2="15" y2="-20" stroke="rgba(255, 255, 255, 0.1)" stroke-width="0.5" />
              <line x1="15" y1="-20" x2="20" y2="15" stroke="rgba(255, 255, 255, 0.1)" stroke-width="0.5" />
              <line x1="-15" y1="-15" x2="-25" y2="10" stroke="rgba(255, 255, 255, 0.1)" stroke-width="0.5" />
              <polygon points="0,-8 2,-2 8,0 2,2 0,8 -2,2 -8,0 -2,-2" fill="#d4af37" filter="drop-shadow(0 0 5px rgba(212, 175, 55, 0.8))" />
            </g>
            <!-- Bottom: Universal law -->
            <g opacity="0.03" stroke="#fff" stroke-width="0.8" fill="none">
              <line x1="30" y1="210" x2="550" y2="210" />
              <line x1="30" y1="216" x2="550" y2="216" stroke-width="0.5" />
              <text x="290" y="200" font-family="'Times New Roman', Times, serif" font-size="9" fill="#fff" font-style="italic" text-anchor="middle" letter-spacing="1.5">SAPERE AUDE (Dare to know)</text>
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Aristotle') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Greek Lyceum Wreath & Column -->
            <g transform="translate(460, 80)">
              <path d="M-18,12 C-25,0 -20,-15 0,-25 C-12,-12 -12,2 -5,12" stroke="rgba(201, 169, 110, 0.3)" stroke-width="1.5" fill="none" />
              <path d="M18,12 C25,0 20,-15 0,-25 C12,-12 12,2 5,12" stroke="rgba(201, 169, 110, 0.3)" stroke-width="1.5" fill="none" />
              <path d="M-15,-2 C-18,-6 -13,-8 -12,-5 Z" fill="rgba(201, 169, 110, 0.25)" />
              <path d="M-12,-10 C-15,-14 -9,-15 -9,-11 Z" fill="rgba(201, 169, 110, 0.25)" />
              <path d="M-6,-17 C-8,-21 -3,-21 -3,-17 Z" fill="rgba(201, 169, 110, 0.25)" />
              <path d="M15,-2 C18,-6 13,-8 12,-5 Z" fill="rgba(201, 169, 110, 0.25)" />
              <path d="M12,-10 C15,-14 9,-15 9,-11 Z" fill="rgba(201, 169, 110, 0.25)" />
              <path d="M6,-17 C8,-21 3,-21 3,-17 Z" fill="rgba(201, 169, 110, 0.25)" />
              <rect x="-4" y="-12" width="8" height="26" fill="rgba(201, 169, 110, 0.12)" />
              <line x1="-2" y1="-12" x2="-2" y2="14" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.5" />
              <line x1="0" y1="-12" x2="0" y2="14" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.5" />
              <line x1="2" y1="-12" x2="2" y2="14" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.5" />
              <rect x="-7" y="-15" width="14" height="3" fill="rgba(201, 169, 110, 0.3)" />
              <rect x="-6" y="14" width="12" height="3" fill="rgba(201, 169, 110, 0.3)" />
            </g>
            <!-- Bottom: Greek Key -->
            <g opacity="0.05" stroke="#c9a96e" stroke-width="1.5" fill="none">
              <path d="M 30,220 L 50,220 L 50,205 L 65,205 L 65,215 L 58,215 L 58,210 L 62,210
                       M 75,220 L 95,220 L 95,205 L 110,205 L 110,215 L 103,215 L 103,210 L 107,210
                       M 120,220 L 140,220 L 140,205 L 155,205 L 155,215 L 148,215 L 148,210 L 152,210
                       M 165,220 L 185,220 L 185,205 L 200,205 L 200,215 L 193,215 L 193,210 L 197,210
                       M 210,220 L 230,220 L 230,205 L 245,205 L 245,215 L 238,215 L 238,210 L 242,210
                       M 255,220 L 275,220 L 275,205 L 290,205 L 290,215 L 283,215 L 283,210 L 287,210
                       M 300,220 L 320,220 L 320,205 L 335,205 L 335,215 L 328,215 L 328,210 L 332,210
                       M 345,220 L 365,220 L 365,205 L 380,205 L 380,215 L 373,215 L 373,210 L 377,210
                       M 390,220 L 410,220 L 410,205 L 425,205 L 425,215 L 418,215 L 418,210 L 422,210
                       M 435,220 L 455,220 L 455,205 L 470,205 L 470,215 L 463,215 L 463,210 L 467,210
                       M 480,220 L 500,220 L 500,205 L 515,205 L 515,215 L 508,215 L 508,210 L 512,210
                       M 525,220 L 545,220 L 545,205 L 550,205" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Napoleon Bonaparte') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Imperial "N" Monogram with Wreath -->
            <g transform="translate(460, 80)">
              <circle cx="0" cy="0" r="32" stroke="rgba(255, 215, 0, 0.1)" stroke-width="0.8" fill="none"/>
              <path d="M-15,10 C-22,0 -18,-12 0,-20 C-10,-10 -10,0 -4,10" stroke="rgba(255, 215, 0, 0.22)" stroke-width="1.2" fill="none" />
              <path d="M15,10 C22,0 18,-12 0,-20 C10,-10 10,0 4,10" stroke="rgba(255, 215, 0, 0.22)" stroke-width="1.2" fill="none" />
              <text x="0" y="8" font-family="'Times New Roman', Times, serif" font-size="24" font-weight="bold" fill="rgba(255, 215, 0, 0.6)" text-anchor="middle" filter="drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))">N</text>
              <path d="M-8,-14 L-12,-20 L-4,-17 L0,-24 L4,-17 L12,-20 L8,-14 Z" fill="rgba(255, 215, 0, 0.35)" />
            </g>
            <!-- Bottom: Bees pattern -->
            <g opacity="0.04" fill="#ffd700">
              <g transform="translate(100, 210)">
                <ellipse cx="0" cy="0" rx="6" ry="3" />
                <ellipse cx="-4" cy="-5" rx="3" ry="5" transform="rotate(30)" />
                <ellipse cx="4" cy="-5" rx="3" ry="5" transform="rotate(-30)" />
                <line x1="-3" y1="2" x2="-6" y2="4" stroke="#ffd700" stroke-width="0.5" />
                <line x1="3" y1="2" x2="6" y2="4" stroke="#ffd700" stroke-width="0.5" />
              </g>
              <g transform="translate(290, 210)">
                <ellipse cx="0" cy="0" rx="6" ry="3" />
                <ellipse cx="-4" cy="-5" rx="3" ry="5" transform="rotate(30)" />
                <ellipse cx="4" cy="-5" rx="3" ry="5" transform="rotate(-30)" />
              </g>
              <g transform="translate(480, 210)">
                <ellipse cx="0" cy="0" rx="6" ry="3" />
                <ellipse cx="-4" cy="-5" rx="3" ry="5" transform="rotate(30)" />
                <ellipse cx="4" cy="-5" rx="3" ry="5" transform="rotate(-30)" />
              </g>
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Joseph Stalin') {
          decor.style.backgroundImage = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'rgba(211,47,47,0.08)\'%3E%3Cpolygon points=\'12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9\'/%3E%3C/svg%3E")';
          decor.style.backgroundSize = '130px 130px';
          decor.style.backgroundRepeat = 'no-repeat';
          decor.style.backgroundPosition = '95% 95%';
        } else if (title === 'Isaac Newton') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Prism refracting light -->
            <g transform="translate(460, 80) scale(1.1)">
              <polygon points="-15,10 15,10 0,-16" fill="rgba(255, 255, 255, 0.03)" stroke="rgba(255, 255, 255, 0.3)" stroke-width="1.2" />
              <line x1="-35" y1="2" x2="-7" y2="-4" stroke="rgba(255, 255, 255, 0.6)" stroke-width="1.5" />
              <line x1="7" y1="-4" x2="30" y2="-10" stroke="rgba(255, 80, 80, 0.4)" stroke-width="1.5" />
              <line x1="7" y1="-2" x2="32" y2="-5" stroke="rgba(255, 170, 80, 0.4)" stroke-width="1.5" />
              <line x1="7" y1="0" x2="33" y2="0" stroke="rgba(255, 255, 80, 0.4)" stroke-width="1.5" />
              <line x1="7" y1="2" x2="32" y2="5" stroke="rgba(80, 255, 80, 0.4)" stroke-width="1.5" />
              <line x1="7" y1="4" x2="30" y2="10" stroke="rgba(80, 80, 255, 0.4)" stroke-width="1.5" />
              <line x1="7" y1="6" x2="27" y2="14" stroke="rgba(170, 80, 255, 0.4)" stroke-width="1.5" />
            </g>
            <!-- Bottom: Orbit / Gravity lines -->
            <g opacity="0.04" stroke="#66ccff" fill="none">
              <circle cx="290" cy="220" r="20" stroke-width="1" />
              <ellipse cx="290" cy="220" rx="60" ry="30" stroke-width="1" stroke-dasharray="3,3" />
              <ellipse cx="290" cy="220" rx="110" ry="55" stroke-width="1" />
              <circle cx="342" cy="205" r="3" fill="#66ccff" />
              <circle cx="210" cy="180" r="4.5" fill="#66ccff" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Tư Mã Thiên') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Bamboo slips & Calligraphy -->
            <g transform="translate(460, 80) scale(1.1)">
              <rect x="-24" y="-20" width="8" height="40" fill="rgba(201, 169, 110, 0.05)" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.8" />
              <rect x="-14" y="-20" width="8" height="40" fill="rgba(201, 169, 110, 0.05)" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.8" />
              <rect x="-4" y="-20" width="8" height="40" fill="rgba(201, 169, 110, 0.05)" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.8" />
              <rect x="6" y="-20" width="8" height="40" fill="rgba(201, 169, 110, 0.05)" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.8" />
              <rect x="16" y="-20" width="8" height="40" fill="rgba(201, 169, 110, 0.05)" stroke="rgba(201, 169, 110, 0.2)" stroke-width="0.8" />
              <line x1="-26" y1="-10" x2="26" y2="-10" stroke="rgba(201, 169, 110, 0.4)" stroke-width="0.8" />
              <line x1="-26" y1="10" x2="26" y2="10" stroke="rgba(201, 169, 110, 0.4)" stroke-width="0.8" />
              <text x="-10" y="10" font-family="'Noto Serif TC', 'SimSun', serif" font-size="18" fill="rgba(201, 169, 110, 0.4)" font-weight="bold">史</text>
              <text x="10" y="10" font-family="'Noto Serif TC', 'SimSun', serif" font-size="18" fill="rgba(201, 169, 110, 0.4)" font-weight="bold">記</text>
            </g>
            <!-- Bottom: Ancient waves / clouds -->
            <g opacity="0.04" stroke="#c9a96e" fill="none" stroke-width="1.2">
              <path d="M 50,210 Q 70,195 90,210 T 130,210 T 170,210" />
              <path d="M 80,215 Q 100,200 120,215 T 160,215" />
              <path d="M 410,210 Q 430,195 450,210 T 490,210 T 530,210" />
              <path d="M 440,215 Q 460,200 480,215 T 520,215" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Zarathustra') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Faravahar symbol -->
            <g transform="translate(460, 80) scale(1)">
              <circle cx="0" cy="5" r="14" stroke="rgba(212, 163, 115, 0.25)" fill="none" stroke-width="1.5" />
              <circle cx="0" cy="5" r="4" fill="rgba(212, 163, 115, 0.4)" />
              <path d="M-10,5 C-25,0 -40,-8 -45,-18 C-35,-8 -20,2 -10,5 Z" fill="rgba(212, 163, 115, 0.08)" stroke="rgba(212, 163, 115, 0.3)" stroke-width="1" />
              <path d="M-10,5 C-22,5 -34,0 -38,-6 C-30,0 -20,4 -10,5 Z" fill="rgba(212, 163, 115, 0.08)" stroke="rgba(212, 163, 115, 0.3)" stroke-width="0.8" />
              <path d="M10,5 C25,0 40,-8 45,-18 C35,-8 20,2 10,5 Z" fill="rgba(212, 163, 115, 0.08)" stroke="rgba(212, 163, 115, 0.3)" stroke-width="1" />
              <path d="M10,5 C22,5 34,0 38,-6 C30,0 20,4 10,5 Z" fill="rgba(212, 163, 115, 0.08)" stroke="rgba(212, 163, 115, 0.3)" stroke-width="0.8" />
              <path d="M-6,18 C-12,28 -8,38 -2,42" fill="none" stroke="rgba(212, 163, 115, 0.25)" stroke-width="1.2" />
              <path d="M6,18 C12,28 8,38 2,42" fill="none" stroke="rgba(212, 163, 115, 0.25)" stroke-width="1.2" />
            </g>
            <!-- Bottom: Holy Fire -->
            <g opacity="0.04" stroke="#e76f51" stroke-width="1.2" fill="none">
              <path d="M 270,230 C 265,200 280,180 290,170 C 300,180 315,200 310,230 Z" />
              <path d="M 280,230 C 275,210 285,195 290,185 C 295,195 305,210 300,230 Z" />
              <path d="M 260,230 C 250,210 270,190 280,180" />
              <path d="M 320,230 C 330,210 310,190 300,180" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Võ Nguyên Giáp') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Victory Star & Laurel -->
            <g transform="translate(460, 80)">
              <polygon points="0,-25 7,-8 25,-8 11,4 16,22 0,12 -16,22 -11,4 -25,-8 -7,-8" fill="rgba(215, 38, 61, 0.15)" stroke="rgba(215, 38, 61, 0.4)" stroke-width="1.2" filter="drop-shadow(0 0 8px rgba(215, 38, 61, 0.4))" />
              <path d="M -30,0 A 30,30 0 0,1 30,0" fill="none" stroke="rgba(215, 38, 61, 0.1)" stroke-width="1" stroke-dasharray="3,3" />
              <path d="M -36,0 A 36,36 0 0,1 36,0" fill="none" stroke="rgba(215, 38, 61, 0.08)" stroke-width="1" />
            </g>
            <!-- Bottom: Bamboo leaves/stalks -->
            <g opacity="0.04" stroke="#4caf50" stroke-width="1.2" fill="none">
              <path d="M 50,230 C 60,190 80,160 90,130" />
              <path d="M 58,230 C 68,195 85,170 95,145" />
              <path d="M 75,175 Q 85,165 95,170" />
              <path d="M 80,155 Q 92,148 100,155" />
              <path d="M 68,190 Q 75,185 85,190" />
              
              <path d="M 530,230 C 520,190 500,160 490,130" />
              <path d="M 522,230 C 512,195 495,170 485,145" />
              <path d="M 505,175 Q 495,165 485,170" />
              <path d="M 500,155 Q 488,148 480,155" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Julius Caesar') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Laurel Wreath with SPQR -->
            <g transform="translate(460, 80) scale(1.1)">
              <path d="M-18,12 C-25,0 -20,-15 0,-22 C-12,-10 -12,2 -5,12" stroke="rgba(212, 175, 55, 0.3)" stroke-width="1.5" fill="none" />
              <path d="M18,12 C25,0 20,-15 0,-22 C12,-10 12,2 5,12" stroke="rgba(212, 175, 55, 0.3)" stroke-width="1.5" fill="none" />
              <text x="0" y="5" font-family="'Times New Roman', Times, serif" font-size="11" fill="rgba(212, 175, 55, 0.45)" font-weight="bold" text-anchor="middle" letter-spacing="1">SPQR</text>
            </g>
            <!-- Bottom: Roman arches -->
            <g opacity="0.04" stroke="#d4af37" stroke-width="1.2" fill="none">
              <path d="M 40,220 H 540" />
              <path d="M 60,220 V 195 A 15,15 0 0,1 90,195 V 220" />
              <path d="M 100,220 V 195 A 15,15 0 0,1 130,195 V 220" />
              <path d="M 140,220 V 195 A 15,15 0 0,1 170,195 V 220" />
              <path d="M 180,220 V 195 A 15,15 0 0,1 210,195 V 220" />
              <path d="M 220,220 V 195 A 15,15 0 0,1 250,195 V 220" />
              <path d="M 260,220 V 195 A 15,15 0 0,1 290,195 V 220" />
              <path d="M 300,220 V 195 A 15,15 0 0,1 330,195 V 220" />
              <path d="M 340,220 V 195 A 15,15 0 0,1 370,195 V 220" />
              <path d="M 380,220 V 195 A 15,15 0 0,1 410,195 V 220" />
              <path d="M 420,220 V 195 A 15,15 0 0,1 450,195 V 220" />
              <path d="M 460,220 V 195 A 15,15 0 0,1 490,195 V 220" />
              <path d="M 500,220 V 195 A 15,15 0 0,1 530,195 V 220" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Thiên hoàng Minh Trị') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Chrysanthemum Seal -->
            <g transform="translate(460, 80) scale(1.1)">
              <circle cx="0" cy="0" r="8" fill="rgba(255, 215, 0, 0.15)" stroke="rgba(255, 215, 0, 0.4)" stroke-width="1" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(22.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(45)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(67.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(90)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(112.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(135)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(157.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(180)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(202.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(225)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(247.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(270)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(292.5)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(315)" />
              <path d="M0,0 Q-4,-18 0,-24 Q4,-18 0,0" fill="rgba(255, 215, 0, 0.08)" stroke="rgba(255, 215, 0, 0.3)" stroke-width="0.8" transform="rotate(337.5)" />
            </g>
            <!-- Bottom: Seigaiha wave pattern -->
            <g opacity="0.04" stroke="#bc002d" fill="none" stroke-width="1.2">
              <path d="M 30,225 A 20,20 0 0,1 70,225 A 15,15 0 0,1 65,225" />
              <path d="M 60,225 A 20,20 0 0,1 100,225" />
              <path d="M 90,225 A 20,20 0 0,1 130,225" />
              <path d="M 120,225 A 20,20 0 0,1 160,225" />
              <path d="M 150,225 A 20,20 0 0,1 190,225" />
              <path d="M 180,225 A 20,20 0 0,1 220,225" />
              <path d="M 210,225 A 20,20 0 0,1 250,225" />
              <path d="M 240,225 A 20,20 0 0,1 280,225" />
              <path d="M 270,225 A 20,20 0 0,1 310,225" />
              <path d="M 300,225 A 20,20 0 0,1 340,225" />
              <path d="M 330,225 A 20,20 0 0,1 370,225" />
              <path d="M 360,225 A 20,20 0 0,1 400,225" />
              <path d="M 390,225 A 20,20 0 0,1 430,225" />
              <path d="M 420,225 A 20,20 0 0,1 460,225" />
              <path d="M 450,225 A 20,20 0 0,1 490,225" />
              <path d="M 480,225 A 20,20 0 0,1 520,225" />
              <path d="M 510,225 A 20,20 0 0,1 550,225" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Yuri Gagarin') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Vostok 1 & Orbit -->
            <g transform="translate(460, 80) scale(1.1)">
              <path d="M-40,25 C-10,15 20,15 40,25" fill="none" stroke="rgba(41, 121, 255, 0.3)" stroke-width="1.2" />
              <path d="M-30,-20 C0,-35 25,-10 15,15" fill="none" stroke="rgba(255, 23, 68, 0.25)" stroke-width="1" stroke-dasharray="3,3" />
              <circle cx="15" cy="15" r="5" fill="#ff1744" filter="drop-shadow(0 0 4px #ff1744)" />
              <line x1="15" y1="15" x2="23" y2="7" stroke="#ff1744" stroke-width="0.8" />
              <line x1="15" y1="15" x2="25" y2="18" stroke="#ff1744" stroke-width="0.8" />
              <line x1="15" y1="15" x2="10" y2="25" stroke="#ff1744" stroke-width="0.8" />
            </g>
            <!-- Bottom: Rocket launch trajectory -->
            <g opacity="0.04" stroke="#ff1744" fill="none" stroke-width="1.2">
              <path d="M 60,230 Q 200,210 290,140 T 400,60" />
              <polygon points="400,60 395,65 393,62 398,58" fill="#ff1744" />
              <circle cx="120" cy="170" r="1.5" fill="#fff" />
              <circle cx="340" cy="110" r="2" fill="#fff" />
              <circle cx="480" cy="160" r="1" fill="#fff" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Kawabata Yasunari') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Origami Crane -->
            <g transform="translate(460, 80) scale(1)">
              <polygon points="0,-20 8,-5 25,-15 10,0 20,20 0,5 -20,20 -10,0 -25,-15 -8,-5" fill="none" stroke="rgba(255, 255, 255, 0.25)" stroke-width="1.2" />
              <polygon points="0,-20 0,5 10,0" fill="rgba(255, 255, 255, 0.05)" />
              <polygon points="0,-20 0,5 -10,0" fill="rgba(255, 255, 255, 0.03)" />
              <path d="M-22,-15 A 15,15 0 0,1 -8,-25 A 13,13 0 0,0 -22,-15" fill="rgba(255, 255, 255, 0.12)" />
            </g>
            <!-- Bottom: Snow-capped mountains -->
            <g opacity="0.04" stroke="#ffffff" fill="none" stroke-width="1.2">
              <path d="M 30,225 L 100,180 L 160,210 L 220,165 L 300,225" />
              <path d="M 80,193 L 100,180 L 115,190" />
              <path d="M 195,184 L 220,165 L 245,185" />
              <circle cx="90" cy="140" r="1.5" fill="#fff" />
              <circle cx="210" cy="130" r="1" fill="#fff" />
              <circle cx="340" cy="160" r="1.2" fill="#fff" />
              <circle cx="450" cy="120" r="1.5" fill="#fff" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Milan Kundera') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Falling feather -->
            <g transform="translate(460, 80) scale(1)">
              <path d="M -25,20 C -20,10 -10,2 10,-10 C 25,-18 30,-22 30,-22 C 30,-22 25,-12 10,2 C -5,12 -15,18 -25,20" fill="none" stroke="rgba(255, 255, 255, 0.35)" stroke-width="1.2" />
              <path d="M 5,-7 L 12,-15" stroke="rgba(255, 255, 255, 0.25)" stroke-width="0.8" />
              <path d="M -2,-2 L 5,-10" stroke="rgba(255, 255, 255, 0.25)" stroke-width="0.8" />
              <path d="M -9,3 L -2,-5" stroke="rgba(255, 255, 255, 0.25)" stroke-width="0.8" />
              <path d="M -16,8 L -9,0" stroke="rgba(255, 255, 255, 0.25)" stroke-width="0.8" />
              <path d="M -22,14 L -16,6" stroke="rgba(255, 255, 255, 0.25)" stroke-width="0.8" />
            </g>
            <!-- Bottom: Eternal Return (abstract spiral) -->
            <g opacity="0.04" stroke="#ffffff" fill="none" stroke-width="1.2">
              <path d="M 290,160 C 320,160 320,230 290,230 C 260,230 260,160 290,160 Z" stroke-dasharray="3,3" />
              <path d="M 290,150 C 330,150 330,240 290,240 C 250,240 250,150 290,150 Z" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Trần Hưng Đạo') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Shield & Crossed Swords -->
            <g transform="translate(460, 80) scale(1)">
              <circle cx="0" cy="0" r="22" stroke="rgba(212, 175, 55, 0.35)" fill="rgba(212, 175, 55, 0.05)" stroke-width="1.5" />
              <circle cx="0" cy="0" r="14" stroke="rgba(212, 175, 55, 0.25)" fill="none" stroke-width="1" stroke-dasharray="2,2" />
              <polygon points="0,-8 2,-2 8,0 2,2 0,8 -2,2 -8,0 -2,-2" fill="rgba(212, 175, 55, 0.4)" />
              <line x1="-28" y1="-28" x2="28" y2="28" stroke="rgba(212, 175, 55, 0.25)" stroke-width="1.5" />
              <line x1="28" y1="-28" x2="-28" y2="28" stroke="rgba(212, 175, 55, 0.25)" stroke-width="1.5" />
            </g>
            <!-- Bottom: Bach Dang river waves and spikes -->
            <g opacity="0.04" stroke="#990000" fill="none" stroke-width="1.2">
              <path d="M 40,225 C 90,210 140,240 190,225 S 290,210 340,225 S 440,240 490,225 H 540" />
              <path d="M 20,230 C 70,215 120,245 170,230 S 270,215 320,230 S 420,245 470,230" />
              <polygon points="100,230 110,180 120,230" fill="none" stroke="#990000" stroke-width="1.2" />
              <polygon points="250,230 258,170 266,230" fill="none" stroke="#990000" stroke-width="1.2" />
              <polygon points="420,230 428,185 436,230" fill="none" stroke="#990000" stroke-width="1.2" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Galileo Galilei') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Telescope & Constellation -->
            <g transform="translate(460, 80) scale(1)">
              <line x1="20" y1="20" x2="-20" y2="-20" stroke="rgba(102, 204, 255, 0.35)" stroke-width="2.5" stroke-linecap="round" />
              <line x1="22" y1="22" x2="16" y2="28" stroke="rgba(102, 204, 255, 0.35)" stroke-width="1.5" />
              <circle cx="-30" cy="-10" r="1.5" fill="#fff" filter="drop-shadow(0 0 2px #fff)" />
              <circle cx="-22" cy="-5" r="1" fill="#fff" />
              <circle cx="-15" cy="-7" r="1" fill="#fff" />
              <circle cx="-10" cy="-18" r="1.2" fill="#fff" />
              <circle cx="-3" cy="-25" r="1.5" fill="#fff" />
            </g>
            <!-- Bottom: Heliocentric Orbit diagram -->
            <g opacity="0.04" stroke="#66ccff" fill="none" stroke-width="1.2">
              <circle cx="290" cy="220" r="12" stroke-width="1" />
              <line x1="290" y1="202" x2="290" y2="206" />
              <line x1="290" y1="234" x2="290" y2="238" />
              <line x1="272" y1="220" x2="276" y2="220" />
              <line x1="304" y1="220" x2="308" y2="220" />
              <ellipse cx="290" cy="220" rx="45" ry="22" stroke-width="1" />
              <ellipse cx="290" cy="220" rx="90" ry="40" stroke-width="1" stroke-dasharray="3,3" />
              <ellipse cx="290" cy="220" rx="140" ry="60" stroke-width="1" />
              <circle cx="380" cy="220" r="4.5" fill="#66ccff" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Simone de Beauvoir') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Venus symbol & Book -->
            <g transform="translate(460, 80) scale(1.1)">
              <circle cx="0" cy="-8" r="14" stroke="rgba(216, 112, 173, 0.35)" fill="rgba(216, 112, 173, 0.05)" stroke-width="1.5" />
              <line x1="0" y1="6" x2="0" y2="20" stroke="rgba(216, 112, 173, 0.35)" stroke-width="1.5" />
              <line x1="-7" y1="13" x2="7" y2="13" stroke="rgba(216, 112, 173, 0.35)" stroke-width="1.5" />
              <rect x="-12" y="-14" width="24" height="12" fill="none" stroke="rgba(216, 112, 173, 0.2)" stroke-width="1" />
              <line x1="-8" y1="-10" x2="8" y2="-10" stroke="rgba(216, 112, 173, 0.25)" stroke-width="0.8" />
              <line x1="-8" y1="-6" x2="4" y2="-6" stroke="rgba(216, 112, 173, 0.25)" stroke-width="0.8" />
            </g>
            <!-- Bottom: Abstract liberated waves/lines -->
            <g opacity="0.05" stroke="#d870ad" fill="none" stroke-width="1.2">
              <path d="M 40,225 C 120,185 200,245 280,205 S 420,165 500,205 H 540" />
              <path d="M 20,230 C 100,190 180,250 260,210 S 400,170 480,210" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Michel Foucault') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Concentric Panopticon structure -->
            <g transform="translate(460, 80) scale(1.1)" stroke="rgba(155, 93, 229, 0.12)" stroke-width="1.2" fill="none">
              <circle cx="0" cy="0" r="10" />
              <circle cx="0" cy="0" r="22" />
              <circle cx="0" cy="0" r="34" />
              <line x1="-38" y1="0" x2="38" y2="0" />
              <line x1="0" y1="-38" x2="0" y2="38" />
              <line x1="-27" y1="-27" x2="27" y2="27" />
              <line x1="-27" y1="27" x2="27" y2="-27" />
            </g>
            <!-- Bottom: Network pattern representing power grid -->
            <g opacity="0.06" stroke="#9b5de5" fill="none" stroke-width="1">
              <circle cx="100" cy="210" r="4" fill="rgba(155, 93, 229, 0.2)" />
              <circle cx="250" cy="190" r="4" fill="rgba(155, 93, 229, 0.2)" />
              <circle cx="400" cy="225" r="4" fill="rgba(155, 93, 229, 0.2)" />
              <line x1="100" y1="210" x2="250" y2="190" />
              <line x1="250" y1="190" x2="400" y2="225" />
              <line x1="250" y1="190" x2="290" y2="230" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Trần Đức Thảo') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Abstract Dialectical wave -->
            <g transform="translate(460, 80) scale(1.2)" stroke="rgba(46, 196, 182, 0.12)" stroke-width="1.2" fill="none">
              <path d="M-30,0 C-15,-20 15,20 30,0" />
              <path d="M-30,-10 C-15,-30 15,10 30,-10" />
              <path d="M-30,10 C-15,-10 15,30 30,10" />
            </g>
            <!-- Bottom: Interlocking geometric lines (Dialectics) -->
            <g opacity="0.05" stroke="#2ec4b6" fill="none" stroke-width="1.2">
              <line x1="50" y1="230" x2="200" y2="180" />
              <line x1="200" y1="180" x2="350" y2="240" />
              <line x1="350" y1="240" x2="500" y2="190" />
              <line x1="100" y1="190" x2="250" y2="240" />
              <line x1="250" y1="240" x2="400" y2="180" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Friedrich Nietzsche') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Mountain and Sunburst -->
            <g transform="translate(460, 80) scale(1.1)" stroke="rgba(255, 159, 28, 0.15)" stroke-width="1.2" fill="none">
              <circle cx="0" cy="-5" r="15" stroke-dasharray="2,2" />
              <path d="M-30,25 L0,-15 L30,25" />
              <path d="M-15,25 L5,5 L20,25" />
            </g>
            <!-- Bottom: Will to Power rays -->
            <g opacity="0.04" stroke="#ff9f1c" fill="none" stroke-width="1">
              <line x1="270" y1="250" x2="100" y2="170" />
              <line x1="270" y1="250" x2="200" y2="170" />
              <line x1="270" y1="250" x2="300" y2="170" />
              <line x1="270" y1="250" x2="400" y2="170" />
              <line x1="270" y1="250" x2="450" y2="170" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Jean-Paul Sartre') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Stylized Café de Flore coffee cup with steam -->
            <g transform="translate(460, 80) scale(1)">
              <!-- Coffee Cup outline -->
              <path d="M-15,-5 H15 V5 C15,12 8,18 0,18 C-8,18 -15,12 -15,5 Z" fill="none" stroke="rgba(184, 151, 66, 0.35)" stroke-width="1.5" />
              <!-- Handle -->
              <path d="M15,-2 C20,-2 22,2 22,4 C22,6 20,10 15,10" fill="none" stroke="rgba(184, 151, 66, 0.35)" stroke-width="1.5" />
              <!-- Saucer -->
              <path d="M-22,21 H22" stroke="rgba(184, 151, 66, 0.3)" stroke-width="1.5" />
              <!-- Rising Steam waves (Choice/Existential Freedom) -->
              <path d="M-5,-10 C-7,-15 -2,-18 -4,-24 C-6,-30 -1,-33 -3,-38" fill="none" stroke="rgba(184, 151, 66, 0.25)" stroke-width="1" />
              <path d="M2,-10 C0,-16 5,-19 3,-25 C1,-31 6,-34 4,-40" fill="none" stroke="rgba(184, 151, 66, 0.25)" stroke-width="1" />
            </g>
            <!-- Bottom: Abstract swirl of Existential path (freedom/existence) -->
            <g opacity="0.05" stroke="#b89742" fill="none" stroke-width="1.2">
              <path d="M 50,230 C 150,170 200,260 300,200 S 450,170 500,220" />
              <path d="M 70,235 C 170,175 220,265 320,205 S 470,175 520,225" stroke-dasharray="2,2" />
            </g>
          `;
          decor.appendChild(svg);
        } else if (title === 'Magnus Carlsen') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('width','100%'); svg.setAttribute('height','100%');
          svg.style.cssText='position:absolute;top:0;left:0;';
          svg.innerHTML = `
            <!-- Top Right: Modern King Chess Crown -->
            <g transform="translate(460, 80) scale(1)">
              <!-- Crown shape -->
              <path d="M-15,12 L-20,-8 L-8,-1 L0,-12 L8,-1 L20,-8 L15,12 Z" fill="none" stroke="rgba(0, 180, 216, 0.4)" stroke-width="1.5" />
              <!-- Cross on top of the crown -->
              <line x1="0" y1="-12" x2="0" y2="-18" stroke="rgba(0, 180, 216, 0.4)" stroke-width="1.5" />
              <line x1="-3" y1="-15" x2="3" y2="-15" stroke="rgba(0, 180, 216, 0.4)" stroke-width="1.5" />
              <!-- Base band -->
              <rect x="-15" y="12" width="30" height="3" fill="rgba(0, 180, 216, 0.15)" stroke="rgba(0, 180, 216, 0.4)" stroke-width="1" />
            </g>
            <!-- Bottom: Fading perspective chessboard grid -->
            <g opacity="0.05" stroke="#00b4d8" fill="none" stroke-width="1">
              <!-- Perspective lines radiating from a point -->
              <line x1="270" y1="150" x2="40" y2="245" />
              <line x1="270" y1="150" x2="120" y2="245" />
              <line x1="270" y1="150" x2="200" y2="245" />
              <line x1="270" y1="150" x2="270" y2="245" />
              <line x1="270" y1="150" x2="340" y2="245" />
              <line x1="270" y1="150" x2="420" y2="245" />
              <line x1="270" y1="150" x2="500" y2="245" />
              <!-- Horizontal grid lines fading as they go back -->
              <line x1="60" y1="235" x2="480" y2="235" stroke-width="1.2" />
              <line x1="100" y1="215" x2="440" y2="215" stroke-width="1" />
              <line x1="140" y1="195" x2="400" y2="195" stroke-width="0.8" />
              <line x1="180" y1="175" x2="360" y2="175" stroke-width="0.6" />
            </g>
          `;
          decor.appendChild(svg);
        }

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
        person.relations.forEach(relTitle => {
          // Find the object for color/details
          const relPerson = [...vietnamesePeople, ...worldPeople].find(rp => rp.title === relTitle)
            || people.find(rp => rp.title === relTitle);
          if (!relPerson) return;

          const chip = document.createElement('div');
          chip.className = 'relation-chip';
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
      layoutRow.style.cssText = 'display:flex;gap:6px;padding:0 6px 8px;';

      const baseBtnStyle = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:6px;padding:6px 2px;font-size:10px;font-weight:600;font-family:Inter,sans-serif;letter-spacing:0.02em;cursor:pointer;transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1);outline:none;';

      function updateBtnAppearance(btn, isActive, activeRgb) {
        if (isActive) {
          btn.style.background = `linear-gradient(180deg, rgba(${activeRgb}, 0.15) 0%, rgba(${activeRgb}, 0.04) 100%)`;
          btn.style.border = `1px solid rgba(${activeRgb}, 0.45)`;
          btn.style.color = `rgb(${activeRgb})`;
          btn.style.boxShadow = `0 2px 10px rgba(${activeRgb}, 0.12)`;
        } else {
          btn.style.background = 'rgba(255, 255, 255, 0.02)';
          btn.style.border = '1px solid rgba(255, 255, 255, 0.05)';
          btn.style.color = 'rgba(255, 255, 255, 0.3)';
          btn.style.boxShadow = 'none';
        }
      }

      function wireHover(btn, activeRgb, stateGetter) {
        btn.addEventListener('mouseenter', () => {
          if (!stateGetter()) {
            btn.style.background = 'rgba(255, 255, 255, 0.05)';
            btn.style.border = '1px solid rgba(255, 255, 255, 0.15)';
            btn.style.color = 'rgba(255, 255, 255, 0.6)';
          } else {
            btn.style.background = `linear-gradient(180deg, rgba(${activeRgb}, 0.22) 0%, rgba(${activeRgb}, 0.08) 100%)`;
            btn.style.border = `1px solid rgba(${activeRgb}, 0.65)`;
            btn.style.boxShadow = `0 3px 12px rgba(${activeRgb}, 0.22)`;
          }
        });
        btn.addEventListener('mouseleave', () => {
          updateBtnAppearance(btn, stateGetter(), activeRgb);
        });
      }

      const vietBtn = document.createElement('button');
      vietBtn.style.cssText = baseBtnStyle;
      // High quality inline SVG of Vietnam Flag with rounded corners and border shadow
      vietBtn.innerHTML = `<svg id="vn-flag-svg" viewBox="0 0 30 20" width="18" height="12" style="border-radius: 1.5px; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: filter 0.2s ease;">
        <rect width="30" height="20" fill="#da251d"/>
        <polygon points="15,4 16.18,7.62 19.8,7.62 16.88,9.76 18,13.38 15,11.2 12,13.38 13.12,9.76 10.2,7.62 13.82,7.62" fill="#ffff00"/>
      </svg><span>VN</span>`;
      vietBtn.title = 'Toggle Vietnamese section';
      
      // Override updateBtnAppearance slightly for VN flag desaturation
      const originalUpdate = updateBtnAppearance;
      updateBtnAppearance = function(btn, isActive, activeRgb) {
        originalUpdate(btn, isActive, activeRgb);
        const flag = btn.querySelector('#vn-flag-svg');
        if (flag) {
          flag.style.filter = isActive ? 'none' : 'grayscale(0.8) opacity(0.3)';
        }
      };

      updateBtnAppearance(vietBtn, showVietnamese, '201, 169, 110');
      wireHover(vietBtn, '201, 169, 110', () => showVietnamese);

      // Wire mouseenter/mouseleave hover flag brightness
      vietBtn.addEventListener('mouseenter', () => {
        const flag = vietBtn.querySelector('#vn-flag-svg');
        if (flag) {
          if (!showVietnamese) {
            flag.style.filter = 'grayscale(0.3) opacity(0.7)';
          } else {
            flag.style.filter = 'none';
          }
        }
      });
      vietBtn.addEventListener('mouseleave', () => {
        const flag = vietBtn.querySelector('#vn-flag-svg');
        if (flag) {
          flag.style.filter = showVietnamese ? 'none' : 'grayscale(0.8) opacity(0.3)';
        }
      });

      vietBtn.addEventListener('click', () => {
        showVietnamese = !showVietnamese;
        updateBtnAppearance(vietBtn, showVietnamese, '201, 169, 110');
        render();
      });

      const worldBtn = document.createElement('button');
      worldBtn.style.cssText = baseBtnStyle;
      worldBtn.innerHTML = '<span style="font-size:12px;">🌍</span><span>World</span>';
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
      imgBtn.innerHTML = '<span style="font-size:12px;">🖼️</span><span>Img</span>';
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
      featBtn.innerHTML = '<span style="font-size:12px;">⭐</span><span>Feat</span>';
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
      const KNOWN_NATS_FOR_COUNT = new Set([
        'Vietnamese','American','British','French','German','Italian','Spanish','Russian',
        'Chinese','Chinese/Taiwanese','Taiwanese','ASEAN/Taiwanese',
        'North Korean','South Korean','Korean',
        'Iranian','Australian','Greek','Roman','Greek/Roman',
        'Scandinavian','Norwegian','Swedish','Danish','Finnish',
        'Thai','Malaysian','Indonesian','Filipino','Singaporean','Cambodian','Lao','Burmese','Bruneian','ASEAN',
        'Latin American','African','Pakistani'
      ]);
      const natCounts = {};
      [...vietnameseRaw, ...worldRaw].forEach(p => {
        const n = p.nationality || '';
        NATION_DEFS.forEach(nd => {
          let matches = false;
          if (nd.id === 'Korean' && (n === 'North Korean' || n === 'South Korean' || n === 'Korean')) matches = true;
          else if (nd.id === 'Greek/Roman' && (n === 'Greek' || n === 'Roman' || n === 'Greek/Roman')) matches = true;
          else if (nd.id === 'ASEAN' && (n === 'Vietnamese' || n === 'ASEAN' || n === 'Thai' || n === 'Malaysian' || n === 'Indonesian' || n === 'Filipino' || n === 'Singaporean' || n === 'Cambodian' || n === 'Lao' || n === 'Burmese' || n === 'Bruneian' || n === 'ASEAN/Taiwanese')) matches = true;
          else if (nd.id === 'Chinese' && (n === 'Chinese' || n === 'Chinese/Taiwanese')) matches = true;
          else if (nd.id === 'Taiwanese' && (n === 'Taiwanese' || n === 'Chinese/Taiwanese' || n === 'ASEAN/Taiwanese')) matches = true;
          else if (nd.id === 'Scandinavian' && (n === 'Scandinavian' || n === 'Norwegian' || n === 'Swedish' || n === 'Danish' || n === 'Finnish')) matches = true;
          else if (nd.id === 'Others' && !KNOWN_NATS_FOR_COUNT.has(n)) matches = true;
          else if (nd.id === n) matches = true;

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
      'Cinema':     { icon: '🎦', color: '#70e4c4' },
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
      'French New Wave': { icon: '🎞', desc: 'La Nouvelle Vague, 1950s–70s' },
      'Xuan Thu Chien Quoc': { icon: '🏹', desc: '770 TCN – 221 TCN · Bách gia chư tử' },
      'Tam Quoc':        { icon: '🛡️', desc: '184 – 280 · Thời kỳ Tam Quốc' },
      'World War I':     { icon: '⚔️', desc: '1914–1918 · The Great War' },
      'World War II':    { icon: '💣', desc: '1939–1945 · The Second World War' },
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
              // Show banner
              document.getElementById('themes-active-text').textContent = sub.label;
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

      let quizState = { questions: [], current: 0, score: 0, answered: [] };

      function openQuiz() {
        overlay.classList.add('show');
        showStart();
      }
      function closeQuiz() {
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

      // Close on backdrop click
      overlay.addEventListener('click', e => { if (e.target === overlay) closeQuiz(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('show')) closeQuiz(); });
    })();

    // ─── INIT ────────────────────────────────────────────────
    initThemes();
    buildSidebar();
    window.addEventListener('resize', () => { resize(); });
    resize();