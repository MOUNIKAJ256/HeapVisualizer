let heap = [];

const arrayDiv = document.getElementById("array");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const logDiv = document.getElementById("log");

let highlightedNodes = {};
let isAnimating = false;

/* ================= INSERT ================= */

function insert() {
  if (isAnimating) return;

  const input = document.getElementById("value");
  const value = input.value;
  if (value === "") return;

  logDiv.innerHTML = "";
  highlightedNodes = {};

  heap.push(Number(value));
  input.value = "";

  addLog(`Insert ${value}`);
  updateArray();
  drawHeap();
  bubbleUp(heap.length - 1);
}

/* -------- BUBBLE UP -------- */
function bubbleUp(index) {
  if (index === 0) {
    addLog("Insertion completed");
    drawHeap();
    isAnimating = false;
    return;
  }

  isAnimating = true;
  const parent = Math.floor((index - 1) / 2);

  highlightedNodes = {
    [index]: "compare-child",
    [parent]: "compare-parent"
  };

  addLog(`${heap[index]} compared with ${heap[parent]}`);
  drawHeap();

  setTimeout(() => {
    if (heap[index] < heap[parent]) {
      highlightedNodes = { [index]: "swap", [parent]: "swap" };
      addLog(`Swap ${heap[index]} and ${heap[parent]}`);
      drawHeap();

      animateSwap(index, parent, () => {
        [heap[index], heap[parent]] = [heap[parent], heap[index]];
        updateArray();
        highlightedNodes = {};
        drawHeap();
        bubbleUp(parent);
      });
    } else {
      highlightedNodes = {};
      addLog("No swap needed");
      drawHeap();
      isAnimating = false;
    }
  }, 1200);
}

/* ================= DELETE MIN ================= */

function deleteMin() {
  if (heap.length === 0 || isAnimating) return;

  logDiv.innerHTML = "";
  highlightedNodes = {};
  isAnimating = true;

  const removed = heap[0];
  addLog(`Delete min (${removed})`);

  if (heap.length === 1) {
    highlightedNodes[0] = "swap";
    drawHeap();

    setTimeout(() => {
      heap.pop();
      updateArray();
      drawHeap();
      addLog("Heap is now empty");
      isAnimating = false;
    }, 1200);
    return;
  }

  const lastValue = heap[heap.length - 1];

  highlightedNodes[0] = "swap";
  addLog(`Root ${removed} removed`);
  drawHeap();

  setTimeout(() => {
    heap[0] = null;
    updateArray();
    drawHeap();
  }, 1200);

  setTimeout(() => {
    heap.pop();
    heap[0] = lastValue;
    highlightedNodes = { 0: "swap" };
    addLog(`Move ${lastValue} to root`);
    updateArray();
    drawHeap();
    setTimeout(() => heapifyDown(0), 1200);
  }, 2400);
}

/* -------- HEAPIFY DOWN -------- */
function heapifyDown(index) {
  let smallest = index;
  let left = 2 * index + 1;
  let right = 2 * index + 2;

  highlightedNodes = {};

  if (left < heap.length) {
    highlightedNodes[index] = "compare-parent";
    highlightedNodes[left] = "compare-child";
    addLog(`${heap[index]} compared with ${heap[left]}`);
  }

  if (left < heap.length && heap[left] < heap[smallest]) {
    smallest = left;
  }

  if (right < heap.length) {
    highlightedNodes[smallest] = "compare-parent";
    highlightedNodes[right] = "compare-child";
    addLog(`${heap[smallest]} compared with ${heap[right]}`);
  }

  if (right < heap.length && heap[right] < heap[smallest]) {
    smallest = right;
  }

  drawHeap();
  updateArray();

  if (smallest !== index) {
    highlightedNodes = { [index]: "swap", [smallest]: "swap" };
    addLog(`Swap ${heap[index]} with ${heap[smallest]}`);
    drawHeap();

    animateSwap(index, smallest, () => {
      [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
      updateArray();
      highlightedNodes = {};
      drawHeap();
      heapifyDown(smallest);
    });
  } else {
    highlightedNodes = {};
    addLog("Deletion completed");
    drawHeap();
    isAnimating = false;
  }
}

/* ================= ANIMATION ================= */

function animateSwap(i, j, callback) {
  const pos = getNodePositions();
  const steps = 50;
  let step = 0;

  const a = pos[i];
  const b = pos[j];

  const anim = setInterval(() => {
    step++;
    const t = step / steps;

    drawHeap(-1, {
      [i]: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
      [j]: { x: b.x + (a.x - b.x) * t, y: b.y + (a.y - b.y) * t }
    });

    if (step >= steps) {
      clearInterval(anim);
      callback();
    }
  }, 30);
}

/* ================= DRAW ================= */

function drawHeap(_, animPos = {}) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (heap.length === 0) return;

  const pos = getNodePositions();

  for (let i = 0; i < heap.length; i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < heap.length) drawLine(pos[i], pos[l]);
    if (r < heap.length) drawLine(pos[i], pos[r]);
  }

  for (let i = 0; i < heap.length; i++) {
    if (heap[i] === null) continue;

    const p = animPos[i] || pos[i];
    let color = "#e0f2f1";

    if (highlightedNodes[i] === "compare-child") color = "orange";
    if (highlightedNodes[i] === "compare-parent") color = "lightblue";
    if (highlightedNodes[i] === "swap") color = "red";

    drawNode(p.x, p.y, heap[i], color);
  }
}

function drawLine(p, c) {
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(c.x, c.y);
  ctx.strokeStyle = "#0a7d4f";
  ctx.stroke();
}

function drawNode(x, y, value, color) {
  const RADIUS = 25;

  ctx.beginPath();
  ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#0a7d4f";
  ctx.stroke();

  ctx.fillStyle = "black";
  ctx.font = "18px Arial";   // 🔹 FONT SIZE HERE
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

/* ================= ARRAY & LOG ================= */

function updateArray() {
  arrayDiv.innerHTML = "";
  heap.forEach(v => {
    if (v === null) return;
    const box = document.createElement("div");
    box.className = "array-box";
    box.innerText = v;
    arrayDiv.appendChild(box);
  });
}

function addLog(text) {
  const d = document.createElement("div");
  d.className = "log-entry";
  d.innerText = text;
  logDiv.appendChild(d);
}

/* ================= POSITIONS ================= */

function getNodePositions() {
  const positions = [];
  const n = heap.length;
  if (n === 0) return positions;

  const canvasCenterX = canvas.width / 2;
  const startY = 80;
  const levelGap = 80;
  const baseGap = 120;

  for (let i = 0; i < n; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const indexInLevel = i - (2 ** level - 1);
    const nodesInLevel = 2 ** level;

    // shrink spacing as level increases
    const horizontalGap = baseGap * (2 ** (Math.max(0, 3 - level)));

    const totalWidth = (nodesInLevel - 1) * horizontalGap;
    const startX = canvasCenterX - totalWidth / 2;

    const x = startX + indexInLevel * horizontalGap;
    const y = startY + level * levelGap;

    positions.push({ x, y });
  }

  return positions;
}

