let stream;

let calibrated = false;
let base = 0;

let position = 1;
let velocity = 0;

let currentNote = "";

// 🎺 real-ish trombone model (simplified harmonic mapping)
const noteMap = {
  "A2": {pos: 7, staffY: 100},
  "Bb2": {pos: 1, staffY: 90},
  "C3": {pos: 6, staffY: 80},
  "Db3": {pos: 5, staffY: 75},
  "D3": {pos: 4, staffY: 70},
  "Eb3": {pos: 3, staffY: 65},
  "E3": {pos: 2, staffY: 60},
  "F3": {pos: 1, staffY: 55},
  "G3": {pos: 4, staffY: 45},
  "A3": {pos: 3, staffY: 40},
  "Bb3": {pos: 1, staffY: 35},
  "C4": {pos: 6, staffY: 30},
  "D4": {pos: 4, staffY: 25},
  "E4": {pos: 2, staffY: 20},
  "F4": {pos: 1, staffY: 15},
  "G4": {pos: 4, staffY: 10}
};

const notes = Object.keys(noteMap);

// 📱 camera-based motion (simple centroid drift approximation)
async function start() {
  stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" }
  });

  const video = document.createElement("video");
  video.srcObject = stream;
  video.play();

  track(video);
}

function track(video) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  function loop() {
    if (!video.videoWidth) {
      requestAnimationFrame(loop);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    let frame = ctx.getImageData(0, 0, canvas.width, canvas.height);

    let sumX = 0;
    let count = 0;

    for (let i = 0; i < frame.data.length; i += 50) {
      let r = frame.data[i];
      let g = frame.data[i+1];
      let b = frame.data[i+2];

      if (r + g + b > 200) {
        let x = (i / 4) % canvas.width;
        sumX += x;
        count++;
      }
    }

    if (count > 0) {
      let avg = sumX / count;

      velocity = velocity * 0.85 + (avg * 0.00001);
      position += velocity;

      if (position < 1) position = 1;
      if (position > 7) position = 7;
    }

    updateUI();
    requestAnimationFrame(loop);
  }

  loop();
}

// 🎯 calibration
function calibrate() {
  base = position;
  calibrated = true;
  document.getElementById("status").innerText = "Calibrated ✔️";
}

// 🎼 note generator
function nextNote() {
  currentNote = notes[Math.floor(Math.random() * notes.length)];

  document.getElementById("noteDisplay").innerText =
    "Play: " + currentNote;

  document.getElementById("noteDot").setAttribute(
    "cy",
    noteMap[currentNote].staffY
  );
}

// 🎯 check correctness
function updateUI() {
  let pos = Math.round(position);

  let target = noteMap[currentNote]?.pos;

  let percent = (pos - 1) / 6 * 100;

  document.getElementById("indicator").style.left = percent + "%";

  if (calibrated && target) {
    if (pos === target) {
      document.getElementById("status").innerText = "Correct ✔️";
    } else {
      document.getElementById("status").innerText =
        "Target: " + target + " | You: " + pos;
    }
  }
}
