const spiel = document.getElementById("spiel");
const spieler = document.getElementById("spieler");
const punkteEl = document.getElementById("punkte");
const lebenEl = document.getElementById("leben");
const levelEl = document.getElementById("level");
const comboEl = document.getElementById("combo");
const highscoreEl = document.getElementById("highscore");
const startScreen = document.getElementById("start");
const endeScreen = document.getElementById("ende");
const endeTitel = document.getElementById("endeTitel");
const endpunkte = document.getElementById("endpunkte");
const endhighscore = document.getElementById("endhighscore");
const leisteInnen = document.getElementById("leisteInnen");

let x = 356;
let y = 395;
let punkte = 0;
let leben = 3;
let level = 1;
let combo = 0;
let schild = false;
let laeuft = false;
let pause = false;
let zeit = 60;
let maxZeit = 60;
let objekte = [];
let spawnTimer;
let gameTimer;
let highscore = Number(localStorage.getItem("sternenjagdUltraHighscore") || 0);
let tasten = {};
let ziehen = false;

highscoreEl.textContent = highscore;

function startSpiel() {
  startScreen.style.display = "none";
  endeScreen.style.display = "none";
  laeuft = true;
  pause = false;

  spawnTimer = setInterval(spawneObjekt, 650);
  gameTimer = setInterval(() => {
    if (!laeuft || pause) return;

    zeit--;
    leisteInnen.style.width = (zeit / maxZeit * 100) + "%";

    if (zeit <= 0) {
      spielBeenden("Zeit vorbei!");
    }
  }, 1000);

  for (let i = 0; i < 4; i++) {
    spawneObjekt();
  }
}

function spawneObjekt() {
  if (!laeuft || pause) return;

  const el = document.createElement("div");
  el.className = "objekt";

  const r = Math.random();
  let typ = "stern";

  if (r < 0.16) typ = "bombe";
  else if (r < 0.28) typ = "gold";
  else if (r < 0.36) typ = "herz";
  else if (r < 0.43) typ = "schild";

  el.dataset.typ = typ;

  el.textContent =
    typ === "stern" ? "⭐" :
    typ === "gold" ? "🌟" :
    typ === "herz" ? "❤️" :
    typ === "schild" ? "🛡️" : "💣";

  const startX = Math.random() * (spiel.clientWidth - 44);
  el.style.left = startX + "px";
  el.style.top = "-55px";
  spiel.appendChild(el);

  objekte.push({
    el,
    x: startX,
    y: -55,
    speed: 2.1 + level * 0.35 + Math.random() * 1.5,
    drift: typ === "bombe" ? (Math.random() * 2 - 1) * 1.8 : 0
  });
}

function loop() {
  if (laeuft && !pause) {
    bewegenMitTasten();
    bewegeObjekte();
    pruefeTreffer();
  }

  requestAnimationFrame(loop);
}

function bewegenMitTasten() {
  const speed = 5.8;

  if (tasten["arrowleft"] || tasten["a"]) x -= speed;
  if (tasten["arrowright"] || tasten["d"]) x += speed;
  if (tasten["arrowup"] || tasten["w"]) y -= speed;
  if (tasten["arrowdown"] || tasten["s"]) y += speed;

  begrenzen();
  zeichneSpieler();
}

function bewegeObjekte() {
  for (let i = objekte.length - 1; i >= 0; i--) {
    const o = objekte[i];
    o.y += o.speed;
    o.x += o.drift;

    if (o.x < 0 || o.x > spiel.clientWidth - 44) {
      o.drift *= -1;
    }

    o.el.style.top = o.y + "px";
    o.el.style.left = o.x + "px";

    if (o.y > spiel.clientHeight + 60) {
      if (o.el.dataset.typ === "stern" || o.el.dataset.typ === "gold") {
        combo = 0;
        comboEl.textContent = combo;
      }

      o.el.remove();
      objekte.splice(i, 1);
    }
  }
}

function pruefeTreffer() {
  for (let i = objekte.length - 1; i >= 0; i--) {
    if (beruehrt(spieler, objekte[i].el)) {
      einsammeln(objekte[i], i);
    }
  }
}

function einsammeln(o, index) {
  const typ = o.el.dataset.typ;
  let text = "";

  if (typ === "stern") {
    combo++;
    const bonus = 1 + Math.floor(combo / 5);
    punkte += bonus;
    text = "+" + bonus;
  }

  if (typ === "gold") {
    combo++;
    const bonus = 4 + Math.floor(combo / 4);
    punkte += bonus;
    text = "+" + bonus;
  }

  if (typ === "herz") {
    leben = Math.min(5, leben + 1);
    text = "+Leben";
  }

  if (typ === "schild") {
    schild = true;
    spieler.classList.add("schild");
    text = "Schild";
  }

  if (typ === "bombe") {
    combo = 0;

    if (schild) {
      schild = false;
      spieler.classList.remove("schild");
      text = "Blockiert";
    } else {
      leben--;
      text = "-Leben";
    }
  }

  popText(text, o.el);
  o.el.remove();
  objekte.splice(index, 1);

  level = 1 + Math.floor(punkte / 15);
  updateAnzeige();

  if (leben <= 0) {
    spielBeenden("Keine Leben mehr!");
  }
}

function updateAnzeige() {
  punkteEl.textContent = punkte;
  lebenEl.textContent = leben;
  levelEl.textContent = level;
  comboEl.textContent = combo;
}

function popText(text, ziel) {
  const p = document.createElement("div");
  p.className = "textpop";
  p.textContent = text;

  const a = ziel.getBoundingClientRect();
  const b = spiel.getBoundingClientRect();

  p.style.left = (a.left - b.left) + "px";
  p.style.top = (a.top - b.top) + "px";

  spiel.appendChild(p);
  setTimeout(() => p.remove(), 700);
}

function beruehrt(a, b) {
  const A = a.getBoundingClientRect();
  const B = b.getBoundingClientRect();

  return (
    A.left < B.right &&
    A.right > B.left &&
    A.top < B.bottom &&
    A.bottom > B.top
  );
}

function begrenzen() {
  if (x < 0) x = 0;
  if (y < 0) y = 0;
  if (x > spiel.clientWidth - 48) x = spiel.clientWidth - 48;
  if (y > spiel.clientHeight - 48) y = spiel.clientHeight - 48;
}

function zeichneSpieler() {
  spieler.style.left = x + "px";
  spieler.style.top = y + "px";
}

document.addEventListener("keydown", (e) => {
  tasten[e.key.toLowerCase()] = true;

  if (e.key === " ") {
    pauseWeiter();
  }
});

document.addEventListener("keyup", (e) => {
  tasten[e.key.toLowerCase()] = false;
});

function buttonSteuerung(id, taste) {
  const btn = document.getElementById(id);

  const start = (e) => {
    e.preventDefault();
    tasten[taste] = true;
  };

  const stop = (e) => {
    e.preventDefault();
    tasten[taste] = false;
  };

  btn.addEventListener("mousedown", start);
  btn.addEventListener("mouseup", stop);
  btn.addEventListener("mouseleave", stop);
  btn.addEventListener("touchstart", start);
  btn.addEventListener("touchend", stop);
  btn.addEventListener("touchcancel", stop);
}

buttonSteuerung("links", "arrowleft");
buttonSteuerung("rechts", "arrowright");
buttonSteuerung("hoch", "arrowup");
buttonSteuerung("runter", "arrowdown");

spiel.addEventListener("pointerdown", (e) => {
  if (!laeuft || pause) return;

  ziehen = true;
  bewegeZuPointer(e);
});

spiel.addEventListener("pointermove", (e) => {
  if (!ziehen || !laeuft || pause) return;

  bewegeZuPointer(e);
});

document.addEventListener("pointerup", () => {
  ziehen = false;
});

function bewegeZuPointer(e) {
  const box = spiel.getBoundingClientRect();

  x = e.clientX - box.left - 24;
  y = e.clientY - box.top - 24;

  begrenzen();
  zeichneSpieler();
}

function pauseWeiter() {
  if (!laeuft) return;

  pause = !pause;

  if (pause) {
    endeTitel.textContent = "Pause";
    endpunkte.textContent = punkte;
    endhighscore.textContent = highscore;
    endeScreen.style.display = "flex";
  } else {
    endeScreen.style.display = "none";
  }
}

function spielBeenden(titel) {
  laeuft = false;
  clearInterval(spawnTimer);
  clearInterval(gameTimer);

  objekte.forEach((o) => o.el.remove());
  objekte = [];

  if (punkte > highscore) {
    highscore = punkte;
    localStorage.setItem("sternenjagdUltraHighscore", highscore);
  }

  highscoreEl.textContent = highscore;
  endeTitel.textContent = titel;
  endpunkte.textContent = punkte;
  endhighscore.textContent = highscore;
  endeScreen.style.display = "flex";
}

function neuStarten() {
  clearInterval(spawnTimer);
  clearInterval(gameTimer);

  objekte.forEach((o) => o.el.remove());
  objekte = [];

  x = 356;
  y = 395;
  punkte = 0;
  leben = 3;
  level = 1;
  combo = 0;
  zeit = maxZeit;
  schild = false;

  spieler.classList.remove("schild");
  leisteInnen.style.width = "100%";

  for (const k in tasten) {
    tasten[k] = false;
  }

  zeichneSpieler();
  updateAnzeige();
  startSpiel();
}

loop();
