// ===== return screen: roots of unity =====
// No grid lines, and a grid space 2 grid squares taller than usual (both set in
// arrays/home-returns-array.txt: the Grid and Extra Height columns).
// In the grid space: the x axis draws in, then the y axis, then the unit circle,
// with 1, i, -1, -i appearing at the ends of the axes as the circle reaches each one.
// After the circle, a radius draws from the center out to k = 1 (60 degrees).
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html).
(function (grid) {

  // text in the box below the grid
  // ('' = empty: the box starts blank, and each roots animation puts in its own text)
  const BOX_TEXT = '';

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
  const CIRCLE_MS = 4000;   // circle draws counterclockwise, starting at (1, 0)
  // the circle's speed pattern: 'linear' = the same speed all the way round;
  // 'ease-out' = fast at first, slowing to a stop (the axes and radius always use ease-out)
  const CIRCLE_SPEED = 'linear';
  const START_DELAY_MS = 300; // wait after the page appears before the x axis starts
  const RADIUS_MS = 1000;   // after the circle: a radius draws from the center out to k = 1
  const DOT_SIZE_PX = 3;    // the dot at each root (3 = 6px across)
  // then that line turns clockwise, pivoting on the k = 1 dot, until its other end lands on
  // k = 2 (a 60 degree turn), leaving that side of the hexagon behind and a dot at k = 2.
  // Then it pivots on k = 2 and turns again (120 degrees this time, swinging through the
  // center) to land on k = 3, and so on round, until it lands back on k = 1.
  // Then it goes round once more, taking away each side as it swings off it, ending on the
  // side from k = 0 to k = 1. Then, the first animation in reverse: the line pivots on k = 1
  // and turns clockwise 60 degrees until its free end reaches the center, making it the
  // k = 1 radius again; then the radius shrinks from the circle back into the center.
  // at the very end, the k = 1 dot disappears this long after the radius starts shrinking
  // away from it (the shrink takes RADIUS_MS, so 1000 = just as the radius is gone)
  const LAST_DOT_DELAY_MS = 750;
  const LAST_DOT_FADE_MS = 500; // and fades out over this long (0 = disappears all at once)

  // ----- which roots animations play, and in what order -----
  // Each one starts from the plain unit circle (axes, circle, labels) and should end
  // back at it, so they can go in any order. Names: 'sixth', 'third', 'fifth'.
  // While working on one, list just that one, e.g. ['third'].
  const ROOTS_ORDER = ['fifth'];
  // for working on the roots animations: true = the axes, circle and labels are already
  // there when the page appears (no drawing in), and the roots start straight away.
  // Set back to false for the real thing.
  const SKIP_CIRCLE_DRAWING = true;

  // ----- third roots of unity -----
  // a radius draws out to each third root, 120, 240 and 360 degrees, all at the same time
  // (before THIRD_ROTATION below turns the whole figure),
  // with a dot appearing as each reaches the circle. Each takes RADIUS_MS.
  const THIRD_ROOT_ANGLES = [120, 240, 360];
  // the whole three-spoked figure is drawn turned counterclockwise by this many degrees:
  // 90 puts the 360 spoke at the top (0 = 360 at the right, pointing at 1)
  const THIRD_ROTATION = 0;
  const THIRD_RADIUS_MS = 1500; // how long the three radii take to draw out (their own setting, apart from RADIUS_MS)
  // the text in the box below the grid when the third roots start: replaces what's there,
  // fading up in plum (the same color as the third roots' radii, set in return.css)
  const THIRD_TEXT = 'third roots of unity';
  const THIRD_TEXT_COLOR = '#6e394d';
  // after the radii are drawn: a rest, then the three radii turn together, while the text
  // cross-dissolves to THIRD_TEXT_2. Positive degrees = counterclockwise, negative = clockwise.
  // 90 or -270 = the spoke at 1 ends at the top.
  const THIRD_REST_MS = 250;
  const THIRD_TURN_DEGREES = -270;
  const THIRD_TURN_MS = 3000;     // the turn takes this long
  const THIRD_TURN_SPEED = 'linear'; // 'linear' = the same speed all the way; 'ease-out' = fast, slowing to a stop
  const THIRD_TEXT_2 = 'peace sign?';
  const THIRD_TEXT_2_LAST_DEGREES = 120; // the cross-dissolve to it runs over this last part of the turn
  // after the turn: chords draw one after another, clockwise, from the root at 0 (now at
  // the top) to 240 (lower right), then to 120 (lower left), then back to 0. Then the radii fade out while the text
  // cross-dissolves to THIRD_TEXT_3.
  const THIRD_CHORD_MS = 1000;        // each chord
  const THIRD_RADII_FADE_MS = 1000;   // the radii fading out, and the text cross-dissolve with them
  const THIRD_TEXT_3 = 'equilateral triangle';
  // as soon as the last chord is drawn, the chords are erased one after another, in the
  // same clockwise order -- each one disappearing from its start to its end, the way it was
  // drawn; the dot each one starts from fades as it goes
  const THIRD_CHORD_ERASE_MS = 1000;   // each chord
  // between drawing and erasing: the triangle holds this long, while the radii fade out
  // and the text cross-dissolves to THIRD_TEXT_3
  const THIRD_HOLD_MS = 1000;

  // ----- fifth roots of unity -----
  // a plum radius draws out to each fifth root, one after another, going clockwise from 0
  // (0, then 288, 216, 144, 72 degrees), with a white dot appearing as each reaches the circle
  const FIFTH_ROOT_ANGLES = [0, 288, 216, 144, 72];
  const FIFTH_RADIUS_MS = 1000; // each radius
  // the box text when the fifth roots start, fading up in plum (the radii's color)
  const FIFTH_TEXT = 'fifth roots of unity';
  const FIFTH_TEXT_COLOR = '#6e394d';
  // after the last radius: the five radii (and dots) turn together.
  // Positive degrees = counterclockwise, negative = clockwise.
  const FIFTH_TURN_DEGREES = 90;
  const FIFTH_TURN_MS = 1000;
  const FIFTH_TURN_SPEED = 'linear'; // 'linear' = the same speed all the way; 'ease-out' = fast, slowing to a stop
  // as the turn finishes, the text cross-dissolves to FIFTH_TEXT_2 over the last
  // FIFTH_TEXT_2_LAST_DEGREES of the turn
  const FIFTH_TEXT_2 = 'stick figure?';
  const FIFTH_TEXT_2_LAST_DEGREES = 45;
  // after the turn: the radii widen at the center until they become a five-pointed star.
  // FIFTH_STAR_INNER = how far out the star's inner corners end up, as a share of the radius
  // (0 = just the thin radii; 0.382 = the classic star, whose edges line up point to point)
  const FIFTH_STAR_INNER = 0.33; // a little under the classic star's 0.382 (at 0.382 the edges are dead straight across)
  const FIFTH_STAR_MS = 1500;
  // the star is gold; while it widens, the plum radii dissolve into a brighter gold, so
  // they read as the lit ridges of the arms and the star looks 3-D
  const FIFTH_STAR_COLOR = '#e8d7a0';   // pale gold: the star's body
  const FIFTH_RIDGE_COLOR = '#fbf1d0';  // pale cream gold: the radii, once dissolved
  const FIFTH_TEXT_3 = 'Merry Christmas'; // the text cross-dissolves to this while the star widens, in the star's gold

  // how long the box text takes to fade up when an animation changes it
  const BOX_TEXT_FADE_MS = 1000;
  const TURN_MS_PER_60 = 500; // turning speed: time for each 60 degrees (a 120 degree turn takes twice this)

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

  // the sixth roots of unity: k = 0 to 5, at k * 60 degrees counterclockwise from (1, 0)
  let center = null; // origin and unit, saved by place()
  function rootPoint(k) {
    const a = k * 60 * Math.PI / 180;
    return { x: center.x + Math.cos(a) * center.unit, y: center.y - Math.sin(a) * center.unit };
  }
  // the radius to k = 1 (drawn in once)
  const radius = document.createElementNS(SVG_NS, 'line');
  radius.setAttribute('class', 'radius');
  // the turning line: takes the radius's place once the radius is drawn, then turns
  const mover = document.createElementNS(SVG_NS, 'line');
  mover.setAttribute('class', 'radius turning');
  // the turns, pivoting on k = 1, 2, 3, 4, 5, 0 in that order. Each leaves a side of the
  // hexagon behind, from its pivot to the root it lands on.
  // Angles: the first turn starts pointing from k = 1 back to the center and turns 60 degrees;
  // each later one starts pointing back at the previous root and turns 120 degrees.
  const turns = [1, 2, 3, 4, 5, 0].map((k, n) => {
    const side = document.createElementNS(SVG_NS, 'line');
    side.setAttribute('class', 'radius turning');
    const degrees = n === 0 ? 60 : 120;
    const startAngle = k * 60 + 120 + degrees; // ends at k * 60 + 120: pointing at the next root
    return { k: k, side: side, degrees: degrees, startAngle: startAngle };
  });
  let current = { pivot: 1, angle: turns[0].startAngle }; // where the turning line is right now
  let shrinkShare = null; // during the final shrink: how much of the radius is left (1 = all, 0 = none)
  // a dot for each root (hidden until its turn)
  const dots = [];
  for (let k = 0; k < 6; k++) {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('class', 'root-dot');
    dot.setAttribute('r', DOT_SIZE_PX);
    dots.push(dot);
  }
  svg.append(radius);
  turns.forEach(t => svg.append(t.side));
  svg.append(mover);
  // third roots: a radius and a dot for each (hidden until their turn), all in one group
  // so they can turn together
  const thirdGroup = document.createElementNS(SVG_NS, 'g');
  let thirdTurned = THIRD_ROTATION; // how far the group is turned, in degrees counterclockwise
  const thirdRoots = THIRD_ROOT_ANGLES.map(angle => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('class', 'radius third-radius');
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('class', 'root-dot');
    dot.setAttribute('r', DOT_SIZE_PX);
    thirdGroup.append(line);
    return { angle: angle, line: line, dot: dot };
  });
  // the chords, drawn clockwise: 0 to 240, 240 to 120, 120 to 0 (in the group too, so
  // they're turned with it -- 0 at the top, 240 lower right, 120 lower left)
  const thirdChords = [[360, 240], [240, 120], [120, 0]].map(([from, to]) => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('class', 'radius third-radius');
    thirdGroup.append(line);
    return { from: from, to: to, line: line };
  });
  thirdRoots.forEach(r => thirdGroup.append(r.dot)); // dots after the lines, so they sit on top
  dots.forEach(dot => svg.append(dot)); // dots last, so they sit on top of the lines
  svg.append(thirdGroup);

  // fifth roots: a radius and a dot for each (hidden until their turn), in their own group
  const fifthGroup = document.createElementNS(SVG_NS, 'g');
  let fifthTurned = 0; // how far the group is turned, in degrees counterclockwise
  const fifthRoots = FIFTH_ROOT_ANGLES.map(angle => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('class', 'radius fifth-radius');
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('class', 'root-dot');
    dot.setAttribute('r', DOT_SIZE_PX);
    fifthGroup.append(line);
    return { angle: angle, line: line, dot: dot };
  });
  // the star: one shape with ten corners -- the five points (at the roots) and five inner
  // corners between them. Its inner corners start at the center, so at first it looks just
  // like the radii; moving them outward widens the radii into the star.
  const fifthStar = document.createElementNS(SVG_NS, 'polygon');
  fifthStar.setAttribute('class', 'fifth-star');
  let fifthStarInner = 0; // where the inner corners are right now, as a share of the radius
  fifthGroup.prepend(fifthStar); // first in the group, so it sits under the radii and they stay visible
  fifthRoots.forEach(r => fifthGroup.append(r.dot)); // dots after the lines, so they sit on top
  svg.append(fifthGroup);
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
    { el: xAxis, ms: X_AXIS_MS, speed: 'ease-out', length: 0, drawn: false },
    { el: yAxis, ms: Y_AXIS_MS, speed: 'ease-out', length: 0, drawn: false },
    { el: unitCircle, ms: CIRCLE_MS, speed: CIRCLE_SPEED, length: 0, drawn: false }
  ];
  // the radius draws in the same way as the pieces above
  pieces.push({ el: radius, ms: RADIUS_MS, speed: 'ease-out', length: 0, drawn: false });
  // the third roots' radii draw in the same way
  thirdRoots.forEach(r => {
    r.piece = { el: r.line, ms: THIRD_RADIUS_MS, speed: 'ease-out', length: 0, drawn: false };
    pieces.push(r.piece);
  });
  // and the chords
  thirdChords.forEach(c => {
    c.piece = { el: c.line, ms: THIRD_CHORD_MS, speed: 'ease-out', length: 0, drawn: false };
    pieces.push(c.piece);
  });
  // and the fifth roots' radii
  fifthRoots.forEach(r => {
    r.piece = { el: r.line, ms: FIFTH_RADIUS_MS, speed: 'ease-out', length: 0, drawn: false };
    pieces.push(r.piece);
  });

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
    // the radius, the turning line, the sides and the dots
    center = { x: originX, y: originY, unit: unit };
    const k1 = rootPoint(1);
    radius.setAttribute('x1', originX);
    radius.setAttribute('y1', originY);
    radius.setAttribute('x2', k1.x);
    radius.setAttribute('y2', k1.y);
    pieces[3].length = unit;
    placeMover();
    turns.forEach(t => {
      const from = rootPoint(t.k), to = rootPoint((t.k + 1) % 6);
      t.side.setAttribute('x1', from.x);
      t.side.setAttribute('y1', from.y);
      t.side.setAttribute('x2', to.x);
      t.side.setAttribute('y2', to.y);
    });
    dots.forEach((dot, k) => {
      const root = rootPoint(k);
      dot.setAttribute('cx', root.x);
      dot.setAttribute('cy', root.y);
    });
    // third roots: each radius from the center out to its angle, its dot at the end
    thirdRoots.forEach(r => {
      const a = r.angle * Math.PI / 180;
      const endX = originX + Math.cos(a) * unit, endY = originY - Math.sin(a) * unit;
      r.line.setAttribute('x1', originX);
      r.line.setAttribute('y1', originY);
      r.line.setAttribute('x2', endX);
      r.line.setAttribute('y2', endY);
      r.piece.length = unit;
      r.dot.setAttribute('cx', endX);
      r.dot.setAttribute('cy', endY);
    });
    // chords: from one root straight to the next
    thirdChords.forEach(c => {
      const a = c.from * Math.PI / 180, b = c.to * Math.PI / 180;
      const x1 = originX + Math.cos(a) * unit, y1 = originY - Math.sin(a) * unit;
      const x2 = originX + Math.cos(b) * unit, y2 = originY - Math.sin(b) * unit;
      c.line.setAttribute('x1', x1);
      c.line.setAttribute('y1', y1);
      c.line.setAttribute('x2', x2);
      c.line.setAttribute('y2', y2);
      c.piece.length = Math.hypot(x2 - x1, y2 - y1);
    });
    placeThirdGroup();
    // fifth roots: each radius from the center out to its angle, its dot at the end
    fifthRoots.forEach(r => {
      const a = r.angle * Math.PI / 180;
      const endX = originX + Math.cos(a) * unit, endY = originY - Math.sin(a) * unit;
      r.line.setAttribute('x1', originX);
      r.line.setAttribute('y1', originY);
      r.line.setAttribute('x2', endX);
      r.line.setAttribute('y2', endY);
      r.piece.length = unit;
      r.dot.setAttribute('cx', endX);
      r.dot.setAttribute('cy', endY);
    });
    placeFifthStar();
    placeFifthGroup();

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

  // places the turning line: from its pivot root, pointing at its current angle
  function placeMover() {
    if (!center) return;
    if (shrinkShare !== null) {
      // shrinking: from the center out toward k = 1, only shrinkShare of the way
      const k1 = rootPoint(1);
      mover.setAttribute('x1', center.x);
      mover.setAttribute('y1', center.y);
      mover.setAttribute('x2', center.x + (k1.x - center.x) * shrinkShare);
      mover.setAttribute('y2', center.y + (k1.y - center.y) * shrinkShare);
      return;
    }
    const pivot = rootPoint(current.pivot);
    const a = current.angle * Math.PI / 180;
    mover.setAttribute('x1', pivot.x);
    mover.setAttribute('y1', pivot.y);
    mover.setAttribute('x2', pivot.x + Math.cos(a) * center.unit);
    mover.setAttribute('y2', pivot.y - Math.sin(a) * center.unit);
  }

  // turn n: the line pivots on its root and turns clockwise (ease-out).
  // First time round (n = 0 to 5): when it lands it leaves that side of the hexagon behind
  // and shows the dot it landed on (except the last turn, which lands back on k = 1's dot).
  // Second time round (n = 6 to 11): the same turns, all 120 degrees, but as the line
  // swings away from each side, that side is taken away, and so is the dot its free end
  // leaves. It ends on the side from k = 0 to
  // k = 1, and then turnBackIntoRadius() takes over.
  function runTurn(n) {
    if (n >= 2 * turns.length) { turnBackIntoRadius(); return; }
    const secondRound = n >= turns.length;
    const t = turns[n % turns.length];
    const degrees = secondRound ? 120 : t.degrees;
    const startAngle = t.k * 60 + 120 + degrees; // ends at k * 60 + 120: pointing at the next root
    current.pivot = t.k;
    if (secondRound) {
      // the side the line is leaving: from the previous root to this one
      turns.find(other => other.k === (t.k + 5) % 6).side.classList.remove('shown');
      // and the dot its free end is leaving: the previous root -- except k = 1's dot,
      // which stays until the radius is shrinking at the very end (see LAST_DOT_DELAY_MS)
      if ((t.k + 5) % 6 !== 1) dots[(t.k + 5) % 6].classList.remove('shown');
    }
    const ms = TURN_MS_PER_60 * degrees / 60;
    const begin = performance.now();
    function frame(now) {
      const f = Math.min((now - begin) / ms, 1);
      const eased = 1 - (1 - f) * (1 - f); // ease-out: quick at first, slowing at the end
      current.angle = startAngle - degrees * eased;
      placeMover();
      if (f < 1) { requestAnimationFrame(frame); return; }
      if (!secondRound) {
        t.side.classList.add('shown');
        if (n < turns.length - 1) dots[(t.k + 1) % 6].classList.add('shown');
      }
      runTurn(n + 1);
    }
    requestAnimationFrame(frame);
  }

  // the ending: the line pivots on k = 1 (starting from the side k = 1 to k = 0, at 300
  // degrees) and turns clockwise 60 degrees until its free end reaches the center (240
  // degrees) -- the k = 1 radius again. Then the radius shrinks from the circle into the
  // center, over RADIUS_MS: the radius drawing in, run backward (ease-in: slow at first,
  // then quicker, the mirror of the ease-out it drew in with).
  function turnBackIntoRadius() {
    current.pivot = 1;
    const ms = TURN_MS_PER_60;
    const begin = performance.now();
    function turnFrame(now) {
      const f = Math.min((now - begin) / ms, 1);
      const eased = 1 - (1 - f) * (1 - f); // ease-out, like the other turns
      current.angle = 300 - 60 * eased;
      placeMover();
      if (f < 1) requestAnimationFrame(turnFrame); else shrinkRadius();
    }
    requestAnimationFrame(turnFrame);
  }
  function shrinkRadius() {
    // k = 1's dot starts fading out LAST_DOT_DELAY_MS after the radius starts to shrink
    setTimeout(() => {
      dots[1].style.transition = `opacity ${LAST_DOT_FADE_MS}ms ease`;
      dots[1].classList.remove('shown');
    }, LAST_DOT_DELAY_MS);
    const begin = performance.now();
    function shrinkFrame(now) {
      const f = Math.min((now - begin) / RADIUS_MS, 1);
      const eased = f * f; // ease-in
      shrinkShare = 1 - eased; // how much of the radius is left
      placeMover();
      if (f < 1) { requestAnimationFrame(shrinkFrame); return; }
      mover.classList.remove('shown');
      sixthDone(); // the sixth roots are done: back to the plain circle
    }
    requestAnimationFrame(shrinkFrame);
  }

  // changes the text in the box below the grid: the old text goes at once, and the new
  // text fades up over BOX_TEXT_FADE_MS, in the color given
  function changeBoxText(text, color) {
    const el = grid.boxText;
    el.style.transition = 'none';
    el.style.opacity = 0;
    el.textContent = text;
    el.style.color = color;
    el.getBoundingClientRect(); // makes the browser take the hidden state before the change below
    el.style.transition = `opacity ${BOX_TEXT_FADE_MS}ms ease`;
    el.style.opacity = 1;
  }

  // cross-dissolves the box text: the old text fades out while the new text fades up in
  // the same spot, over ms. (The two sit stacked on each other -- see .box-swap in return.css.)
  function crossDissolveBoxText(text, color, ms) {
    const el = grid.boxText;
    const swap = document.createElement('span');
    swap.className = 'box-swap';
    const oldText = document.createElement('span');
    const newText = document.createElement('span');
    oldText.textContent = el.textContent;
    newText.textContent = text;
    newText.style.color = color;
    newText.style.opacity = 0;
    swap.append(oldText, newText);
    el.textContent = '';
    el.append(swap);
    swap.getBoundingClientRect(); // makes the browser take the starting state before the change below
    [oldText, newText].forEach(span => span.style.transition = `opacity ${ms}ms ease`);
    oldText.style.opacity = 0;
    newText.style.opacity = 1;
    setTimeout(() => {
      // tidy up: plain text again (unless another change has already replaced this one)
      if (swap.parentNode === el) { el.textContent = text; el.style.color = color; }
    }, ms);
  }

  // ===== the roots animations: each is handed done(), to call when it's back at the plain circle =====

  // sixth roots: the radius to k = 1, the hexagon built and taken away by the turning line,
  // and the radius shrinking back into the center (runTurn, turnBackIntoRadius, shrinkRadius above)
  let sixthDone = () => {};
  function playSixth(done) {
    sixthDone = done;
    drawPiece(pieces[3], () => {
      dots[1].classList.add('shown');
      radius.style.opacity = 0;       // the turning line takes the radius's place...
      mover.classList.add('shown');
      runTurn(0);                     // ...and starts turning
    });
  }

  // third roots: draws all three radii at once (turned by THIRD_ROTATION), showing the
  // dots when they reach the circle.
  // (No ending yet: the radii and dots stay, so it doesn't hand back a plain circle.)
  function playThird(done) {
    changeBoxText(THIRD_TEXT, THIRD_TEXT_COLOR);
    // all three radii draw at the same time; each shows its dot as it reaches the circle
    thirdRoots.forEach(r => drawPiece(r.piece, () => r.dot.classList.add('shown')));
    // then a rest, then the turn with the text cross-dissolving
    setTimeout(() => {
      // the text cross-dissolves to THIRD_TEXT_2 over the last THIRD_TEXT_2_LAST_DEGREES
      // of the turn (with a linear turn, that share of the degrees = that share of the time)
      const share = Math.min(THIRD_TEXT_2_LAST_DEGREES / Math.abs(THIRD_TURN_DEGREES), 1);
      setTimeout(() => crossDissolveBoxText(THIRD_TEXT_2, THIRD_TEXT_COLOR, share * THIRD_TURN_MS),
                 (1 - share) * THIRD_TURN_MS);
      turnThird(() => {
        drawThirdChords(0, () => {
          // all three chords drawn: the triangle holds while the radii fade out and the
          // text cross-dissolves to THIRD_TEXT_3...
          thirdRoots.forEach(r => {
            r.line.style.transition = `opacity ${THIRD_RADII_FADE_MS}ms ease`;
            r.line.style.opacity = 0;
          });
          crossDissolveBoxText(THIRD_TEXT_3, THIRD_TEXT_COLOR, THIRD_RADII_FADE_MS);
          // ...then the chords are erased, one by one, while the text fades down,
          // finishing as the last chord goes
          setTimeout(() => {
            const el = grid.boxText;
            // (linear: fades evenly right to the end, so it's still just visible as the
            // last bit of chord goes, instead of looking finished early)
            el.style.transition = `opacity ${thirdChords.length * THIRD_CHORD_ERASE_MS}ms linear`;
            el.style.opacity = 0;
            fadeThirdChords(0, done);
          }, THIRD_HOLD_MS);
        });
      });
    }, THIRD_RADIUS_MS + THIRD_REST_MS);
  }

  // erases the chords one after another, starting with chord n, then calls next().
  // The chord vanishes from its start toward its end (its dash slides on past the end, the
  // drawing trick carried on); its starting dot fades at the same time.
  function fadeThirdChords(n, next) {
    if (n >= thirdChords.length) { next(); return; }
    const c = thirdChords[n];
    c.line.style.transition = `stroke-dashoffset ${THIRD_CHORD_ERASE_MS}ms ease-out`;
    c.line.style.strokeDashoffset = -c.piece.length;
    const dot = thirdRoots.find(r => r.angle % 360 === c.from % 360).dot;
    dot.style.transition = `opacity ${THIRD_CHORD_ERASE_MS}ms ease`;
    dot.style.opacity = 0;
    setTimeout(() => fadeThirdChords(n + 1, next), THIRD_CHORD_ERASE_MS);
  }

  // draws the chords one after another, starting with chord n, then calls next()
  function drawThirdChords(n, next) {
    if (n >= thirdChords.length) { next(); return; }
    drawPiece(thirdChords[n].piece, () => drawThirdChords(n + 1, next));
  }

  // turns the three radii (and their dots) by THIRD_TURN_DEGREES over
  // THIRD_TURN_MS (ease-out), then calls next()
  function turnThird(next) {
    const from = thirdTurned;
    const begin = performance.now();
    function frame(now) {
      const f = Math.min((now - begin) / THIRD_TURN_MS, 1);
      const eased = THIRD_TURN_SPEED === 'linear' ? f : 1 - (1 - f) * (1 - f);
      thirdTurned = from + THIRD_TURN_DEGREES * eased;
      placeThirdGroup();
      if (f < 1) requestAnimationFrame(frame); else next();
    }
    requestAnimationFrame(frame);
  }

  // turns the third-roots group about the center by thirdTurned degrees
  // (negative on screen, because the screen's y goes down: that makes it counterclockwise)
  function placeThirdGroup() {
    if (!center) return;
    thirdGroup.setAttribute('transform', `rotate(${-thirdTurned} ${center.x} ${center.y})`);
  }

  // fifth roots: the text fades up, then the radii draw one after another, clockwise, each
  // showing its dot when it reaches the circle; then the whole figure turns.
  // (No ending yet: the radii and dots stay, so it doesn't hand back a plain circle.)
  function playFifth(done) {
    changeBoxText(FIFTH_TEXT, FIFTH_TEXT_COLOR);
    function drawOne(n) {
      if (n >= fifthRoots.length) {
        // all drawn: turn them, with the text cross-dissolving over the end of the turn
        // (with a linear turn, that share of the degrees = that share of the time)
        const share = Math.min(FIFTH_TEXT_2_LAST_DEGREES / Math.abs(FIFTH_TURN_DEGREES), 1);
        setTimeout(() => crossDissolveBoxText(FIFTH_TEXT_2, FIFTH_TEXT_COLOR, share * FIFTH_TURN_MS),
                   (1 - share) * FIFTH_TURN_MS);
        turnFifth(() => growFifthStar(done)); // then the radii widen into a star
        return;
      }
      drawPiece(fifthRoots[n].piece, () => {
        fifthRoots[n].dot.classList.add('shown');
        drawOne(n + 1);
      });
    }
    drawOne(0);
  }

  // places the star's ten corners: points at the roots, inner corners halfway between them
  // (36 degrees on), fifthStarInner of the way out
  function placeFifthStar() {
    if (!center) return;
    const corners = [];
    for (let n = 0; n < 5; n++) {
      [[n * 72, 1], [n * 72 + 36, fifthStarInner]].forEach(([deg, out]) => {
        const a = deg * Math.PI / 180;
        corners.push((center.x + Math.cos(a) * out * center.unit) + ',' +
                     (center.y - Math.sin(a) * out * center.unit));
      });
    }
    fifthStar.setAttribute('points', corners.join(' '));
  }

  // widens the radii into the star over FIFTH_STAR_MS (ease-out), then calls next()
  function growFifthStar(next) {
    fifthStar.style.fill = FIFTH_STAR_COLOR;
    fifthStar.style.stroke = FIFTH_STAR_COLOR;
    fifthStar.classList.add('shown'); // the star appears under the radii, hidden by them at first
    // the radii dissolve from plum to the brighter gold while the star widens,
    // and the text cross-dissolves to FIFTH_TEXT_3
    crossDissolveBoxText(FIFTH_TEXT_3, FIFTH_STAR_COLOR, FIFTH_STAR_MS);
    // the white dots at the star's points fade out as it widens
    fifthRoots.forEach(r => {
      r.dot.style.transition = `opacity ${FIFTH_STAR_MS}ms ease`;
      r.dot.style.opacity = 0;
    });
    fifthRoots.forEach(r => {
      r.line.style.transition = `stroke ${FIFTH_STAR_MS}ms ease`;
      r.line.style.stroke = FIFTH_RIDGE_COLOR;
    });
    const begin = performance.now();
    function frame(now) {
      const f = Math.min((now - begin) / FIFTH_STAR_MS, 1);
      const eased = 1 - (1 - f) * (1 - f); // ease-out
      fifthStarInner = FIFTH_STAR_INNER * eased;
      placeFifthStar();
      if (f < 1) requestAnimationFrame(frame); else next();
    }
    requestAnimationFrame(frame);
  }

  // turns the fifth-roots group about the center by fifthTurned degrees
  // (negative on screen, because the screen's y goes down: that makes it counterclockwise)
  function placeFifthGroup() {
    if (!center) return;
    fifthGroup.setAttribute('transform', `rotate(${-fifthTurned} ${center.x} ${center.y})`);
  }

  // turns the fifth-roots figure by FIFTH_TURN_DEGREES over FIFTH_TURN_MS, then calls next()
  function turnFifth(next) {
    const from = fifthTurned;
    const begin = performance.now();
    function frame(now) {
      const f = Math.min((now - begin) / FIFTH_TURN_MS, 1);
      const eased = FIFTH_TURN_SPEED === 'linear' ? f : 1 - (1 - f) * (1 - f);
      fifthTurned = from + FIFTH_TURN_DEGREES * eased;
      placeFifthGroup();
      if (f < 1) requestAnimationFrame(frame); else next();
    }
    requestAnimationFrame(frame);
  }

  // plays the roots animations in ROOTS_ORDER, one after another
  const ROOTS_ANIMATIONS = { sixth: playSixth, third: playThird, fifth: playFifth };
  function playRoots(n) {
    if (n >= ROOTS_ORDER.length) return;
    ROOTS_ANIMATIONS[ROOTS_ORDER[n]](() => playRoots(n + 1));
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

  // the circle draws with "ease-out" (quick at first, slowing at the end), so it doesn't
  // reach the four crossings at evenly spaced times. This works out when it does reach a
  // given share of the way round (0.25 = a quarter), as a share of CIRCLE_MS.
  // ease-out is the curve cubic-bezier(0, 0, 0.58, 1); found by narrowing in on the answer.
  function easeOutTimeFor(share) {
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
      setTimeout(() => label.el.classList.add('shown'), easeOutTimeFor(label.angle / 360) * CIRCLE_MS);
    });
  }

  place();
  grid.onRedraw(place);
  if (SKIP_CIRCLE_DRAWING) {
    // axes and circle fully drawn from the start, labels showing
    [pieces[0], pieces[1], pieces[2]].forEach(piece => {
      piece.drawn = true;
      piece.el.style.strokeDashoffset = 0;
    });
    labels.forEach(label => label.el.classList.add('shown'));
    setTimeout(() => playRoots(0), START_DELAY_MS);
  } else setTimeout(() => {
    drawPiece(pieces[0], () =>
      drawPiece(pieces[1], () => {
        drawPiece(pieces[2], () => playRoots(0)); // circle drawn: on to the roots animations
        showLabelsAsCircleDraws();
      }));
  }, START_DELAY_MS);

})(window.homeGrid);
