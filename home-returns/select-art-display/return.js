// ===== return screen: select art display =====
// Grid: one piece of art, shown still in the middle of the grid (no dots), with its
//       name on a title line under the grid.
// Rebuilt from the first return-visit screen (git commit 108b257), showing only the
// first line of its title (the piece's name), not the year and size.
// Listed in arrays/home-returns-array.txt.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html), along with timers that stop when this screen's
// turn is over. index.html runs this block afresh at the start of each turn.
window.homeScreen = function (grid, setTimeout, setInterval, requestAnimationFrame) {

  // ----- the grid -----
  // the piece shown in the grid (ID 16 in arrays/Art-Array.txt), and the words on the title line
  const IMAGE = 'images/images-small/(yellow-red, yellow-black)-small.webp';
  const TITLE = 'most recent work'; // shown in italics on the title line (the piece is ID 16, "(yellow and red, yellow and black)")
  // the art appears at once (no fade), so the title fades up straight away, over TITLE_FADE_MS
  const TITLE_FADE_MS = 1000; // how long the fade up takes (1000 = 1 second)

  // ===== start the screen =====
  grid.image.src = IMAGE;
  grid.image.classList.add('revealed');
  grid.showTitle('<span class="piece-name">' + TITLE + '</span>');
  grid.fadeUpTitle(TITLE_FADE_MS);

};
