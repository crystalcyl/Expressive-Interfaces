
const scenes = [...document.querySelectorAll(".scene")];
const navDots = [...document.querySelectorAll(".nav-dot")];
const selected = new Set();
const canvas = document.getElementById("collageCanvas");

const fragmentInfo = {
  dreamer: {
    label: "THE DREAMER",
    symbol: "☁",
    thought: "imagines what could be",
    colour: "#8fc9ff"
  },

  maker: {
    label: "THE MAKER",
    symbol: "✂",
    thought: "turns ideas into things",
    colour: "#ffd75e"
  },

  observer: {
    label: "THE OBSERVER",
    symbol: "◎",
    thought: "notices the little details",
    colour: "#ff7eb6"
  },

  dancer: {
    label: "THE DANCER",
    symbol: "♫",
    thought: "thinks in movement",
    colour: "#c8adff"
  },

  questioner: {
    label: "THE QUESTIONER",
    symbol: "?",
    thought: "is never done wondering",
    colour: "#b8e6a1"
  },

  wildcard: {
    label: "THE WILDCARD",
    symbol: "✳",
    thought: "makes room for surprise",
    colour: "#ffad8a"
  }
};

let currentScene = 0;
let toastTimer;
let currentPalette = [];
let photoCount = 0;


/* --------------------------------
   SCENE NAVIGATION
-------------------------------- */

function goToScene(index) {
  if (index < 0 || index >= scenes.length) return;

  currentScene = index;

  scenes.forEach((scene, i) => {
    const active = i === index;

    scene.hidden = !active;
    scene.classList.toggle("active", active);
    scene.setAttribute("aria-hidden", String(!active));
  });

  navDots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);

    if (i === index) {
      dot.setAttribute("aria-current", "step");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  if (index === 2 && selected.size &&
      !canvas.querySelector(".drag-piece")) {
    buildCanvas();
  }

  if (index === 3 && selected.size) {
    createMirror();
  }
}


/* Navigation buttons */

document.querySelectorAll("[data-go]").forEach(el => {
  el.addEventListener("click", event => {
    event.preventDefault();
    goToScene(Number(el.dataset.go));
  });
});


/* --------------------------------
   TOAST MESSAGES
-------------------------------- */

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2100);
}

function setApiStatus(message) {
  document.getElementById("apiStatus").textContent = message;
}


/* --------------------------------
   SCENE 1 — INTRODUCTION
-------------------------------- */

document.getElementById("startButton")
  .addEventListener("click", () => {
    goToScene(1);
  });


/* --------------------------------
   SCENE 2 — SELECT IDENTITY FRAGMENTS
-------------------------------- */

document.querySelectorAll(".fragment").forEach(button => {

  button.addEventListener("click", () => {

    const key = button.dataset.fragment;

    if (selected.has(key)) {
      selected.delete(key);
    } else {
      selected.add(key);
    }

    button.classList.toggle("selected", selected.has(key));

    updateSelectionStatus();
  });

});


function updateSelectionStatus() {

  const count = selected.size;

  document.getElementById("selectionCount").textContent = count;

  document.getElementById("selectionHint").textContent =
    count === 0
      ? "pick at least one"
      : count === 1
      ? "one piece of the puzzle"
      : "your mix is taking shape";

  document.getElementById("toCanvas").disabled = count === 0;
}


document.getElementById("toCanvas")
  .addEventListener("click", () => {

    if (!selected.size) {
      return showToast("Choose at least one piece first.");
    }

    buildCanvas();
    goToScene(2);
  });


/* --------------------------------
   SCENE 3 — BUILD COLLAGE
-------------------------------- */

function buildCanvas() {

  canvas.querySelectorAll(".drag-piece").forEach(el => {
    el.remove();
  });

  const keys = [...selected];

  keys.forEach((key, i) => {

    const info = fragmentInfo[key];

    const piece = document.createElement("div");

    piece.className = "drag-piece";
    piece.dataset.key = key;
    piece.style.background = info.colour;

    const col = i % 3;
    const row = Math.floor(i / 3);

    piece.style.left = `${8 + col * 29}%`;
    piece.style.top = `${17 + row * 34}%`;

    piece.style.rotate =
      `${Math.round(Math.random() * 18 - 9)}deg`;

    const symbol = document.createElement("span");
    symbol.className = "piece-symbol";
    symbol.textContent = info.symbol;

    piece.append(
      symbol,
      document.createTextNode(info.label)
    );

    makeDraggable(piece);

    canvas.appendChild(piece);
  });
}


/* --------------------------------
   DRAG AND DROP FUNCTIONALITY
-------------------------------- */

function makeDraggable(piece) {

  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  piece.addEventListener("pointerdown", event => {

    event.preventDefault();

    piece.setPointerCapture(event.pointerId);

    const parent = canvas.getBoundingClientRect();
    const rect = piece.getBoundingClientRect();

    startX = event.clientX;
    startY = event.clientY;

    originX = rect.left - parent.left;
    originY = rect.top - parent.top;

    piece.style.zIndex = String(Date.now());
  });


  piece.addEventListener("pointermove", event => {

    if (!piece.hasPointerCapture(event.pointerId)) return;

    const bounds = canvas.getBoundingClientRect();

    const maxX = Math.max(
      0,
      bounds.width - piece.offsetWidth
    );

    const maxY = Math.max(
      0,
      bounds.height - piece.offsetHeight
    );

    const x = Math.max(
      0,
      Math.min(
        maxX,
        originX + event.clientX - startX
      )
    );

    const y = Math.max(
      0,
      Math.min(
        maxY,
        originY + event.clientY - startY
      )
    );

    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
  });


  const finish = event => {

    if (piece.hasPointerCapture(event.pointerId)) {
      piece.releasePointerCapture(event.pointerId);
    }

  };

  piece.addEventListener("pointerup", finish);
  piece.addEventListener("pointercancel", finish);
}


/* Scatter collage pieces */

function scatterPieces() {

  canvas.querySelectorAll(".drag-piece").forEach(piece => {

    const maxX = Math.max(
      0,
      canvas.clientWidth - piece.offsetWidth
    );

    const maxY = Math.max(
      0,
      canvas.clientHeight - piece.offsetHeight
    );

    piece.style.left = `${Math.random() * maxX}px`;
    piece.style.top = `${Math.random() * maxY}px`;

    piece.style.rotate =
      `${Math.round(Math.random() * 30 - 15)}deg`;
  });

  showToast("A new arrangement. Same ingredients.");
}


document.getElementById("scatterButton")
  .addEventListener("click", scatterPieces);


document.getElementById("resetCanvas")
  .addEventListener("click", () => {

    buildCanvas();
    showToast("Back to the first arrangement.");

  });


/* =================================
   API 1 — DUMMYJSON RANDOM QUOTES
================================= */

async function fetchRandomQuote() {

  const quoteEl = document.getElementById("apiQuote");
  const authorEl = document.getElementById("apiAuthor");
  const button = document.getElementById("getQuoteButton");

  button.disabled = true;

  quoteEl.textContent = "Finding a little inspiration...";
  authorEl.textContent = "";

  try {

    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error(`Quote API returned ${response.status}`);
    }

    const data = await response.json();

    quoteEl.textContent = `“${data.quote}”`;
    authorEl.textContent = `— ${data.author}`;

  } catch (error) {

    quoteEl.textContent =
      "Sometimes the best thought is your own.";

    authorEl.textContent = "Your reflection";

    console.error("DummyJSON quote error:", error);

  } finally {

    button.disabled = false;

  }
}


document.getElementById("getQuoteButton")
  .addEventListener("click", fetchRandomQuote);


/* =================================
   API 2 — LOREM PICSUM PHOTOGRAPHS
================================= */

async function addRandomPhoto() {

  const button = document.getElementById("addPhotoButton");

  button.disabled = true;

  setApiStatus("Finding a photo for your collage...");

  photoCount += 1;

  // A changing seed makes each requested image distinct.
  const seed = `identity-pieces-${Date.now()}-${photoCount}`;

  const imageUrl =
    `https://picsum.photos/seed/${encodeURIComponent(seed)}/360/260`;

  const piece = document.createElement("div");

  piece.className = "drag-piece photo-piece";

  piece.style.left = `${10 + Math.random() * 65}%`;
  piece.style.top = `${12 + Math.random() * 65}%`;

  piece.style.rotate =
    `${Math.round(Math.random() * 16 - 8)}deg`;

  piece.style.zIndex = String(Date.now());

  const img = document.createElement("img");

  img.src = imageUrl;
  img.alt = "Random photograph added to your identity collage";
  img.loading = "lazy";

  const caption = document.createElement("span");

  caption.textContent = "FOUND FRAGMENT ✳";


  img.addEventListener("load", () => {

    setApiStatus("A new photograph has joined your collage.");
    button.disabled = false;

  }, { once: true });


  img.addEventListener("error", () => {

    piece.remove();

    setApiStatus("The photo service couldn't load. Try again.");
    button.disabled = false;

  }, { once: true });


  piece.append(img, caption);

  makeDraggable(piece);

  canvas.appendChild(piece);
}


document.getElementById("addPhotoButton")
  .addEventListener("click", addRandomPhoto);


/* =================================
   API 3 — THE COLOR API
   GENERATE AND APPLY COLOUR PALETTES
================================= */

const paletteSeeds = [
  "F6A6C1",
  "8FC9FF",
  "FFD75E",
  "B8E6A1",
  "C8ADFF",
  "FFAD8A"
];


async function generatePalette() {

  const button = document.getElementById("paletteButton");
  const swatches = document.getElementById("paletteSwatches");

  button.disabled = true;

  setApiStatus("Mixing a new colour story...");

  const seed =
    paletteSeeds[Math.floor(Math.random() * paletteSeeds.length)];

  const url =
    `https://www.thecolorapi.com/scheme?hex=${seed}&mode=analogic&count=5&format=json`;

  try {

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Color API returned ${response.status}`);
    }

    const data = await response.json();

    currentPalette = data.colors.map(item => item.hex.value);

    swatches.replaceChildren();

    currentPalette.forEach((hex, index) => {

      const swatch = document.createElement("button");

      swatch.type = "button";
      swatch.className = "swatch";

      swatch.style.backgroundColor = hex;
      swatch.title = `Apply ${hex} to the collage`;

      swatch.setAttribute(
        "aria-label",
        `Apply colour ${hex}`
      );

      swatch.addEventListener("click", () => {
        applyPaletteColour(hex, index);
      });

      swatches.appendChild(swatch);

    });


    // Apply generated colours to the collage fragments.
    const pieces = [
      ...canvas.querySelectorAll(".drag-piece:not(.photo-piece)")
    ];

    pieces.forEach((piece, index) => {

      piece.style.backgroundColor =
        currentPalette[index % currentPalette.length];

    });

    setApiStatus(
      "Palette generated and applied. Tap a swatch to recolour all pieces."
    );

    showToast("A new colour story for your collage.");

  } catch (error) {

    setApiStatus("The colour service couldn't respond. Try again.");

    console.error("The Color API error:", error);

  } finally {

    button.disabled = false;

  }
}


function applyPaletteColour(hex, index) {

  const pieces = [
    ...canvas.querySelectorAll(".drag-piece:not(.photo-piece)")
  ];

  pieces.forEach((piece, i) => {

    piece.style.backgroundColor =
      currentPalette[(i + index) % currentPalette.length];

  });

  canvas.style.backgroundColor = `${hex}18`;

  showToast(`Palette shifted around ${hex}.`);
}


document.getElementById("paletteButton")
  .addEventListener("click", generatePalette);


/* --------------------------------
   SCENE 4 — REFLECTION
-------------------------------- */

document.getElementById("toMirror")
  .addEventListener("click", () => {

    if (!selected.size) {
      return showToast("Choose some pieces first.");
    }

    createMirror();

    goToScene(3);

    fetchRandomQuote();
  });


function createMirror() {

  const container = document.getElementById("mirrorPieces");

  container.replaceChildren();

  const positions = [
    [8, 14],
    [53, 5],
    [67, 39],
    [34, 56],
    [3, 61],
    [42, 28]
  ];

  [...selected].forEach((key, i) => {

    const info = fragmentInfo[key];

    const piece = document.createElement("div");

    piece.className = "mirror-piece";
    piece.style.background = info.colour;

    piece.style.left = `${positions[i][0]}%`;
    piece.style.top = `${positions[i][1]}%`;

    piece.style.rotate =
      `${Math.round(Math.random() * 18 - 9)}deg`;

    const symbol = document.createElement("span");

    symbol.textContent = info.symbol;

    piece.append(
      symbol,
      document.createTextNode(info.label)
    );

    container.appendChild(piece);

  });


  // Generate reflection text from the selected identity fragments.
  const thoughts = [...selected].map(
    key => fragmentInfo[key].thought
  );

  const quote = thoughts.length === 1
    ? `“${thoughts[0]}. And that's enough for today.”`
    : `“You ${thoughts.slice(0, -1).join(", ")} and ${thoughts.at(-1)}. You don't have to choose just one.”`;

  document.getElementById("mirrorQuote").textContent = quote;

  document.getElementById("finalMantra").textContent =
    `${selected.size} pieces. No single definition. Entirely yourself.`;
}


/* Move to final scene */

document.getElementById("toFinal")
  .addEventListener("click", () => {
    goToScene(4);
  });


/* --------------------------------
   SHUFFLE BUTTON
-------------------------------- */

document.getElementById("shuffleTop")
  .addEventListener("click", () => {

    if (currentScene === 0) {
      return goToScene(1);
    }

    if (currentScene === 1) {

      const buttons = [
        ...document.querySelectorAll(".fragment")
      ];

      selected.clear();

      const chosen = buttons.filter(
        () => Math.random() > .48
      );

      if (!chosen.length) {
        chosen.push(
          buttons[Math.floor(Math.random() * buttons.length)]
        );
      }

      buttons.forEach(button => {

        const active = chosen.includes(button);

        button.classList.toggle("selected", active);

        if (active) {
          selected.add(button.dataset.fragment);
        }

      });

      updateSelectionStatus();

      showToast("A surprise version of you.");

      return;
    }

    if (currentScene === 2) {
      return scatterPieces();
    }

    if (currentScene === 3) {
      fetchRandomQuote();
      return;
    }

    resetExperience();

  });


/* --------------------------------
   RESTART EXPERIENCE
-------------------------------- */

function resetExperience() {

  selected.clear();

  document.querySelectorAll(".fragment").forEach(button => {
    button.classList.remove("selected");
  });

  canvas.querySelectorAll(".drag-piece").forEach(piece => {
    piece.remove();
  });

  canvas.style.backgroundColor = "";

  document.getElementById("mirrorPieces").replaceChildren();

  document.getElementById("paletteSwatches").replaceChildren();

  currentPalette = [];
  photoCount = 0;

  updateSelectionStatus();

  goToScene(0);
}


document.getElementById("againButton")
  .addEventListener("click", resetExperience);


/* --------------------------------
   DOWNLOAD PERSONAL COLLAGE AS TEXT
-------------------------------- */

document.getElementById("downloadButton")
  .addEventListener("click", () => {

    const lines = [...selected].map(
      key => `• ${fragmentInfo[key].label}: ${fragmentInfo[key].thought}`
    );

    const text =
      `IDENTITY IN PIECES\n\n` +
      `A temporary self-portrait\n\n` +
      `${lines.join("\n")}\n\n` +
      `Still becoming.\n`;

    const blob = new Blob(
      [text],
      { type: "text/plain" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "my-identity-in-pieces.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    showToast("Your little self-portrait is saved.");

  });


/* --------------------------------
   KEYBOARD NAVIGATION
-------------------------------- */

document.addEventListener("keydown", event => {

  if (
    ["INPUT", "TEXTAREA", "BUTTON"].includes(event.target.tagName)
  ) {
    return;
  }

  if (event.key === "ArrowRight" && currentScene < 4) {
    goToScene(currentScene + 1);
  }

  if (event.key === "ArrowLeft" && currentScene > 0) {
    goToScene(currentScene - 1);
  }

  if (event.key === "Escape") {
    goToScene(0);
  }

});


/* --------------------------------
   INITIAL STATE
-------------------------------- */

scenes.forEach((scene, index) => {

  scene.hidden = index !== 0;

  scene.classList.toggle(
    "active",
    index === 0
  );

  scene.setAttribute(
    "aria-hidden",
    String(index !== 0)
  );

});

updateSelectionStatus();

goToScene(0);
