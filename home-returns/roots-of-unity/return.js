// ===== return screen: roots of unity =====
// No grid lines, and a grid space 2 grid squares taller than usual (both set in
// arrays/home-returns-array.txt: the Grid and Extra Height columns).
// In the grid space: the x axis draws in, then the y axis, then the unit circle,
// with 1, i, -1, -i appearing at the ends of the axes as the circle reaches each one.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html).
(function (grid) {

  // text in the box below the grid
  const BOX_TEXT = 'this space is no longer intentionally left blank';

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

  // drawing times (1000 = 1 second), one after the other
  const X_AXIS_MS = 1000;   // x axis draws left to right, like the grid's own horizontal lines
  const Y_AXIS_MS = 1000;   // y axis draws top to bottom, like the grid's own vertical lines
  const CIRCLE_MS = 8000;   // circle draws counterclockwise, starting at (1, 0)
  const START_DELAY_MS = 300; // wait after the page appears before the x axis starts

  // labels 1, i, -1, -i: each appears the moment the circle reaches its axis.
  // Each sits just past the end of its axis, this many pixels away.
  const LABEL_GAP_PX = 4;
  const LABEL_FADE_MS = 0; // 0 = appears all at once; e.g. 300 = fades up over 0.3 second

  grid.setBoxText(BOX_TEXT);

  // the drawing surface: an SVG laid over the whole grid (look set in this folder's return.css)
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'roots-drawing');
  const xAxis = document.createElementNS(SVG_NS, 'line');
  const yAxis = document.createElementNS(SVG_NS, 'line');
  const unitCircle = document.createElementNS(SVG_NS, 'circle');
  xAxis.setAttribute('class', 'axis');
  yAxis.setAttribute('class', 'axis');
  unitCircle.setAttribute('class', 'unit-circle');
  svg.append(xAxis, yAxis, unitCircle);
  grid.box.appendChild(svg);

  // the labels. The i is a plain italic letter (look set by .i-letter in return.css).
  // angle = where on the circle it goes (0 = the right-hand crossing, then counterclockwise)
  const I_LETTER = '<span class="i-letter">i</span>';
  const labels = [
    { html: '1',             angle: 0,   number: true },
    { html: I_LETTER,        angle: 90,  number: true },
    { html: '\u22121',       angle: 180, number: true },  // \u2212 is a true minus sign, a bit longer than a hyphen
    { html: '\u2212' + I_LETTER, angle: 270, number: true }
  ];
  labels.forEach(label => {
    label.el = document.createElement('div');
    label.el.className = label.number ? 'root-label number' : 'root-label'; // "number": the bigger size (see return.css)
    label.el.innerHTML = label.html;
    label.el.style.transition = `opacity ${LABEL_FADE_MS}ms ease`;
    grid.box.appendChild(label.el);
  });

  // each piece starts undrawn; "drawn" is set once its own drawing has started
  const pieces = [
    { el: xAxis, ms: X_AXIS_MS, length: 0, drawn: false },
    { el: yAxis, ms: Y_AXIS_MS, length: 0, drawn: false },
    { el: unitCircle, ms: CIRCLE_MS, length: 0, drawn: false }
  ];

  // works out the origin, the unit and the grid space from the grid as it is right now,
  // and places everything -- runs again whenever the grid is rebuilt (resize, turning the phone)
  function place() {
    const x = grid.xLines; // vertical lines, left to right (still worked out, just not shown)
    const y = grid.yLines; // horizontal lines, bottom to top
    const space = grid.frame; // the grid space
    if (!x.length || !y.length || !space) return;

    // origin (0, 0). (+ 0.5 because lines are 1px wide, so a line's center is its position + 0.5)
    // horizontal axis (y = 0): the horizontal line nearest the middle of the grid space
    // (with the usual grid space, the "i" of "aurice"; 2 squares taller, the "c").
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
    // note for later points on the circle: math's y goes UP, the screen's goes DOWN,
    // so a point (a, b) sits at  originX + a * unit,  originY - b * unit

    // x axis: left to right, reaching AXIS_PAST_CIRCLE_SQUARES past the circle on each side
    xAxis.setAttribute('x1', originX - axisEnd);
    xAxis.setAttribute('x2', originX + axisEnd);
    xAxis.setAttribute('y1', originY);
    xAxis.setAttribute('y2', originY);
    pieces[0].length = 2 * axisEnd;
    // y axis: top to bottom, the same
    yAxis.setAttribute('x1', originX);
    yAxis.setAttribute('x2', originX);
    yAxis.setAttribute('y1', originY - axisEnd);
    yAxis.setAttribute('y2', originY + axisEnd);
    pieces[1].length = 2 * axisEnd;
    // unit circle
    unitCircle.setAttribute('cx', originX);
    unitCircle.setAttribute('cy', originY);
    unitCircle.setAttribute('r', unit);
    pieces[2].length = 2 * Math.PI * unit;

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

  // draws one piece, then calls next() when it's done
  function drawPiece(piece, next) {
    piece.el.style.transition = 'none';
    piece.el.style.strokeDashoffset = piece.length;
    piece.el.getBoundingClientRect(); // makes the browser take the starting point before the change below
    piece.el.style.transition = `stroke-dashoffset ${piece.ms}ms ease-out`;
    piece.el.style.strokeDashoffset = 0;
    piece.drawn = true;
    setTimeout(next, piece.ms);
  }

  // the circle draws with "ease-out" (quick at first, slowing at the end), so it doesn't
  // reach the four crossings at evenly spaced times. This works out when it does reach a
  // given share of the way round (0.25 = a quarter), as a share of CIRCLE_MS.
  // ease-out is the curve cubic-bezier(0, 0, 0.58, 1); found by narrowing in on the answer.
  function easeOutTimeFor(share) {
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
      setTimeout(() => label.el.classList.add('shown'), easeOutTimeFor(label.angle / 360) * CIRCLE_MS);
    });
  }

  place();
  grid.onRedraw(place);
  setTimeout(() => {
    drawPiece(pieces[0], () =>
      drawPiece(pieces[1], () => {
        drawPiece(pieces[2], () => {});
        showLabelsAsCircleDraws();
      }));
  }, START_DELAY_MS);

})(window.homeGrid);
