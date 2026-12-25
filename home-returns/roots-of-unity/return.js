// ===== return screen: roots of unity =====
// No grid lines, and a grid space 2 grid squares taller than usual (both set in
// arrays/home-returns-array.txt: the Grid and Extra Height columns).
//
// What it does:
//   1. The opening: the x axis draws in (only when this is the first screen to play; otherwise
//      it's there from the start, for the cross dissolve), then the y axis, then the unit circle,
//      with 1, i, -1, -i appearing at the ends of the axes as the circle reaches each one.
//   2. The cube, over and over (a new color each time round):
//      - the three third-roots radii draw out (to 0, 120 and 240 degrees), then a short beat
//      - the sixth-roots radius draws out to k = 1 (60 degrees); then that line turns round,
//        pivoting on each root in turn, leaving the six sides of the hexagon behind
//        (hexagon + three radii = a cube). Meanwhile the axes inside the circle fade away.
//      - a pause, then the cube comes apart: the hexagon's sides pull back into the ends of
//        the three radii, then the radii pull back into the center. Meanwhile the axes
//        inside the circle fade back in and the white dots fade out. The labels dissolve
//        while the hexagon's sides pull back. As the radii pull in, the circle shrinks to
//        nothing a beat behind them, taking the y axis along. Only the x axis is left.
//      - a pause, then round again, starting with the y axis (the x axis stays).
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html), along with timers that stop when this screen's
// turn is over. index.html runs this block afresh at the start of each turn.
window.homeScreen = function (grid, setTimeout, setInterval, requestAnimationFrame) {

  // *** REMINDER: MOVING THIS SCREEN UP OR DOWN ALSO AFFECTS WAVEFORM ***
  // The waveform's x axis is set to the same height as the x axis here, but it does NOT follow
  // by itself. If you change the position here, change home-returns/waveform/return.js to match:
  //   - phones: the numbers in setUpperArea and setUpperStage just below
  //       -> put the same numbers in UNITY_ON_PHONES in waveform's return.js
  //   - computers and iPads: the x axis here is on the "c" line (its place depends on this
  //     screen's Extra Height in arrays/home-returns-array.txt)
  //       -> change the line number in axisHeight() in waveform's return.js

  // ----- this screen's own upper area, on phones -----
  // padding from the screen's edges, in percent of the screen (see setUpperArea in index.html).
  // Computers and iPads keep the usual (plus the Extra Height in the array).
  grid.setUpperArea({
    // top: '36px' = just below the menu bar (36px tall, style.css)
    phoneUpright:  { top: '36px', bottom: 65, left: 0, right: 0 },  // full width, down to 35% of the screen
    phoneSideways: { top: '36px', bottom: 16, left: 0, right: 0 }   // full width, down to 84% of the screen
  });
  // the upper stage on phones: a square, 75% of the screen's short side (the same size
  // upright and sideways), placed right of center (x: 65) to clear the name, centered
  // up and down (y: 50) -- see setUpperStage in index.html
  grid.setUpperStage({
    phoneUpright:  { size: 75, x: 75, y: 50 },
    phoneSideways: { size: 75, x: 75, y: 50 }
  });

  // ----- size and place -----
  // where the vertical axis (x = 0) goes:
  //   'center'       -- the exact middle of the grid space (may fall between two lines)
  //   'nearest line' -- the vertical line closest to the middle (if two are equally
  //                     close, the left one)
  //   a number       -- that many grid squares right of the middle (negative = left),
  //                     e.g. 1, -2, 0.5
  const VERTICAL_AXIS = 'center';
  // the unit circle's size: its diameter is the height of the grid space, minus this
  // many grid squares (1 = one grid square smaller than the grid space is tall).
  // That's the largest it gets: if the axes and their labels wouldn't fit inside the
  // grid space, the circle shrinks just enough to make room for them.
  const CIRCLE_SMALLER_BY_SQUARES = 1;
  // how far each axis reaches past the circle, in grid squares (0.5 = half a square)
  const AXIS_PAST_CIRCLE_SQUARES = 0.5;
  // labels 1, i, -1, -i: each sits just past the end of its axis, this many pixels away
  const LABEL_GAP_PX = 4;
  const DOT_SIZE_PX = 3;    // the white dot at each root (3 = 6px across)

  // ----- overall speed -----
  // how long one whole turn takes, in seconds: the opening plus one cube. Every timing below
  // is sped up or slowed down by the same proportion (PACE) to fit.
  // At their original speed (the numbers below, as written) it all adds up to 17.55 seconds.
  const TURN_SECONDS = 10;
  const PACE = TURN_SECONDS / 17.55;

  // ----- the opening (1000 = 1 second) -----
  const START_DELAY_MS = 300 * PACE; // wait after the page appears before the x axis starts
  const X_AXIS_MS = 1000 * PACE;     // x axis draws left to right
  const Y_AXIS_MS = 1000 * PACE;     // y axis draws top to bottom
  const CIRCLE_MS = 4000 * PACE;     // circle draws counterclockwise, starting at (1, 0)
  // the circle's speed pattern: 'linear' = the same speed all the way round;
  // 'ease-out' = fast at first, slowing to a stop (the axes and radii always use ease-out)
  const CIRCLE_SPEED = 'linear';
  // the title line under the grid: fades up as soon as the x axis (the first thing
  // drawn) has finished drawing, over TITLE_FADE_MS
  const TITLE_TEXT = '&nbsp;'; // blank (an empty space, so the box below keeps its place)
  const TITLE_FADE_MS = 1000; // how long the fade up takes (1000 = 1 second)
  const LABEL_FADE_MS = 0;    // each label: 0 = appears all at once; e.g. 300 = fades up over 0.3 second

  // ----- the cube being built -----
  const THIRD_RADIUS_MS = 1000 * PACE; // the three third-roots radii draw out, all at once
  const THIRD_REST_MS = 250 * PACE;    // the beat after them, before the sixth-roots radius starts
  const RADIUS_MS = 1000 * PACE;       // the sixth-roots radius draws out to k = 1
  const TURN_MS_PER_60 = 500 * PACE;   // turning speed: time for each 60 degrees (a 120 degree turn takes twice this)
  // the parts of the axes inside the circle fade down to this opacity, at an even speed,
  // from when the three radii start to draw until the hexagon is complete.
  // 1 = no fade, 0 = gone inside the circle. The parts outside the circle stay at full strength.
  const AXIS_INSIDE_OPACITY = 0;

  // ----- the cube coming apart -----
  const CUBE_PAUSE_MS = 500 * PACE;    // once the cube is complete, wait this long...
  // ...then all six sides of the hexagon pull back, at the same time, into the ends of
  // the three radii, over this long; then the three radii pull back into the center,
  // over the same time. (While this happens, the axes inside the circle fade back in to
  // full strength and the white dots fade out, at an even speed, finishing as the radii are gone.)
  const CUBE_SIDES_IN_MS = 1000 * PACE;
  // the speed pattern: 'ease-in' = the sides start slowly and speed up, then the radii carry
  // on at that same speed and slow down into the center (one continuous motion);
  // 'linear' = an even speed for both
  const CUBE_SIDES_IN_SPEED = 'ease-in';
  // the circle (with the y axis) starts to shrink this long after the radii start to pull in,
  // and finishes this much after them (0 = together)
  const CIRCLE_BEHIND_MS = 500 * PACE;

  // ----- looping -----
  // true = once the cube has come apart, wait LOOP_PAUSE_MS, then build it again, over and
  // over (from the y axis on: the x axis is drawn only once, at the start). false = once and stop.
  const LOOP = true;
  const LOOP_PAUSE_MS = 500 * PACE;
  // (how many cubes in a turn: the Cycles column in arrays/home-returns-array.txt)
  // the cube's line color, a new one each time round, in this order, then back to the first:
  // green, plum (the name), blue. The green and blue are the site's ($ price button green,
  // rgb(49.5% 62.8% 52.7%); i info button blue, #5ca2e1) made darker, to the same darkness as the plum.
  // (green changed 2026-12-10 to #577767, the same green as the entangled dots -- halfway between #3a4f3f and #749e8e)
  // (2026-12-15: blue only. All three colors were ['#577767', '#6e394d', '#174b7b'])
  const LOOP_COLORS = ['#174b7b'];

  // ===== the drawing: an SVG laid over the whole grid (look set in this folder's return.css) =====
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'roots-drawing');
  function line(className) {
    const el = document.createElementNS(SVG_NS, 'line');
    el.setAttribute('class', className);
    return el;
  }
  const xAxis = line('axis');
  const yAxis = line('axis');
  const unitCircle = document.createElementNS(SVG_NS, 'circle');
  unitCircle.setAttribute('class', 'unit-circle');

  // a mask over the axes: white = show, black = hide. A white rectangle covers everything;
  // a black circle on it, the size of the unit circle, hides the axes inside the circle by
  // its own opacity (0 = hides nothing, 1 = hides all) -- see AXIS_INSIDE_OPACITY
  const axisMask = document.createElementNS(SVG_NS, 'mask');
  axisMask.setAttribute('id', 'roots-axis-mask');
  axisMask.setAttribute('maskUnits', 'userSpaceOnUse');
  const axisMaskAll = document.createElementNS(SVG_NS, 'rect');
  axisMaskAll.setAttribute('fill', '#fff');
  [axisMask, axisMaskAll].forEach(el => {
    el.setAttribute('x', '-10000');
    el.setAttribute('y', '-10000');
    el.setAttribute('width', '20000');
    el.setAttribute('height', '20000');
  });
  const axisMaskInside = document.createElementNS(SVG_NS, 'circle');
  axisMaskInside.setAttribute('fill', '#000');
  axisMaskInside.setAttribute('fill-opacity', '0');
  axisMask.append(axisMaskAll, axisMaskInside);
  xAxis.setAttribute('mask', 'url(#roots-axis-mask)');
  yAxis.setAttribute('mask', 'url(#roots-axis-mask)');

  // the roots: k = 0 to 5, at k * 60 degrees counterclockwise from (1, 0).
  // The third roots are k = 0, 2, 4 (0, 120, 240 degrees).
  let center = null; // origin and unit, saved by place()
  function rootPoint(k) {
    const a = k * 60 * Math.PI / 180;
    return { x: center.x + Math.cos(a) * center.unit, y: center.y - Math.sin(a) * center.unit };
  }

  // the three third-roots radii, from the center out to k = 0, 2, 4
  const thirdRadii = [0, 2, 4].map(k => ({ k: k, el: line('radius') }));
  // the sixth-roots radius, from the center out to k = 1 (drawn in once each round)
  const radius = line('radius');
  // the turning line: takes the radius's place once the radius is drawn, then turns
  const mover = line('radius turning');
  // the turns, pivoting on k = 1, 2, 3, 4, 5, 0 in that order. Each leaves a side of the
  // hexagon behind, from its pivot to the root it lands on.
  // Angles: the first turn starts pointing from k = 1 back to the center and turns 60 degrees;
  // each later one starts pointing back at the previous root and turns 120 degrees.
  const turns = [1, 2, 3, 4, 5, 0].map((k, n) => {
    const degrees = n === 0 ? 60 : 120;
    const startAngle = k * 60 + 120 + degrees; // ends at k * 60 + 120: pointing at the next root
    return { k: k, side: line('radius turning'), degrees: degrees, startAngle: startAngle };
  });
  let current = { pivot: 1, angle: turns[0].startAngle }; // where the turning line is right now
  // a white dot at each root (hidden until its turn)
  const dots = [0, 1, 2, 3, 4, 5].map(() => {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('class', 'root-dot');
    dot.setAttribute('r', DOT_SIZE_PX);
    return dot;
  });

  // layers, bottom to top: axes, circle, the three radii, the sixth-roots lines, dots
  svg.append(axisMask, xAxis, yAxis, unitCircle);
  thirdRadii.forEach(r => svg.append(r.el));
  svg.append(radius);
  turns.forEach(t => svg.append(t.side));
  svg.append(mover);
  dots.forEach(dot => svg.append(dot));
  grid.box.appendChild(svg);

  // the labels. The i is a plain italic letter (look set by .i-letter in return.css).
  // angle = where on the circle it goes (0 = the right-hand crossing, then counterclockwise)
  const I_LETTER = '<span class="i-letter">i</span>';
  const labels = [
    { html: '1',                 angle: 0 },
    { html: I_LETTER,            angle: 90 },
    { html: '−1',           angle: 180 },  // − is a true minus sign, a bit longer than a hyphen
    { html: '−' + I_LETTER, angle: 270 }
  ];
  labels.forEach(label => {
    label.el = document.createElement('div');
    label.el.className = 'root-label';
    label.el.innerHTML = label.html;
    label.el.style.transition = `opacity ${LABEL_FADE_MS}ms ease`;
    grid.box.appendChild(label.el);
  });

  // the lines that draw in (see drawPiece); each starts undrawn
  function piece(el, ms, speed) { return { el: el, ms: ms, speed: speed, length: 0, drawn: false }; }
  const xAxisPiece = piece(xAxis, X_AXIS_MS, 'ease-out');
  const yAxisPiece = piece(yAxis, Y_AXIS_MS, 'ease-out');
  const circlePiece = piece(unitCircle, CIRCLE_MS, CIRCLE_SPEED);
  const radiusPiece = piece(radius, RADIUS_MS, 'ease-out');
  thirdRadii.forEach(r => r.piece = piece(r.el, THIRD_RADIUS_MS, 'ease-out'));
  const pieces = [xAxisPiece, yAxisPiece, circlePiece, radiusPiece, ...thirdRadii.map(r => r.piece)];

  // ===== placing everything =====
  // works out the origin, the unit and the grid space from the grid as it is right now,
  // and places everything -- runs again whenever the grid is rebuilt (resize, turning the phone)
  function place() {
    const x = grid.xLines; // vertical lines, left to right (worked out, just not shown)
    const y = grid.yLines; // horizontal lines, bottom to top
    const space = grid.frame; // the grid space
    if (!x.length || !y.length || !space) return;

    // origin (0, 0). (+ 0.5 because lines are 1px wide, so a line's center is its position + 0.5)
    // horizontal axis (y = 0): the horizontal line nearest the middle of the grid space.
    // If no line is within half a square of the middle, the exact middle.
    const middleY = space.top + space.height / 2;
    let originY = middleY;
    let closest = grid.spacing / 2; // only lines within half a square of the middle count
    y.forEach(lineY => {
      const distance = Math.abs(lineY + 0.5 - middleY);
      if (distance <= closest) { closest = distance; originY = lineY + 0.5; }
    });
    // vertical axis (x = 0): set by VERTICAL_AXIS above
    const middleX = (x[0] + x[x.length - 1]) / 2 + 0.5; // halfway between the first and last vertical lines
    let originX = middleX;
    if (VERTICAL_AXIS === 'nearest line') {
      let nearest = x[0];
      x.forEach(lineX => { if (Math.abs(lineX + 0.5 - middleX) < Math.abs(nearest + 0.5 - middleX)) nearest = lineX; });
      originX = nearest + 0.5;
    } else if (typeof VERTICAL_AXIS === 'number') {
      originX = middleX + VERTICAL_AXIS * grid.spacing;
    }

    // 1 unit, in pixels = the unit circle's radius: the size set by CIRCLE_SMALLER_BY_SQUARES,
    // or smaller if that's what it takes for each axis end and its label to fit inside
    // the grid space (offsetWidth/offsetHeight = a label's size)
    const g = LABEL_GAP_PX;
    const past = AXIS_PAST_CIRCLE_SQUARES * grid.spacing; // how far the axes reach past the circle
    const label = angle => labels.find(l => l.angle === angle).el;
    const edge = 1; // keep labels at least 1px inside the grid space, so none gets trimmed
    const unit = Math.min(
      (space.height - CIRCLE_SMALLER_BY_SQUARES * grid.spacing) / 2,
      (originY - space.top) - past - g - label(90).offsetHeight - edge,                  // room above, for i
      (space.top + space.height - originY) - past - g - label(270).offsetHeight - edge,  // room below, for -i
      (space.left + space.width - originX) - past - g - label(0).offsetWidth - edge,     // room to the right, for 1
      (originX - space.left) - past - g - label(180).offsetWidth - edge                  // room to the left, for -1
    );
    const axisEnd = unit + past; // how far each axis reaches from the origin
    center = { x: originX, y: originY, unit: unit, axisEnd: axisEnd };
    // (math's y goes UP, the screen's goes DOWN, so a point (a, b) sits at
    //  originX + a * unit,  originY - b * unit -- see rootPoint)

    // x axis: left to right
    setLine(xAxis, { x: originX - axisEnd, y: originY }, { x: originX + axisEnd, y: originY });
    xAxisPiece.length = yAxisPiece.length = 2 * axisEnd;
    grid.unityAxis = { left: originX - axisEnd, right: originX + axisEnd }; // (waveform's x axis starts at this length)
    placeCircleAndYAxis();
    circlePiece.length = 2 * Math.PI * unit;
    // the radii, the turning line, the sides and the dots
    thirdRadii.forEach(r => { setLine(r.el, center, rootPoint(r.k)); r.piece.length = unit; });
    setLine(radius, center, rootPoint(1));
    radiusPiece.length = unit;
    placeMover();
    placeSides();
    dots.forEach((dot, k) => {
      const root = rootPoint(k);
      dot.setAttribute('cx', root.x);
      dot.setAttribute('cy', root.y);
    });

    // labels: just past the end of each axis, lined up with it
    // (left/top is the point just past the end; "shift" slides the label outward from
    // that point, centered on the axis)
    const spots = {
      0:   { left: originX + axisEnd + g, top: originY,               shift: 'translate(0, -50%)' },     // 1: right end
      90:  { left: originX,               top: originY - axisEnd - g, shift: 'translate(-50%, -100%)' }, // i: top end
      180: { left: originX - axisEnd - g, top: originY,               shift: 'translate(-100%, -50%)' }, // -1: left end
      270: { left: originX,               top: originY + axisEnd + g, shift: 'translate(-50%, 0)' }      // -i: bottom end
    };
    // -i: center the i itself on the axis, with the minus sign to its left
    // (rather than centering the whole "-i")
    const minusI = label(270), iLetter = minusI.querySelector('.i-letter');
    spots[270].left = originX - (iLetter.offsetLeft + iLetter.offsetWidth / 2);
    spots[270].shift = 'translate(0, 0)';
    labels.forEach(label => {
      const spot = spots[label.angle];
      label.el.style.left = spot.left + 'px';
      label.el.style.top = spot.top + 'px';
      label.el.style.transform = spot.shift;
    });

    // the drawing trick: each piece is drawn as one long dash with a gap just as long;
    // sliding the dash into place makes the line look like it's being drawn
    pieces.forEach(piece => {
      piece.el.style.strokeDasharray = piece.length + ' ' + piece.length;
      if (!piece.drawn) piece.el.style.strokeDashoffset = piece.length; // still hidden
    });
  }

  function setLine(el, from, to) {
    el.setAttribute('x1', from.x);
    el.setAttribute('y1', from.y);
    el.setAttribute('x2', to.x);
    el.setAttribute('y2', to.y);
  }

  // places the unit circle, the mask circle that fades the axes inside it, and the y axis
  // (top to bottom). At the end the circle shrinks into the center and the y axis goes with
  // it, in proportion (circleIn: 0 = full size, 1 = gone).
  let circleIn = 0;
  function placeCircleAndYAxis() {
    if (!center) return;
    const size = 1 - circleIn;
    [unitCircle, axisMaskInside].forEach(c => {
      c.setAttribute('cx', center.x);
      c.setAttribute('cy', center.y);
      c.setAttribute('r', center.unit * size);
    });
    setLine(yAxis, { x: center.x, y: center.y - center.axisEnd * size }, { x: center.x, y: center.y + center.axisEnd * size });
  }

  // places the turning line: from its pivot root, pointing at its current angle
  function placeMover() {
    if (!center) return;
    const pivot = rootPoint(current.pivot);
    const a = current.angle * Math.PI / 180;
    setLine(mover, pivot, { x: pivot.x + Math.cos(a) * center.unit, y: pivot.y - Math.sin(a) * center.unit });
  }

  // places the hexagon's sides, each from root k to root k + 1. While the cube comes apart
  // (sidesIn: 0 = full length, 1 = gone), each shrinks toward its end at a third root
  // (k = 0, 2, 4), away from its end at k = 1, 3 or 5.
  let sidesIn = 0;
  function placeSides() {
    if (!center) return;
    turns.forEach(t => {
      const from = rootPoint(t.k), to = rootPoint((t.k + 1) % 6);
      const keep = t.k % 2 === 0 ? from : to;   // the end at a third root
      const away = t.k % 2 === 0 ? to : from;   // the end that pulls in toward it
      setLine(t.side, keep, { x: away.x + (keep.x - away.x) * sidesIn, y: away.y + (keep.y - away.y) * sidesIn });
    });
  }

  // ===== the opening =====

  // the y axis, then the circle with its labels, then the cube
  function playFromYAxis() {
    drawPiece(yAxisPiece, () => {
      drawPiece(circlePiece, playRound); // circle drawn: on to the cube
      showLabelsAsCircleDraws();
    });
  }

  // draws one piece, then calls next() when it's done
  function drawPiece(piece, next) {
    piece.el.style.transition = 'none';
    piece.el.style.strokeDashoffset = piece.length;
    piece.el.getBoundingClientRect(); // makes the browser take the starting point before the change below
    piece.el.style.transition = `stroke-dashoffset ${piece.ms}ms ${piece.speed}`;
    piece.el.style.strokeDashoffset = 0;
    piece.drawn = true;
    setTimeout(next, piece.ms);
  }

  // the circle may draw with "ease-out" (quick at first, slowing at the end), in which case
  // it doesn't reach the four crossings at evenly spaced times. This works out when it does
  // reach a given share of the way round (0.25 = a quarter), as a share of CIRCLE_MS.
  // ease-out is the curve cubic-bezier(0, 0, 0.58, 1); found by narrowing in on the answer.
  function circleTimeFor(share) {
    if (CIRCLE_SPEED === 'linear') return share; // same speed all the way: a quarter of the way = a quarter of the time
    const curve = (a, b, s) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
    let low = 0, high = 1;
    for (let step = 0; step < 40; step++) {
      const mid = (low + high) / 2;
      if (curve(0, 1, mid) < share) low = mid; else high = mid;
    }
    return curve(0, 0.58, (low + high) / 2);
  }

  // shows each label as the circle reaches it
  function showLabelsAsCircleDraws() {
    labels.forEach(label => {
      setTimeout(() => label.el.classList.add('shown'), circleTimeFor(label.angle / 360) * CIRCLE_MS);
    });
  }

  // ===== the cube =====

  let loopCount = 0; // how many times round so far (picks the color from LOOP_COLORS)

  // one time round: build the cube, take it apart, then (if looping) a pause and round again
  function playRound() {
    setCubeColor(LOOP_COLORS[loopCount % LOOP_COLORS.length]);
    // the axes inside the circle fade from now until the hexagon is complete: the three
    // radii, the beat after them, the sixth-roots radius, then the turning line's turns
    // all the way round (60 degrees, then 5 x 120 = 660)
    fadeAxesInside(1 - AXIS_INSIDE_OPACITY, THIRD_RADIUS_MS + THIRD_REST_MS + RADIUS_MS + TURN_MS_PER_60 * 660 / 60);
    // the three third-roots radii draw out at once, each showing its dot as it reaches the circle
    thirdRadii.forEach(r => drawPiece(r.piece, () => dots[r.k].classList.add('shown')));
    // a beat, then the sixth-roots radius draws out to k = 1
    setTimeout(() => drawPiece(radiusPiece, () => {
      dots[1].classList.add('shown');
      radius.style.opacity = 0;       // the turning line takes the radius's place...
      mover.classList.add('shown');
      runTurn(0, () =>                // ...and turns round, building the hexagon
        takeCubeApart(() => {
          if (!LOOP) return;
          setTimeout(() => {
            loopCount++;
            // enough cubes for this turn: the next screen takes over (see cycleDone in index.html)
            if (grid.cycleDone()) return;
            resetForNextRound();
            playFromYAxis();
          }, LOOP_PAUSE_MS);
        }));
    }), THIRD_RADIUS_MS + THIRD_REST_MS);
  }

  // colors every line of the cube
  function setCubeColor(color) {
    [...thirdRadii.map(r => r.el), radius, mover, ...turns.map(t => t.side)]
      .forEach(el => el.style.stroke = color);
  }

  // turn n: the line pivots on its root and turns clockwise (ease-out). When it lands it
  // leaves that side of the hexagon behind and shows the dot it landed on. After the last
  // turn (which lands back on k = 1) it calls next().
  function runTurn(n, next) {
    if (n >= turns.length) { next(); return; }
    const t = turns[n];
    current.pivot = t.k;
    const ms = TURN_MS_PER_60 * t.degrees / 60;
    const begin = performance.now();
    function frame(now) {
      const f = Math.min((now - begin) / ms, 1);
      const eased = 1 - (1 - f) * (1 - f); // ease-out: quick at first, slowing at the end
      current.angle = t.startAngle - t.degrees * eased;
      placeMover();
      if (f < 1) { requestAnimationFrame(frame); return; }
      t.side.classList.add('shown');
      dots[(t.k + 1) % 6].classList.add('shown');
      runTurn(n + 1, next);
    }
    requestAnimationFrame(frame);
  }

  // taking the cube apart: a pause, then all six sides pull back into the ends of the three
  // radii, then the radii pull back into the center. Meanwhile the axes inside the circle
  // fade back in and the dots fade out. Then next().
  function takeCubeApart(next) {
    // the turning line ended lying on the side from k = 0 to k = 1: hide it, so that side
    // can pull in on its own
    mover.classList.remove('shown');
    setTimeout(() => {
      const bothMs = 2 * CUBE_SIDES_IN_MS; // the sides, then the radii
      fadeAxesInside(0, bothMs);
      dots.forEach(dot => {
        dot.style.transition = `opacity ${bothMs}ms linear`;
        dot.classList.remove('shown');
      });
      // the labels (1, i, -1, -i) dissolve while the sides pull back, over the same time
      labels.forEach(label => {
        label.el.style.transition = `opacity ${CUBE_SIDES_IN_MS}ms linear`;
        label.el.classList.remove('shown');
      });
      // the sides
      animate(CUBE_SIDES_IN_MS, f => {
        sidesIn = CUBE_SIDES_IN_SPEED === 'linear' ? f : f * f; // ease-in: slow at first, then quicker
        placeSides();
      }, () => {
        turns.forEach(t => t.side.classList.remove('shown'));
        // then the radii: the drawing-in run backward. The sides finish ease-in, at full speed,
        // so the radii start at that same speed and slow down (ease-out) -- one continuous
        // motion. (A side and a radius are the same length, so the speeds match exactly.)
        thirdRadii.forEach(r => r.el.style.transition = 'none');
        animate(CUBE_SIDES_IN_MS, f => {
          const eased = CUBE_SIDES_IN_SPEED === 'linear' ? f : 1 - (1 - f) * (1 - f);
          thirdRadii.forEach(r => r.el.style.strokeDashoffset = r.piece.length * eased);
        });
        // the circle shrinks the same way, a beat behind the radii; the y axis goes with it
        setTimeout(() => animate(CUBE_SIDES_IN_MS, f => {
          circleIn = CUBE_SIDES_IN_SPEED === 'linear' ? f : 1 - (1 - f) * (1 - f);
          placeCircleAndYAxis();
        }, next), CIRCLE_BEHIND_MS);
      });
    }, CUBE_PAUSE_MS);
  }

  // puts the cube's pieces back to how they were before the first time round
  function resetForNextRound() {
    sidesIn = 0;
    placeSides();
    // the sixth-roots radius: undrawn (hidden, at once) before it's made visible again
    radius.style.transition = 'none';
    radius.style.strokeDashoffset = radiusPiece.length;
    radiusPiece.drawn = false;
    radius.style.opacity = '';
    // the dots are already faded out: put back their usual (instant) appearing
    dots.forEach(dot => dot.style.transition = '');
    // the labels already dissolved: put back their usual appearing (as the circle draws)
    labels.forEach(label => label.el.style.transition = `opacity ${LABEL_FADE_MS}ms ease`);
    // the y axis and the circle: undrawn (hidden, at once), then back to full size
    [yAxisPiece, circlePiece].forEach(piece => {
      piece.el.style.transition = 'none';
      piece.el.style.strokeDashoffset = piece.length;
      piece.drawn = false;
    });
    circleIn = 0;
    placeCircleAndYAxis();
  }

  // fades the axes inside the circle: the mask circle's opacity goes from where it is now
  // to "to" (0 = axes at full strength, 1 = gone) over ms, at an even speed
  function fadeAxesInside(to, ms) {
    const from = parseFloat(axisMaskInside.getAttribute('fill-opacity')) || 0;
    animate(ms, f => axisMaskInside.setAttribute('fill-opacity', from + (to - from) * f));
  }

  // runs step(f) on every frame for ms, with f going evenly from 0 to 1; then done()
  function animate(ms, step, done) {
    const begin = performance.now();
    function frame(now) {
      const f = ms > 0 ? Math.min((now - begin) / ms, 1) : 1;
      step(f);
      if (f < 1) requestAnimationFrame(frame); else if (done) done();
    }
    requestAnimationFrame(frame);
  }

  // ===== start =====
  // the title line (fades up by itself -- see TITLE_TEXT above)
  grid.showTitle(TITLE_TEXT);

  // another screen came before: the x axis is there from the start, and the rest waits for the
  // cross dissolve to finish
  if (!grid.firstTurn) xAxisPiece.drawn = true;
  place();
  grid.onRedraw(place);
  function afterXAxis() {
    grid.fadeUpTitle(TITLE_FADE_MS); // x axis drawn: the title fades up
    playFromYAxis();
  }
  if (grid.firstTurn) setTimeout(() => drawPiece(xAxisPiece, afterXAxis), START_DELAY_MS);
  else setTimeout(afterXAxis, grid.dissolveMs);

};
