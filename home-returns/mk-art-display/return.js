// ===== return screen: mk art display =====
// The small art images cycle through the grid, the same way they do on a first visit.
// Listed in arrays/home-returns-array.txt.
// Everything for this screen sits inside this one block, so its names can never clash
// with names in index.html or another screen. "grid" is what index.html hands over
// (see window.homeGrid in index.html), along with timers that stop when this screen's
// turn is over. index.html runs this block afresh at the start of each turn.
window.homeScreen = function (grid, setTimeout, setInterval, requestAnimationFrame) {

  // how long each image shows (1000 = 1 second) -- 667 is the same as the first visit
  const IMAGE_MS = 667;
  // the images: the same list the first visit uses (GRID_IMAGES in index.html),
  // so a new piece only has to be added in one place
  const IMAGES = grid.artImages;

  let index = 0;
  grid.image.src = IMAGES[index];
  grid.image.classList.add('revealed');
  setInterval(() => {
    index = (index + 1) % IMAGES.length;
    grid.image.src = IMAGES[index];
  }, IMAGE_MS);

};
