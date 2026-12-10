// ===== return screen: entangled dots =====
// Grid: colored dots come and go at random grid crossings.
// Blank box: the Seal of Good Practice fades up (no box text).
// Moved here from index.html. Listed in arrays/home-returns-array.txt.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html).
(function (grid) {

  // ----- the blank box below the grid -----
  // the image shown in the box (fades up just after the dots start)
  const BOX_IMAGE = 'home-returns/box-images/Seal_of_Good_Practice.svg';

  // title/size/year below come straight from that piece's row in arrays/Art-Array.txt
  // (ID 16, "(yellow and red, yellow and black)"), typed in here by hand
  const TITLE = '(yellow and red, yellow and black)';
  const SIZE = '45" x 26"';
  const YEAR = '2026';
  // TEMPORARY SWITCH: false = hide the title/year/size under the grid; true = show it
  const SHOW_TITLE = false;

  const BOX_IMAGE_OPACITY = 1;          // see-through amount: 1 = fully solid, 0 = invisible
  const BOX_IMAGE_FADE_DELAY_MS = 500;  // wait after the dots start before the fade up begins (1000 = 1 second)
  const BOX_IMAGE_FADE_MS = 2000;       // how long the fade up takes (1000 = 1 second)

  // ===== grid dots =====
  // grid coordinates: 0,0 = lower-left crossing visible inside the frame.
  // x counts vertical lines to the right, y counts horizontal lines up.
  // Dots appear one at a time at random crossings. Once there are DOT_COUNT of them,
  // each new dot also removes the oldest one.
  const DOT_COUNT = 20;         // how many dots are on the grid at once
  const DOT_INTERVAL_MS = 500;  // time between each new dot (milliseconds; 1000 = 1 second)
  const DOT_FADE_MS = 200;      // how long each dot takes to fade up, and to fade out
  // the dot colors (order set by DOT_COLOR_ORDER below) -- add more by adding to the list
  const DOT_COLORS = [
    '#ffffff',  // white
    '#749e8e',  // menu green (style.css), 20% darker
    '#7d4d5f'   // name-text plum (index.css), 10% lighter
  ];
  // DOT_COLOR_ORDER: 'random' -- each dot picks a color at random (see DOT_MAX_REPEAT), or
  // 'sequence' -- each dot takes the next color in DOT_COLORS, starting over after the last one
  const DOT_COLOR_ORDER = 'sequence';
  const DOT_MAX_REPEAT = 1;     // random only: a color can appear at most this many times in a row
  // dots come in two kinds -- filled, or just a circle outline -- in a fixed pattern (not random).
  // DOT_MOSTLY: which kind most of the dots are, 'filled' or 'outline'.
  // DOT_EVERY: every Nth dot is the OTHER kind. 0 = none (all DOT_MOSTLY), 1 = all the other
  //            kind, 2 = every other one (half), 3 = one in three, 4 = one in four, and so on.
  const DOT_MOSTLY = 'filled';
  const DOT_EVERY = 2;
  const DOT_OUTLINE_PX = 2;      // outline thickness, in pixels
  let dotCount = 0;              // how many dots have been added so far
  let recentDotColors = [];      // colors of the most recent dots, newest last
  let dots = [];                 // each dot on the grid: { gx, gy, el }, oldest first

  // next color in the list (sequence), or a random one that never repeats more than DOT_MAX_REPEAT times in a row
  function pickDotColor() {
    if (DOT_COLOR_ORDER === 'sequence') {
      return DOT_COLORS[dotCount % DOT_COLORS.length]; // dotCount = dots added so far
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

  function addRandomDot() {
    // pick a random crossing that doesn't already have a dot
    const free = [];
    grid.xLines.forEach((_, gx) => grid.yLines.forEach((_, gy) => {
      if (!dots.some(d => d.gx === gx && d.gy === gy)) free.push([gx, gy]);
    }));
    if (!free.length) return;
    const [gx, gy] = free[Math.floor(Math.random() * free.length)];

    // new dot: starts invisible, then fades up
    const el = document.createElement('div');
    el.className = 'grid-dot';
    const color = pickDotColor();
    dotCount++;
    const isNth = DOT_EVERY > 0 && dotCount % DOT_EVERY === 0; // this one is the other kind
    const isOutline = DOT_MOSTLY === 'outline' ? !isNth : isNth;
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
    grid.box.appendChild(el);
    dots.push(dot);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('shown')));

    // over the limit: fade out the oldest dot, then remove it
    if (dots.length > DOT_COUNT) {
      const oldest = dots.shift();
      oldest.el.classList.remove('shown');
      setTimeout(() => oldest.el.remove(), DOT_FADE_MS);
    }
  }

  // ===== start the screen =====
  // dots
  grid.onRedraw(drawDots);
  addRandomDot();
  setInterval(addRandomDot, DOT_INTERVAL_MS);

  // the blank box: the image fades up (see BOX_IMAGE at the top)
  grid.showBoxImage(BOX_IMAGE, BOX_IMAGE_FADE_DELAY_MS, BOX_IMAGE_FADE_MS, BOX_IMAGE_OPACITY);

  // title under the grid
  if (SHOW_TITLE) {
    const gap = ' '.repeat(4);
    grid.showTitle('<span class="piece-name">' + TITLE + '</span><br>' + YEAR + gap + SIZE);
  }

})(window.homeGrid);
