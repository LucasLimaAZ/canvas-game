const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const gravity = 0.6;
const oneSecond = 1000;

let lastTime = 0;
let spawnTimer = 0;
let offsetSpawnTimer = 500;
let secondsCounter = 0;
let highscore = 0;
let gameState = "playing";
let gameMessage = "";
let restartText = "";

const playerImage = new Image();
playerImage.src = "assets/player.png";

const verticalProjectileImage = new Image();
verticalProjectileImage.src = "assets/thwomp.png";

const horizontalProjectileImage = new Image();
horizontalProjectileImage.src = "assets/mushroom.png";

const floorImage = new Image();
floorImage.src = "assets/floor.png";

const skyImage = new Image();
skyImage.src = "assets/sky.jpg";

const player = {
  x: 50,
  y: 400,
  w: 50,
  h: 50,
  vx: 0,
  vy: 0,
  speed: 4,
  facing: 1,
  onGround: false,
  jump: 12,
};

const ground = {
  x: 0,
  y: 450,
  w: 900,
  h: 200,
};

const horizontalProjectile = {
  w: 30,
  h: 30,
  x: canvas.width + 10,
  y: ground.y,
  vx: 0,
  speed: 1000,
};

const verticalProjectile = {
  w: 66,
  h: 70,
  x: -66,
  y: -70,
  vy: 0,
  speed: 500,
};

const screenBorders = {
  left: {
    h: canvas.height,
    w: 2,
    x: 0,
    y: 0,
  },
  right: {
    h: canvas.height,
    w: 2,
    x: canvas.width - 2,
    y: 0,
  },
  top: {
    h: 2,
    w: canvas.width,
    x: 0,
    y: 0,
  },
  bottom: {
    h: 2,
    w: canvas.width,
    x: 0,
    y: canvas.height - 2,
  },
};

const pressedKey = {};
window.addEventListener("keydown", (e) => (pressedKey[e.code] = true));
window.addEventListener("keyup", (e) => (pressedKey[e.code] = false));

const rectsCollide = (a, b) => {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
};

const resetGame = () => {
  gameState = "playing";
  gameMessage = "";
  restartText = "";

  secondsCounter = 0;
  spawnTimer = 0;
  lastTime = performance.now();

  // reset player
  player.x = 50;
  player.y = 400;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;

  // reset horizontalProjectile
  horizontalProjectile.x = canvas.width + horizontalProjectile.w;
  horizontalProjectile.vx = 0;

  // reset verticalProjectile
  verticalProjectile.y = canvas.height + verticalProjectile.h;
  verticalProjectile.vy = 0;
};

const endGame = () => {
  if (secondsCounter > highscore) {
    highscore = secondsCounter;
  }
  gameMessage = "Você perdeu!";
  restartText = "Pressione 'R' para recomeçar";
  gameState = "lose";
};

const update = (delta) => {
  if (gameState !== "playing") {
    if (pressedKey["KeyR"]) {
      resetGame();
      pressedKey["KeyR"] = false;
    }
    return;
  }

  player.h = 50;
  player.w = 50;

  // spawn projectiles
  spawnTimer += delta;
  offsetSpawnTimer += delta;

  if (offsetSpawnTimer >= oneSecond) {
    let randomWidth = Math.floor(Math.random() * canvas.width);
    verticalProjectile.x = randomWidth;
    verticalProjectile.y = -70;
    verticalProjectile.vy = verticalProjectile.speed;

    offsetSpawnTimer -= oneSecond;
  }

  if (spawnTimer >= oneSecond) {
    secondsCounter++;

    let randomHeight = ground.y - 20 - Math.floor(Math.random() * 100);
    horizontalProjectile.x = canvas.width;
    horizontalProjectile.y = randomHeight;
    horizontalProjectile.vx = -horizontalProjectile.speed;

    spawnTimer -= oneSecond;
  }

  // controls
  if (pressedKey["ArrowLeft"]) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (pressedKey["ArrowRight"]) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx = 0;
  }

  if (pressedKey["ArrowDown"]) {
    player.w = 80;
    player.h = 15;
  }

  if ((pressedKey["Space"] || pressedKey["ArrowUp"]) && player.onGround) {
    player.vy = -player.jump;
    player.onGround = false;
  }

  horizontalProjectile.x += horizontalProjectile.vx * (delta / 1000);
  verticalProjectile.y += verticalProjectile.vy * (delta / 1000);
  player.vy += gravity;
  player.x += player.vx;
  player.y += player.vy;

  // collisions
  if (rectsCollide(player, ground)) {
    player.vy = 0;
    player.y = ground.y - player.h;
    player.onGround = true;
  }

  if (rectsCollide(player, screenBorders.left)) {
    player.vx = 0;
    player.x = screenBorders.left.x + screenBorders.left.w;
  }

  if (rectsCollide(player, screenBorders.right)) {
    player.vx = 0;
    player.x = screenBorders.right.x - player.w;
  }

  if (
    rectsCollide(player, horizontalProjectile) ||
    rectsCollide(player, verticalProjectile)
  ) {
    endGame();
  }
};

const draw = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // sky
  ctx.drawImage(skyImage, 0, 0, canvas.width, canvas.height);

  // text background
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(15, 8, 370, 30);

  // floor
  ctx.drawImage(floorImage, ground.x, ground.y, ground.w, ground.h);

  // text
  ctx.fillStyle = "yellow";
  ctx.font = "20px sans-serif";
  ctx.fillText(
    `Pontuação: ${secondsCounter} | Melhor pontuação: ${highscore}`,
    20,
    30,
  );

  ctx.fillStyle = "white";
  ctx.font = "36px sans-serif";
  ctx.fillText(gameMessage, 350, 240);

  ctx.fillStyle = "white";
  ctx.font = "20px sans-serif";
  ctx.fillText(restartText, 320, 550);

  // player
  ctx.drawImage(playerImage, player.x, player.y, player.w, player.h);

  // horizontalProjectile
  ctx.drawImage(
    horizontalProjectileImage,
    horizontalProjectile.x,
    horizontalProjectile.y,
    horizontalProjectile.w,
    horizontalProjectile.h,
  );

  // verticalProjectile
  ctx.drawImage(
    verticalProjectileImage,
    verticalProjectile.x,
    verticalProjectile.y,
    verticalProjectile.w,
    verticalProjectile.h,
  );

  // screen borders
  ctx.fillStyle = "black";
  ctx.fillRect(
    screenBorders.left.x,
    screenBorders.left.y,
    screenBorders.left.w,
    screenBorders.left.h,
  );

  ctx.fillStyle = "black";
  ctx.fillRect(
    screenBorders.right.x,
    screenBorders.right.y,
    screenBorders.right.w,
    screenBorders.right.h,
  );

  ctx.fillStyle = "black";
  ctx.fillRect(
    screenBorders.top.x,
    screenBorders.top.y,
    screenBorders.top.w,
    screenBorders.top.h,
  );

  ctx.fillStyle = "black";
  ctx.fillRect(
    screenBorders.bottom.x,
    screenBorders.bottom.y,
    screenBorders.bottom.w,
    screenBorders.bottom.h,
  );
};

const loop = (time) => {
  const delta = time - lastTime;
  lastTime = time;
  update(delta);
  draw();
  requestAnimationFrame(loop);
};

requestAnimationFrame(loop);
