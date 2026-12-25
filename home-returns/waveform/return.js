// ===== return screen: waveform =====
// No grid lines (set in arrays/home-returns-array.txt: the Grid column).
// What it does:
//   1. Starts with a short x axis, the same length and height as the one in roots of unity (on
//      computers: level with the "c" in the name). Once the cross dissolve from the screen before
//      is over, it grows out to both sides, to its full length. (When this is the first screen to
//      play, it starts blank and the x axis grows out from the center.)
//   2. When the axis is complete, the wave draws in from the left: one plain sine wave. It
//      starts a little after the axis does, and ends a little before it.
//   3. When the wave reaches 2π, the waveform starts at the left and follows along behind it:
//      an uneven line, like a sound recording. It's all one unbroken line: the sine wave bends
//      into the waveform as it passes, until only the waveform is left. It stays.
//   4. When the waveform is complete, the ripple draws over it from the left: very tight
//      up-and-down strokes (always parallel to the y axis) above and below the waveform,
//      plain white, louder and quieter like music. It stays.
//   5. Then a pulse of light travels along the waveform from the left, painting the ripple a
//      glowing blue as it passes. The white waveform line stays white.
//   6. As soon as that's complete, a second pulse, the same colors but with a shorter tail, travels along from the
//      left and wipes the whole waveform away. Only the x axis is left.
// Parts that are switched on or off in the settings below:
//   SHOW_LABELS -- π, 2π, 3π ... appear as the sine wave crosses the axis.
//   PLAIN_LINE  -- true: the waveform is a thin white line, like the sine wave. false: it's
//      glowing blue, white-hot at its peaks and dips, and gets thicker and blurrier toward
//      the right, as if it's coming closer.
//   SHOW_RIPPLE -- the ripple (step 4).
//   SHOW_PULSE  -- the pulse of light that paints the ripple blue (step 5).
//   SHOW_WIPE   -- the second pulse, which wipes the waveform away (step 6; needs SHOW_PULSE too).
// Listed in arrays/home-returns-array.txt.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html), along with timers that stop when this screen's
// turn is over. index.html runs this block afresh at the start of each turn.
window.homeScreen = function (grid, setTimeout, setInterval, requestAnimationFrame) {

  // ----- settings -----
  const WAVES_ACROSS = 3;         // how many full waves fit along the wave's length
  const WAVE_START_PERCENT = 2;   // the wave starts this far in from the axis's left end, in percent of the axis's length
  const WAVE_END_PERCENT = 2;     // the wave ends this far in from the axis's right end, in percent of the axis's length
  const WAVE_HEIGHT_PERCENT = 60; // top of the wave to the bottom, in percent of the grid's height
  // the x axis's height matches roots of unity's. On computers that's the "c" line. On phones, roots
  // of unity has its own upper area and stage, so these must be the SAME NUMBERS as setUpperArea and
  // setUpperStage in home-returns/roots-of-unity/return.js:
  //   top = pixels, bottom = percent of the screen's height, size = percent of the screen's short side
  const UNITY_ON_PHONES = {
    phoneUpright:  { top: 36, bottom: 65, size: 75 },
    phoneSideways: { top: 36, bottom: 16, size: 75 }
  };
  const START_DELAY_MS = 800;     // only when this is the first screen to play: blank for this long before the x axis starts (1000 = 1 second)
  const X_AXIS_MS = 1000;         // how long the x axis takes to grow out to its full length
  const AXIS_START_PERCENT = 50;  // the x axis's starting length, in percent of its full length -- used only if roots of unity isn't one of the screens playing
  const WAVE_MS = 1500;           // how long the wave takes to draw, left to right, at an even speed
  const SHOW_LABELS = false;      // π, 2π, 3π ... where the wave crosses the axis: true = on, false = off
  const LABEL_GAP_PX = 5;         // space between a crossing and its label, in pixels
  const WAVEFORM_STARTS_AT_PI = 2; // the waveform starts when the sine wave has reached this many π (2 = one full wave)
  const WAVEFORM_MS = 2000;       // how long the waveform takes to draw, left to right, at an even speed
  const WAVEFORM_HEIGHT_PERCENT = 90; // its tallest peak to its deepest dip, in percent of the grid's height
  const JOIN_PERCENT = 10;        // how long the stretch is where the sine wave bends into the waveform, in percent of the wave's length (plain line only)
  const PLAIN_LINE = true;        // the waveform: true = a thin white line, false = the glowing blue brush below
  // the glowing waveform is painted with a round brush that changes from the left end to the right end:
  const TALL_LEFT = 0.5;          // height at the left end (1 = as in WAVEFORM_SHAPE, 0.5 = half as tall)
  const TALL_RIGHT = 1.3;         // height at the right end
  const THICK_LEFT_PX = 2;        // thickness at the left end, in pixels
  const THICK_RIGHT_PERCENT = 1.4; // thickness at the right end, in percent of the waveform's length
  const BLUR_LEFT = 0;            // blur at the left end (0 = sharp, 1 = as soft as it gets)
  const BLUR_RIGHT = 0.33;        // blur at the right end
  const LINE_COLOR = [77, 177, 255];  // the line: light blue (red, green, blue: each 0 to 255)
  const HOT_COLOR = [255, 255, 255];  // the peaks and dips: white
  const GLOW_COLOR = [30, 144, 255];  // the glow around the line: a deeper blue
  const GLOW_STRENGTH = 0.6;      // 0 = no glow, 1 = solid
  const HOT_PERCENT = 0.8;        // how far the white-hot spot reaches either side of each peak and dip, in percent of the waveform's length
  // the pulse of light that travels along the finished waveform, painting the ripple blue:
  const SHOW_PULSE = true;        // true = on, false = off
  const PULSE_WAIT_MS = 0;        // once everything is drawn, wait this long before the first pulse
  const PULSE_MS = 3350;          // how long a pulse takes to travel from end to end
  const PULSE_THICK_PX = 4;       // how thick the pulse is on the plain line, in pixels (on the glowing waveform it follows that line's thickness)
  const PULSE_TAIL_PERCENT = 1.5; // how long its fading tail is, in percent of the waveform's length (measured along the line)
  const PULSE_COLOR = [255, 255, 255];      // the pulse: white
  const PULSE_GLOW_COLOR = [190, 228, 255]; // the glow around it: very pale blue
  // the second pulse, which wipes the waveform away (same thickness as the first):
  const SHOW_WIPE = true;         // true = on, false = off
  const WIPE_WAIT_MS = 0;         // once the first pulse is done, wait this long before the second one starts
  const WIPE_MS = 4150;           // how long it takes to travel from end to end
  const WIPE_SPEED_UP = 1.5;      // 1 = an even speed; bigger = starts slower and speeds up more (the total time stays the same)
  const WIPE_TAIL_PERCENT = 0.4;  // its tail: very short, just enough to suggest movement (measured like PULSE_TAIL_PERCENT)
  const WIPE_COLOR = PULSE_COLOR;           // the same colors as the first pulse (for its own, write them like PULSE_COLOR above)
  const WIPE_GLOW_COLOR = PULSE_GLOW_COLOR;
  // the ripple: the up-and-down strokes over the waveform
  const SHOW_RIPPLE = true;       // true = on, false = off
  const RIPPLE_WAIT_MS = 0;       // once the waveform is complete, wait this long before the ripple starts
  const RIPPLE_MS = 3350;         // how long the ripple takes to draw, left to right, at an even speed
  const RIPPLE_TOTAL_PX = 40;     // the ripple's full height at its loudest, in pixels (40 = 20 above the waveform, 20 below)
  const RIPPLE_TOTAL_PHONE_PX = 20; // the same, on phones held upright (the waveform is much smaller there)
  const RIPPLE_TIGHT_PX = 1;      // how tight it is: the distance from one stroke to the next, in pixels
  const RIPPLE_BEATS = 28;        // how many "beats" along the waveform (each starts loud, then dies away)
  const TITLE_TEXT = '&nbsp;';    // blank (an empty space, so the box below keeps its place)

  // the waveform's shape: every peak and dip, left to right. Each is [across, height]:
  // across: 0 = the left end, 100 = the right end
  // height: 100 = as high as it goes, 0 = on the axis, -100 = as low as it goes
  // A smooth curve joins each one to the next.
  const WAVEFORM_SHAPE = [
    [0, 0], [3, 6], [5, -4], [8, 10], [11, -30], [15, 48], [18.5, -22], [22, 70], [26, -85],
    [29.5, 38], [32, 12], [34.5, 55], [38, -40], [40.5, -18], [43, -62], [47.5, 95], [51, 15],
    [53, 30], [55.5, -12], [58, 10], [61, -100], [65, 64], [68, -28], [70, -10], [72.5, -50],
    [76.5, 82], [80, -5], [82, 14], [85, -70], [89, 45], [92, -20], [94.5, 16], [97, -8], [100, 0]
  ];

  // ===== the drawing: an SVG laid over the whole grid (look set in this folder's return.css) =====
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'waveform-drawing');
  const axis = document.createElementNS(SVG_NS, 'line');
  axis.setAttribute('class', 'waveform-axis');
  const wave = document.createElementNS(SVG_NS, 'polyline');
  wave.setAttribute('class', 'waveform-line');
  const ripple = document.createElementNS(SVG_NS, 'path');
  ripple.setAttribute('class', 'waveform-ripple');
  const blueRipple = document.createElementNS(SVG_NS, 'path'); // the part the pulse has painted
  blueRipple.setAttribute('class', 'waveform-ripple-blue');
  svg.append(axis, ripple, blueRipple, wave); // (the white line sits on top of the ripple)
  grid.box.appendChild(svg);
  // the waveform is painted on two layers above that: its glow, then the line itself.
  // The pulse of light has a third layer, on top
  const [glowLayer, lineLayer, pulseLayer] = [0, 1, 2].map(() => {
    const layer = document.createElement('canvas');
    layer.className = 'waveform-paint';
    grid.box.appendChild(layer);
    return layer;
  });

  // one label for each place the wave crosses the axis (none at its very start or end, 0 and 6π).
  // Each sits just right of its crossing, on whichever side of the axis the wave has left empty:
  // below where the wave is going up (2π, 4π ...), above where it's going down (π, 3π, 5π ...)
  const labels = [];
  for (let k = 1; k < WAVES_ACROSS * 2; k++) {
    const label = document.createElement('span');
    label.className = 'waveform-label' + (k % 2 ? ' above' : '');
    label.textContent = (k === 1 ? '' : k) + 'π';
    grid.box.appendChild(label);
    labels.push(label);
  }

  // how much of each is drawn so far (0 = none, 1 = all of it)
  let axisDrawn = 0;
  let waveDrawn = 0;
  let waveformDrawn = 0;
  let rippleDrawn = 0;
  let bluePainted = 0; // how much of the ripple the first pulse has painted blue
  let wiped = 0;       // how much of the waveform the second pulse has wiped away

  // how high the waveform is at any point along it (0 = left end, 1 = right end):
  // finds the peak or dip on either side, and curves smoothly from one to the other
  function waveformHeight(along) {
    const across = along * 100;
    let n = 1;
    while (n < WAVEFORM_SHAPE.length - 1 && WAVEFORM_SHAPE[n][0] < across) n++;
    const [x1, h1] = WAVEFORM_SHAPE[n - 1];
    const [x2, h2] = WAVEFORM_SHAPE[n];
    const t = (across - x1) / (x2 - x1);
    const height = (h1 + (h2 - h1) * (1 - Math.cos(t * Math.PI)) / 2) / 100;
    return height * (TALL_LEFT + (TALL_RIGHT - TALL_LEFT) * along); // taller toward the right
  }

  // works out every dab of the brush, left to right: where it goes, its size, blur and color
  let dabs = [], dabsPainted = 0, dabsFor = '';
  function workOutDabs(waveLeft, waveWidth, middle, reach) {
    const thickRight = Math.max(THICK_LEFT_PX, waveWidth * THICK_RIGHT_PERCENT / 100);
    const glowSpread = Math.max(4, waveWidth * 0.007); // how far the glow reaches past the line, in pixels
    const list = [];
    let distance = 0, toNext = 0, toNextGlow = 0, x0 = 0, y0 = -reach * waveformHeight(0);
    for (let x = 0; x <= waveWidth; x += 0.1) {
      const along = x / waveWidth;
      const y = -reach * waveformHeight(along);
      const step = Math.hypot(x - x0, y - y0);
      distance += step;
      toNext -= step; // (measured along the line, so steep parts get as many dabs)
      toNextGlow -= step;
      x0 = x; y0 = y;
      if (toNext > 0) continue;
      const radius = (PLAIN_LINE ? PULSE_THICK_PX : THICK_LEFT_PX + (thickRight - THICK_LEFT_PX) * along) / 2;
      const blur = BLUR_LEFT + (BLUR_RIGHT - BLUR_LEFT) * along;
      // how white: 1 right at a peak or dip, 0 once HOT_PERCENT away from it
      const nearest = Math.min(...WAVEFORM_SHAPE.slice(1, -1).map(([across]) => Math.abs(across - along * 100)));
      const hot = Math.max(0, 1 - nearest / HOT_PERCENT);
      const color = LINE_COLOR.map((c, i) => Math.round(c + (HOT_COLOR[i] - c) * hot));
      const gap = Math.max(0.5, radius * 0.15);
      // the glow is much bigger, so it needs fewer dabs (too many faint ones look grainy)
      const glowRadius = radius * 2 + glowSpread, glowGap = glowRadius * 0.2;
      const hasGlow = toNextGlow <= 0;
      if (hasGlow) toNextGlow = glowGap;
      list.push({ along, distance, x: waveLeft + x, y: middle + y, radius, blur, color, gap, hasGlow, glowRadius, glowGap });
      toNext = gap;
    }
    return list;
  }

  // one dab: a round spot, solid out to "solidPart" of its radius, then fading to nothing.
  // Dabs overlap, so each is see-through enough that together they add up to "strength"
  function dab(layer, x, y, radius, solidPart, color, strength, gap) {
    const overlapping = Math.max(1, radius / gap);
    const alpha = 1 - (1 - strength) ** (1 / overlapping);
    const paint = layer.createRadialGradient(x, y, 0, x, y, radius);
    paint.addColorStop(0, `rgba(${color}, ${alpha})`);
    if (solidPart > 0) paint.addColorStop(solidPart, `rgba(${color}, ${alpha})`);
    paint.addColorStop(solidPart + (1 - solidPart) * 0.5, `rgba(${color}, ${alpha * 0.35})`);
    paint.addColorStop(1, `rgba(${color}, 0)`);
    layer.fillStyle = paint;
    layer.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // gets the painting layers ready. If the size of the page changes, it wipes them and starts over
  function prepareLayers(waveLeft, waveWidth, middle, reach) {
    const width = grid.box.offsetWidth, height = grid.box.offsetHeight + 40; // (a little room below)
    const sharpness = window.devicePixelRatio || 1; // screen dots per pixel
    const size = [waveLeft, waveWidth, middle, reach, width, height, sharpness].join();
    if (size !== dabsFor) {
      dabsFor = size;
      dabs = workOutDabs(waveLeft, waveWidth, middle, reach);
      dabsPainted = 0;
      [glowLayer, lineLayer, pulseLayer].forEach(layer => {
        layer.width = width * sharpness; // (setting the size also wipes it)
        layer.height = height * sharpness;
        layer.style.width = width + 'px';
        layer.style.height = height + 'px';
        layer.getContext('2d').scale(sharpness, sharpness);
      });
    }
  }

  // paints the glowing waveform as far as it's drawn so far. Only the new dabs are painted each time
  function paintWaveform() {
    if (waveformDrawn === 0) return;
    const glow = glowLayer.getContext('2d'), line = lineLayer.getContext('2d');
    while (dabsPainted < dabs.length && dabs[dabsPainted].along <= waveformDrawn) {
      const d = dabs[dabsPainted++];
      if (d.along < wiped) continue;
      if (d.hasGlow) dab(glow, d.x, d.y, d.glowRadius, 0, GLOW_COLOR, GLOW_STRENGTH, d.glowGap);
      // (a blurry line spreads out a little wider, and lets a little of the background through)
      dab(line, d.x, d.y, d.radius * (1.2 + 0.6 * d.blur), 0.8 * (1 - d.blur), d.color, 0.995 - 0.05 * d.blur, d.gap);
    }
  }

  // paints the pulse: the first one (which paints the ripple blue), or the second (which wipes).
  // pulseTravelled: 0 = at the left end, 1 = its tail has just left the right end
  let pulseTravelled = 0, wiping = false;
  function paintPulse() {
    const layer = pulseLayer.getContext('2d');
    layer.clearRect(0, 0, pulseLayer.width, pulseLayer.height); // wipe the last one away
    if (!dabs.length) return;
    if (pulseTravelled >= 1) { // the pulse has left the right end: its work is done
      if (wiping) wiped = 1; else bluePainted = 1;
      draw();
      return;
    }
    const length = dabs[dabs.length - 1].distance;
    // (never shorter than 6 pixels, so the pulse still shows on a phone)
    const tail = Math.max(6, length * (wiping ? WIPE_TAIL_PERCENT : PULSE_TAIL_PERCENT) / 100);
    const head = (length + tail) * pulseTravelled; // where the front of the pulse is
    const lit = dabs.filter(d => d.distance <= head && d.distance > head - tail);
    // everything behind the front of the pulse is painted blue, or wiped away
    const front = lit.length ? lit[lit.length - 1].along : 0;
    if (wiping) wiped = Math.max(wiped, front); else bluePainted = Math.max(bluePainted, front);
    draw();
    const color = wiping ? WIPE_COLOR : PULSE_COLOR;
    const glowColor = wiping ? WIPE_GLOW_COLOR : PULSE_GLOW_COLOR;
    // brightest at the front, fading away along the tail
    const brightness = d => (1 - (head - d.distance) / tail) ** 1.5;
    lit.forEach(d => {
      if (d.hasGlow) dab(layer, d.x, d.y, d.glowRadius * 1.3, 0, glowColor, 0.8 * brightness(d), d.glowGap);
    });
    lit.forEach(d => {
      dab(layer, d.x, d.y, d.radius * 1.4, 0.5, color, 0.99 * brightness(d), d.gap);
    });
  }

  // a made-up number from 0 to 1 for each n -- looks random, but is the same every time
  function uneven(n) {
    const v = Math.sin(n * 127.1 + 3.7) * 43758.5453;
    return v - Math.floor(v);
  }

  // how loud the ripple is at any point along the waveform (0 = silent, 1 = loudest):
  // each beat starts loud and dies away, and some beats are louder than others
  function loudness(along) {
    const beat = along * RIPPLE_BEATS;
    const n = Math.floor(beat);
    const beatLoudness = 0.8 + 0.2 * uneven(n);
    const dyingAway = 0.25 + 0.75 * Math.exp(-1.8 * (beat - n));
    const ends = Math.min(1, along / 0.04, (1 - along) / 0.04); // quiet at the very start and end
    return beatLoudness * dyingAway * ends;
  }

  // works out the whole ripple: every RIPPLE_TIGHT_PX across, one straight up-and-down stroke
  // starting on the waveform -- one goes up, the next goes down, and so on. Each stroke is
  // [across, x, y1, y2]; "across" (how far along from the left) decides when it shows as the
  // waveform draws
  function workOutRipple(waveLeft, waveWidth, middle, reach) {
    const max = (screenKind() === 'phoneUpright' ? RIPPLE_TOTAL_PHONE_PX : RIPPLE_TOTAL_PX) / 2; // each side
    const strokes = [];
    const start = Math.round(waveLeft) + 0.5; // (half a pixel keeps the strokes sharp)
    for (let n = 0; start + n * RIPPLE_TIGHT_PX <= waveLeft + waveWidth; n++) {
      const x = start + n * RIPPLE_TIGHT_PX;
      const across = x - waveLeft;
      const y = middle - reach * waveformHeight(across / waveWidth);
      const length = max * loudness(across / waveWidth) * (0.6 + 0.4 * uneven(n + 1000));
      strokes.push([across, x, y, n % 2 ? y + length : y - length]);
    }
    return strokes;
  }
  // draws the ripple's strokes: blue where the pulse has painted, white from there on
  function drawRippleStrokes() {
    const width = rippleWidth;
    // (M = put the pen down here, V = draw straight up or down to there)
    const between = (from, to) => to <= from ? '' : rippleStrokes
      .filter(stroke => stroke[0] > width * from && stroke[0] <= width * to)
      .map(([, x, y1, y2]) => `M${x} ${y1.toFixed(2)}V${y2.toFixed(2)}`).join('');
    ripple.setAttribute('d', between(Math.max(wiped, bluePainted), rippleDrawn));
    blueRipple.setAttribute('d', SHOW_RIPPLE ? between(wiped, bluePainted) : '');
  }
  let rippleWidth = 0, rippleStrokes = [], rippleFor = ''; // worked out once, and again only if the size changes

  // the height of the x axis: the same as in roots of unity (+ 0.5 keeps a 1px line sharp)
  function axisHeight() {
    const phone = UNITY_ON_PHONES[screenKind()];
    if (!phone) return grid.yLines[2] + 0.5; // the "c" line: the 3rd horizontal grid line from the bottom
    // on phones, worked out the way roots of unity does it: a square stage, centered up and down in
    // its upper area; of the lines spaced up from the stage's bottom, the one nearest its middle
    const boxTop = grid.box.getBoundingClientRect().top + window.scrollY;
    const areaTop = Math.round(phone.top - boxTop);
    const areaHeight = Math.round(window.innerHeight - phone.top - phone.bottom / 100 * window.innerHeight);
    const side = Math.round(Math.min(phone.size / 100 * Math.min(window.innerWidth, window.innerHeight), areaHeight));
    const stageTop = Math.round(areaTop + (areaHeight - side) / 2);
    const stageMiddle = stageTop + side / 2;
    let height = stageMiddle, closest = Infinity;
    for (let y = stageTop + side - grid.spacing; y > stageTop; y -= grid.spacing) {
      const distance = Math.abs(y + 0.5 - stageMiddle);
      if (distance <= closest) { closest = distance; height = y + 0.5; }
    }
    return height;
  }

  // where the x axis starts from, its left and right ends: the same as roots of unity's x axis,
  // or a single point in the center when this is the first screen to play
  const isFirst = grid.firstTurn;
  function axisStart(f) {
    const center = f.left + f.width / 2;
    if (isFirst) return [center, center];
    if (grid.unityAxis) return [grid.unityAxis.left, grid.unityAxis.right];
    const half = f.width * AXIS_START_PERCENT / 100 / 2;
    return [center - half, center + half];
  }

  // works out the axis and the wave. The wave is one point for every pixel across, joined up into a line
  function draw() {
    const f = grid.frame; // the visible part of the grid
    if (!f) return;
    const middle = axisHeight();
    // the x axis grows from its starting length (axisDrawn = 0) to the full width (axisDrawn = 1)
    const [startLeft, startRight] = axisStart(f);
    axis.setAttribute('x1', startLeft + (f.left - startLeft) * axisDrawn);
    axis.setAttribute('x2', startRight + (f.left + f.width - startRight) * axisDrawn);
    axis.setAttribute('y1', middle);
    axis.setAttribute('y2', middle);
    const reach = f.height * WAVE_HEIGHT_PERCENT / 100 / 2; // how far it goes above and below the middle
    const waveLeft = f.left + f.width * WAVE_START_PERCENT / 100;
    const waveRight = f.left + f.width - f.width * WAVE_END_PERCENT / 100;
    const waveWidth = waveRight - waveLeft;
    // draws one line, from one point along to another (0 = left end, 1 = right end). heightAt = how high the line is at each point along:
    // 1 = the top of the wave, 0 = on the axis, -1 = the bottom
    function drawLine(el, from, to, reach, heightAt) {
      const points = [];
      function addPoint(x) {
        const y = middle - reach * heightAt(x / waveWidth);
        points.push((waveLeft + x).toFixed(2) + ',' + y.toFixed(2));
      }
      if (to > from) {
        for (let x = waveWidth * from; x < waveWidth * to; x += 0.5) addPoint(x); // a point every half pixel
        addPoint(waveWidth * to); // the leading end of the line
      }
      el.setAttribute('points', points.join(' '));
    }
    const waveformReach = f.height * WAVEFORM_HEIGHT_PERCENT / 100 / 2;
    const sineHeight = along => Math.sin(along * WAVES_ACROSS * 2 * Math.PI);
    prepareLayers(waveLeft, waveWidth, middle, waveformReach);
    if (PLAIN_LINE) {
      // one unbroken line. "front" is where the waveform has got to: ahead of it is the sine wave;
      // over the stretch just behind it (JOIN_PERCENT long), the line bends smoothly from one to
      // the other; behind that it's all waveform. (It runs on past the right end by the length of
      // that stretch, so the end finishes as waveform too.)
      const join = JOIN_PERCENT / 100;
      const front = waveformDrawn * (1 + join);
      drawLine(wave, wiped, waveDrawn, 1, along => {
        const t = Math.max(0, Math.min(1, (front - along) / join));
        const mix = t * t * (3 - 2 * t); // 0 = all sine wave, 1 = all waveform, easing in and out
        return reach * sineHeight(along) * (1 - mix) + waveformReach * waveformHeight(along) * mix;
      });
    } else {
      // the glowing waveform is painted over the axis, and the sine wave stops where it has got to
      drawLine(wave, waveformDrawn, waveDrawn, reach, sineHeight);
      paintWaveform();
      if (wiped > 0) [glowLayer, lineLayer].forEach(layer => { // (rub out the part that's been wiped)
        layer.getContext('2d').clearRect(0, 0, wiped === 1 ? layer.width : waveLeft + waveWidth * wiped, layer.height);
      });
    }

    const size = [waveLeft, waveWidth, middle, waveformReach].join();
    if (size !== rippleFor) {
      rippleStrokes = workOutRipple(waveLeft, waveWidth, middle, waveformReach);
      rippleFor = size;
      rippleWidth = waveWidth;
    }
    drawRippleStrokes();

    labels.forEach((label, i) => {
      const k = i + 1; // 1 = π, 2 = 2π ...
      const along = k / (WAVES_ACROSS * 2); // how far along the wave this crossing is (0 to 1)
      const above = k % 2 === 1;
      label.style.left = (waveLeft + waveWidth * along + LABEL_GAP_PX) + 'px';
      label.style.top = (middle + (above ? -LABEL_GAP_PX : LABEL_GAP_PX)) + 'px';
      label.classList.toggle('shown', SHOW_LABELS && waveDrawn >= along && waveformDrawn < along);
    });
  }

  // ===== start the screen =====
  draw();
  grid.onRedraw(draw); // draw again when the window changes size or the phone is turned
  grid.showTitle(TITLE_TEXT);

  // runs one animation lasting ms: calls onStep over and over with how far along it is
  // (0 = just started, 1 = finished), then calls whenDone. paint = what to draw again each time
  function animate(ms, onStep, whenDone, paint = draw) {
    const startTime = performance.now();
    function step() {
      const t = Math.min(1, (performance.now() - startTime) / ms);
      onStep(t);
      paint();
      if (t < 1) requestAnimationFrame(step);
      else if (whenDone) whenDone();
    }
    step();
  }

  // the axis grows out (fast at first, slowing to a stop), then the wave (at an even speed)
  function drawAxis() { animate(X_AXIS_MS, t => { axisDrawn = 1 - (1 - t) ** 3; }, drawWave); }
  // partway through, once the wave reaches WAVEFORM_STARTS_AT_PI, the waveform sets off after it
  function drawWave() {
    let waveformStarted = false;
    animate(WAVE_MS, t => {
      waveDrawn = t;
      if (!waveformStarted && t * WAVES_ACROSS * 2 >= WAVEFORM_STARTS_AT_PI) {
        waveformStarted = true;
        drawWaveform();
      }
    });
  }
  function drawWaveform() {
    animate(WAVEFORM_MS, t => { waveformDrawn = t; }, () => {
      if (SHOW_RIPPLE) setTimeout(drawRipple, RIPPLE_WAIT_MS);
      else allDrawn();
    });
  }
  function drawRipple() { animate(RIPPLE_MS, t => { rippleDrawn = t; }, allDrawn); }
  function allDrawn() {
    if (SHOW_PULSE) setTimeout(sendPulse, PULSE_WAIT_MS);
    else finished();
  }
  function sendPulse() {
    animate(PULSE_MS, t => { pulseTravelled = t; }, () => {
      if (SHOW_WIPE) setTimeout(sendWipe, WIPE_WAIT_MS);
      else finished();
    }, paintPulse);
  }
  function sendWipe() {
    wiping = true;
    animate(WIPE_MS, t => { pulseTravelled = t ** WIPE_SPEED_UP; }, finished, paintPulse);
  }
  // the whole thing has played once. grid.cycleDone() says whether this screen's turn is over
  // (the Cycles column in arrays/home-returns-array.txt); if not, go again from the bare x axis
  function finished() {
    if (grid.cycleDone()) return;
    waveDrawn = waveformDrawn = rippleDrawn = bluePainted = wiped = pulseTravelled = 0;
    wiping = false;
    dabsFor = ''; // (starts the painting layers afresh)
    drawWave();
  }
  setTimeout(drawAxis, isFirst ? START_DELAY_MS : grid.dissolveMs);

};
