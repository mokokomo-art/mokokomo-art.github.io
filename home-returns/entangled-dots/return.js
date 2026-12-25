// ===== return screen: entangled dots =====
// Grid: colored dots come and go in pairs at random grid crossings.
// Moved here from index.html. Listed in arrays/home-returns-array.txt.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html), along with timers that stop when this screen's
// turn is over. index.html runs this block afresh at the start of each turn.
window.homeScreen = function (grid, setTimeout, setInterval, requestAnimationFrame) {

  // ----- the title line under the grid -----
  // plain text, the same font and sizes as roots of unity's title (this folder's return.css)
  const TITLE_TEXT = '&nbsp;'; // blank (an empty space, so the box below keeps its place)
  // it fades up as soon as the first pair of dots has faded in (DOT_FADE_MS), over TITLE_FADE_MS
  const TITLE_FADE_MS = 1000; // how long the fade up takes (1000 = 1 second)

  // ===== grid dots =====
  // grid coordinates: 0,0 = lower-left crossing visible inside the frame.
  // x counts vertical lines to the right, y counts horizontal lines up.
  // Dots appear in pairs, both at the same moment, each at its own random crossing.
  // The two dots of a pair are the same color: one filled, one just a circle outline.
  // Each new pair waits until the last pair's splashes have finished (see SPLASH_ below).
  // Once there are DOT_COUNT dots, each new pair also removes the oldest pair.
  const DOT_COUNT = 2;          // how many dots are on the grid at once (2 = one pair; the old pair fades out as the new one comes on)
  const DOT_FADE_MS = 200;      // how long each dot takes to fade up, and to fade out
  // the dot colors (order set by DOT_COLOR_ORDER below) -- add more by adding to the list
  const DOT_COLORS = [
    '#ffffff',  // white
    '#577767',  // halfway between menu green 20% darker (#749e8e) and the roots of unity green (#3a4f3f)
    '#7d4d5f'   // name-text plum (index.css), 10% lighter
  ];
  // DOT_COLOR_ORDER: 'random' -- each pair picks a color at random (see DOT_MAX_REPEAT), or
  // 'sequence' -- each pair takes the next color in DOT_COLORS, starting over after the last one
  const DOT_COLOR_ORDER = 'sequence';
  const DOT_MAX_REPEAT = 1;     // random only: a color can appear at most this many pairs in a row
  const DOT_OUTLINE_PX = 2;     // outline thickness, in pixels
  // ----- splash: a circle behind each new dot, like a raindrop hitting a puddle -----
  // It appears with the dot, at the dot's size, grows to SPLASH_GROW times the dot's size,
  // then shrinks back down behind the dot. The next pair waits until both splashes have
  // finished, plus SPLASH_PAUSE_MS.
  const SPLASH_GROW = 4;           // how big it gets: 2 = twice the dot's size
  const SPLASH_GROW_MS = 600;      // how long the growing takes (1000 = 1 second)
  const SPLASH_SHRINK_MS = 800;    // how long the shrinking back takes
  const SPLASH_OPACITY = 0.2;      // how faint: 1 = solid, 0 = invisible
  const SPLASH_PAUSE_MS = 0;       // extra wait after the splash, before the next pair
  // ----- a beat at each end (1000 = 1 second) -----
  const WAIT_BEFORE_FIRST_MS = 250; // just the grid, this long before the first pair (counted from the end of the cross dissolve)
  const WAIT_AFTER_LAST_MS = 250;   // the last pair stays still this long after its splashes finish, before the next dissolve
  let pairCount = 0;            // how many pairs have been added so far
  let recentDotColors = [];     // colors of the most recent pairs, newest last
  let dots = [];                // each dot on the grid: { gx, gy, el }, oldest first

  // next color in the list (sequence), or a random one that never repeats more than DOT_MAX_REPEAT times in a row
  function pickDotColor() {
    if (DOT_COLOR_ORDER === 'sequence') {
      return DOT_COLORS[pairCount % DOT_COLORS.length]; // pairCount = pairs added so far
    }
    const recent = recentDotColors.slice(-DOT_MAX_REPEAT);
    const maxedOut = recent.length === DOT_MAX_REPEAT && recent.every(c => c === recent[0]) ? recent[0] : null;
    const choices = DOT_COLORS.filter(c => c !== maxedOut);
    const color = choices[Math.floor(Math.random() * choices.length)];
    recentDotColors.push(color);
    recentDotColors = recentDotColors.slice(-DOT_MAX_REPEAT);
    return color;
  }

  // sets a dot's size and position from its grid coordinates
  function placeDot(dot) {
    const el = dot.el;
    const x = grid.xLines[dot.gx], y = grid.yLines[dot.gy];
    const onGrid = x !== undefined && y !== undefined;
    el.style.display = onGrid ? '' : 'none'; // hidden if a resize left its column off the grid
    if (!onGrid) return;
    const dotSize = Math.round(grid.spacing / 2); // 1/2 of the distance between grid lines
    el.style.width = dotSize + 'px';
    el.style.height = dotSize + 'px';
    // lines are 1px wide, so a line's center is its position + 0.5
    el.style.left = (x + 0.5 - dotSize / 2) + 'px';
    el.style.top = (y + 0.5 - dotSize / 2) + 'px';
  }

  // after the grid lines are rebuilt: move every dot to its new spot,
  // and put the dots back on top of the new lines
  function drawDots() {
    dots.forEach(dot => { placeDot(dot); grid.box.appendChild(dot.el); });
  }

  // a random crossing that doesn't already have a dot (or null if the grid is full)
  function pickFreeCrossing() {
    const free = [];
    grid.xLines.forEach((_, gx) => grid.yLines.forEach((_, gy) => {
      if (!dots.some(d => d.gx === gx && d.gy === gy)) free.push([gx, gy]);
    }));
    if (!free.length) return null;
    return free[Math.floor(Math.random() * free.length)];
  }

  // one new dot at a free crossing: starts invisible, then fades up
  function addDot(color, isOutline) {
    const spot = pickFreeCrossing();
    if (!spot) return;
    const [gx, gy] = spot;
    const el = document.createElement('div');
    el.className = 'grid-dot';
    if (isOutline) {
      // outline: see-through middle, colored ring -- same overall size as a filled dot
      el.style.background = 'transparent';
      el.style.border = `${DOT_OUTLINE_PX}px solid ${color}`;
      el.style.boxSizing = 'border-box';
    } else {
      el.style.background = color;
    }
    el.style.transition = `opacity ${DOT_FADE_MS}ms ease`;
    const dot = { gx, gy, el };
    placeDot(dot);
    addSplash(dot, color);
    grid.box.appendChild(el);
    dots.push(dot);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('shown')));
  }

  // the splash circle behind a new dot (see SPLASH_ settings at the top): starts at the
  // dot's size, grows to SPLASH_GROW times it, then shrinks back to the dot's size and is removed
  function addSplash(dot, color) {
    const x = grid.xLines[dot.gx], y = grid.yLines[dot.gy];
    if (x === undefined || y === undefined) return;
    const size = Math.round(grid.spacing / 2) * SPLASH_GROW; // its full size
    const splash = document.createElement('div');
    splash.className = 'grid-splash';
    splash.style.width = size + 'px';
    splash.style.height = size + 'px';
    splash.style.left = (x + 0.5 - size / 2) + 'px';
    splash.style.top = (y + 0.5 - size / 2) + 'px';
    splash.style.background = color;
    splash.style.opacity = SPLASH_OPACITY;
    splash.style.transform = `scale(${1 / SPLASH_GROW})`; // starts the same size as the dot
    grid.box.appendChild(splash);
    // grow
    requestAnimationFrame(() => requestAnimationFrame(() => {
      splash.style.transition = `transform ${SPLASH_GROW_MS}ms ease-out`;
      splash.style.transform = 'scale(1)';
    }));
    // then shrink back down behind the dot, then remove
    setTimeout(() => {
      splash.style.transition = `transform ${SPLASH_SHRINK_MS}ms ease-in`;
      splash.style.transform = `scale(${1 / SPLASH_GROW})`;
      setTimeout(() => splash.remove(), SPLASH_SHRINK_MS);
    }, SPLASH_GROW_MS);
  }

  // a new pair: same color, one filled and one outline, both appearing at the same moment
  function addDotPair() {
    const color = pickDotColor();
    pairCount++;
    addDot(color, false); // filled
    addDot(color, true);  // outline

    // over the limit: fade out the oldest pair (its two dots together), then remove them
    while (dots.length > DOT_COUNT) {
      const oldest = dots.splice(0, 2);
      oldest.forEach(d => d.el.classList.remove('shown'));
      setTimeout(() => oldest.forEach(d => d.el.remove()), DOT_FADE_MS);
    }
  }

  // ===== start the screen =====
  // dots
  grid.onRedraw(drawDots);
  // each pair, then wait for its splashes to finish (plus SPLASH_PAUSE_MS), then the next pair
  // -- until this turn's number of pairs is reached (the Cycles column in
  // arrays/home-returns-array.txt); then the last pair stays while the screen fades out
  function nextPair() {
    addDotPair();
    setTimeout(() => { if (!grid.cycleDone(WAIT_AFTER_LAST_MS)) nextPair(); },
               SPLASH_GROW_MS + SPLASH_SHRINK_MS + SPLASH_PAUSE_MS);
  }
  // (the first screen to play has no dissolve before it, so only the beat is waited)
  const startMs = (grid.firstTurn ? 0 : grid.dissolveMs) + WAIT_BEFORE_FIRST_MS;
  setTimeout(nextPair, startMs);

  // title under the grid: in place now, invisible; fades up once the first pair is in
  grid.showTitle(TITLE_TEXT);
  setTimeout(() => grid.fadeUpTitle(TITLE_FADE_MS), startMs + DOT_FADE_MS);

};
