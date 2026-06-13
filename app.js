let notes = ["F3","G3","A3","B3","C4","D4","E4","F4","G4","C5"];
let currentNote = "";

let layout = [33, 33, 34]; // valve regions %

let pressed = new Set();

// ---------- INIT ----------
window.onload = () => {
  loadLayout();
  buildValves();
  buildEdit();
  nextNote();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js');
  }
};

// ---------- NAV ----------
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ---------- NOTES ----------
function nextNote() {
  currentNote = notes[Math.floor(Math.random() * notes.length)];
  document.getElementById("note").innerText = currentNote;
}

// ---------- VALVES ----------
function buildValves() {
  const v = document.getElementById("valves");
  v.innerHTML = "";

  layout.forEach((size, i) => {
    let div = document.createElement("div");
    div.className = "region";
    div.style.flex = size;

    div.innerText = "V" + (i + 1);

    div.onmousedown = () => pressed.add(i);
    div.onmouseup = () => check();
    div.ontouchstart = () => pressed.add(i);
    div.ontouchend = () => check();

    v.appendChild(div);
  });
}

// ---------- CHECK ANSWER ----------
function check() {
  let combo = Array.from(pressed).sort().join("");

  // simple fake mapping (you can expand this later properly)
  let correct = getValveCombo(currentNote);

  if (combo === correct) {
    document.getElementById("note").innerText = "✔ Correct!";
    setTimeout(nextNote, 800);
  } else {
    document.getElementById("note").innerText = "✖ Try again";
  }

  pressed.clear();
}

// ---------- BASIC FINGERINGS ----------
function getValveCombo(note) {
  const map = {
    "F3": "0",
    "G3": "1",
    "A3": "2",
    "B3": "12",
    "C4": "0",
    "D4": "1",
    "E4": "12",
    "F4": "123",
    "G4": "13",
    "C5": "0"
  };

  return map[note] || "";
}

// ---------- EDIT LAYOUT ----------
function buildEdit() {
  const v = document.getElementById("valvesEdit");
  v.innerHTML = "";

  layout.forEach((size, i) => {
    let input = document.createElement("input");
    input.type = "range";
    input.min = 10;
    input.max = 80;
    input.value = size;

    input.oninput = () => {
      layout[i] = parseInt(input.value);
      buildValves();
    };

    v.appendChild(document.createTextNode("Valve " + (i + 1)));
    v.appendChild(input);
    v.appendChild(document.createElement("br"));
  });
}

// ---------- SAVE ----------
function saveLayout() {
  localStorage.setItem("layout", JSON.stringify(layout));
  alert("Saved!");
}

// ---------- LOAD ----------
function loadLayout() {
  let saved = localStorage.getItem("layout");
  if (saved) layout = JSON.parse(saved);
}
