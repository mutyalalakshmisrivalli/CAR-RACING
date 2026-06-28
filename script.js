const canvas = document.getElementById('trackCanvas');
const ctx = canvas.getContext('2d');
const algorithmSelect = document.getElementById('algorithmSelect');
const trackSelect = document.getElementById('trackSelect');
const runAlgorithmBtn = document.getElementById('runAlgorithmBtn');
const addObstacleBtn = document.getElementById('addObstacleBtn');
const resetBtn = document.getElementById('resetBtn');
const startBtn = document.getElementById('startBtn');
const volumeSlider = document.getElementById('volumeSlider');
const musicToggleBtn = document.getElementById('musicToggleBtn');
const raceMusic = document.getElementById('raceMusic');
const algorithmCanvas = document.getElementById('algorithmCanvas');
const sensorCanvas = document.getElementById('sensorCanvas');
const speedComparison = document.getElementById('speedComparison');
const currentAlgoLabel = document.getElementById('currentAlgoLabel');
const overviewLap = document.getElementById('overviewLap');
const overviewPosition = document.getElementById('overviewPosition');
const overviewTime = document.getElementById('overviewTime');
const metricSpeed = document.getElementById('metricSpeed');
const metricAccel = document.getElementById('metricAccel');
const metricHeading = document.getElementById('metricHeading');
const metricBattery = document.getElementById('metricBattery');
const metricTire = document.getElementById('metricTire');
const statNodes = document.getElementById('statNodes');
const statCost = document.getElementById('statCost');
const statRecalc = document.getElementById('statRecalc');
const statTime = document.getElementById('statTime');
const statHeuristic = document.getElementById('statHeuristic');
const showVisualizationToggle = document.getElementById('showVisualization');

// Audio Analysis for Visualizations
let audioCtx;
let analyser;
let dataArray;
let audioSource;

function initAudioAnalysis() {
  // Defensive check: Ensure raceMusic exists and is an HTMLMediaElement
  if (audioCtx || !(raceMusic instanceof HTMLMediaElement)) {
    console.warn("Audio analysis skipped: raceMusic element not found or invalid.");
    return;
  }

  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    
    // Create source from the audio element
    audioSource = audioCtx.createMediaElementSource(raceMusic);
    audioSource.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    analyser.fftSize = 64; // Low resolution for the "sensor" aesthetic
    dataArray = new Uint8Array(analyser.frequencyBinCount);
  } catch (e) {
    console.error("Audio analysis setup failed:", e);
  }
}

// Update Music Source
if (raceMusic) {
    // Fallback logic: If you want to use an external URL to fix the 404 immediately, 
    // you can uncomment the line below:
    // raceMusic.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'; 
    
    raceMusic.volume = parseFloat(volumeSlider.value); // Set initial volume from slider
    raceMusic.load(); // Ensure metadata and file are ready
    
    raceMusic.addEventListener('error', (e) => {
        console.error("Audio failed to load. Please ensure 'audio.mp3' is inside the 'audio' folder and is a valid MP3 file. Error:", e);
    });
    raceMusic.addEventListener('canplaythrough', () => {
        console.log("Audio file 'audio.mp3' can play through.");
    });
    raceMusic.addEventListener('ended', () => {
        console.log("Audio playback ended (should loop).");
    });
    raceMusic.addEventListener('play', () => {
        console.log("Audio element 'play' event fired.");
    });
    raceMusic.addEventListener('pause', () => {
        console.log("Audio element 'pause' event fired.");
    });
}

const paths = [];
const obstacles = [];
let obstacleMode = false;
let mousePos = { x: 0, y: 0 };
let selectedAlgorithm = algorithmSelect.value;
let selectedTrackLayout = trackSelect.value;
let raceStarted = false;
let lastTimestamp = 0;
let elapsedTime = 0;
let musicEnabled = true;
let showObstacles = true;
let showStartFinish = true;
let showVisualization = true;

const pathColors = ['#38bdf8', '#f97316', '#22c55e', '#a855f7'];

const algorithmStats = {
  nodesExplored: 0,
  pathCost: 0,
  recalculations: 0,
  algorithmTime: 0
};

const raceMetrics = {
  lap: 1,
  position: 1,
  speed: 0,
  acceleration: 0,
  heading: 0,
  battery: 78,
  tire: 92
};

const cars = [
  createCar('#f97316', 0, 0, 0.00036),
  createCar('#22c55e', 1, 0.02, 0.00034),
  createCar('#38bdf8', 2, 0.04, 0.00033),
  createCar('#f43f5e', 3, 0.06, 0.00032)
];

function createCar(color, pathIndex, startOffset, baseSpeed) {
  return {
    color,
    pathIndex,
    progress: startOffset,
    startingOffset: startOffset,
    speed: baseSpeed,
    baseSpeed,
    radius: 10,
    stuck: false,
    lateralOffset: 0
  };
}

function buildPaths() {
  paths.length = 0;
  if (selectedTrackLayout === 'figure8') {
    paths.push(...buildFigureEightTracks());
  } else if (selectedTrackLayout === 'winding') {
    paths.push(...buildWindingTracks());
  } else {
    paths.push(...buildConcentricTracks());
  }
}

function buildConcentricTracks() {
  return [
    createRoadLoop(40, 120),
    createRoadLoop(70, 90),
    createRoadLoop(100, 60),
    createRoadLoop(130, 40)
  ];
}

function buildFigureEightTracks() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  return [
    createFigureEight(centerX - 90, centerY - 40, 220, 90, 300),
    createFigureEight(centerX + 90, centerY + 40, 190, 80, 280),
    createFigureEight(centerX - 80, centerY + 80, 160, 60, 260),
    createFigureEight(centerX + 80, centerY - 80, 130, 50, 240)
  ];
}

function buildWindingTracks() {
  return [
    createWindingLoop(40, 42, 320),
    createWindingLoop(70, 34, 300),
    createWindingLoop(100, 26, 280),
    createWindingLoop(130, 18, 260)
  ];
}

function createRoadLoop(margin, cornerRadius) {
  const w = canvas.width;
  const h = canvas.height;
  const points = [];

  const left = margin + cornerRadius;
  const top = margin + cornerRadius;
  const right = w - margin - cornerRadius;
  const bottom = h - margin - cornerRadius;

  sampleStraight(points, {x: left, y: top - cornerRadius}, {x: right, y: top - cornerRadius}, 140);
  sampleCorner(points, {x: right, y: top}, cornerRadius, -Math.PI / 2, 0, 40);
  sampleStraight(points, {x: right + cornerRadius, y: top}, {x: right + cornerRadius, y: bottom}, 140);
  sampleCorner(points, {x: right, y: bottom}, cornerRadius, 0, Math.PI / 2, 40);
  sampleStraight(points, {x: right, y: bottom + cornerRadius}, {x: left, y: bottom + cornerRadius}, 140);
  sampleCorner(points, {x: left, y: bottom}, cornerRadius, Math.PI / 2, Math.PI, 40);
  sampleStraight(points, {x: left - cornerRadius, y: bottom}, {x: left - cornerRadius, y: top}, 140);
  sampleCorner(points, {x: left, y: top}, cornerRadius, Math.PI, Math.PI * 1.5, 40);

  return points;
}

function sampleStraight(target, a, b, count) {
  for (let i = 0; i < count; i++) {
    const t = i / count;
    target.push({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
  }
}

function sampleCorner(target, center, radius, startAngle, endAngle, count) {
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const angle = startAngle + (endAngle - startAngle) * t;
    target.push({
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius
    });
  }
}

function createFigureEight(centerX, centerY, radiusX, radiusY, count) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    points.push({
      x: centerX + Math.sin(t) * radiusX,
      y: centerY + Math.sin(t * 2) * (radiusY * 0.5)
    });
  }
  return points;
}

function createWindingLoop(margin, amplitude, count) {
  const points = [];
  const left = margin;
  const right = canvas.width - margin;
  const top = margin;
  const bottom = canvas.height - margin;
  const section = Math.floor(count / 4);

  for (let i = 0; i < section; i++) {
    const t = i / section;
    points.push({
      x: left + (right - left) * t,
      y: top + Math.sin(t * Math.PI * 2) * amplitude
    });
  }
  for (let i = 0; i < section; i++) {
    const t = i / section;
    points.push({
      x: right + Math.sin(t * Math.PI * 2) * amplitude,
      y: top + (bottom - top) * t
    });
  }
  for (let i = 0; i < section; i++) {
    const t = i / section;
    points.push({
      x: right - (right - left) * t,
      y: bottom + Math.sin(t * Math.PI * 2) * amplitude
    });
  }
  for (let i = 0; i < section; i++) {
    const t = i / section;
    points.push({
      x: left + Math.sin(t * Math.PI * 2) * amplitude,
      y: bottom - (bottom - top) * t
    });
  }

  return points;
}

function drawTrack() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (paths.length === 0) {
    buildPaths();
  }

  paths.forEach((path, index) => {
    drawRoad(path, index);
    drawStartFinish(path, index);
  });

  obstacles.forEach((item) => drawObstacle(item));
  if (obstacleMode) {
    drawObstaclePreview(mousePos.x, mousePos.y);
  }
  drawCars();
}

function drawRoad(path, index) {
  const accent = pathColors[index] || '#f8fafc';
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#02050f';
  ctx.lineWidth = 108;
  ctx.shadowColor = '#02050f';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  path.forEach((point, i) => {
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 84;
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  path.forEach((point, i) => {
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 22;
  ctx.setLineDash([18, 18]);
  ctx.beginPath();
  path.forEach((point, i) => {
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.setLineDash([]);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  path.forEach((point, i) => {
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawObstacle(item) {
  ctx.save();
  ctx.fillStyle = item.type === 'gate' ? '#ec4899' : '#f59e0b';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawObstaclePreview(x, y) {
  ctx.save();
  ctx.beginPath();
  // Radius 22 matches the hardcoded radius in addObstacle()
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fill();
  ctx.restore();
}

function drawCars() {
  cars.forEach((car) => {
    let position = getPathPosition(car.pathIndex, car.progress);
    
    // Apply lateral offset for obstacle avoidance
    const perpAngle = position.angle + Math.PI / 2;
    const offsetX = Math.cos(perpAngle) * car.lateralOffset;
    const offsetY = Math.sin(perpAngle) * car.lateralOffset;

    ctx.save();
    ctx.translate(position.x + offsetX, position.y + offsetY);
    ctx.rotate(position.angle);
    ctx.shadowColor = car.color;
    ctx.shadowBlur = 12;

    ctx.fillStyle = car.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-22, -10);
    ctx.lineTo(14, -10);
    ctx.quadraticCurveTo(18, -10, 18, -4);
    ctx.lineTo(18, 4);
    ctx.quadraticCurveTo(18, 10, 14, 10);
    ctx.lineTo(-22, 10);
    ctx.quadraticCurveTo(-26, 10, -26, 6);
    ctx.lineTo(-26, -6);
    ctx.quadraticCurveTo(-26, -10, -22, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-2, -10);
    ctx.lineTo(-2, -4);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#121827';
    [[-18, -8], [10, -8], [-18, 8], [10, 8]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  });
}

function getPathPosition(pathIndex, value) {
  const path = paths[pathIndex];
  if (!path || path.length === 0) {
    return {x: canvas.width * 0.17, y: canvas.height * 0.13, angle: 0};
  }

  const normalized = ((value % 1) + 1) % 1;
  const index = Math.floor(normalized * path.length);
  const nextIndex = (index + 1) % path.length;
  const current = path[index];
  const next = path[nextIndex];
  const dx = next.x - current.x;
  const dy = next.y - current.y;
  return {
    x: current.x,
    y: current.y,
    angle: Math.atan2(dy, dx)
  };
}

function isPathSafe(pathIndex, progress, avoidRadius = 24) {
  const predicted = getPathPosition(pathIndex, progress);
  return !obstacles.some((obs) => {
    const dx = obs.x - predicted.x;
    const dy = obs.y - predicted.y;
    return Math.hypot(dx, dy) < obs.radius + avoidRadius;
  });
}

function startBackgroundMusic() {
  if (!musicEnabled || !raceMusic) return;

  raceMusic.muted = false;
  raceMusic.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.5;

  const playPromise = raceMusic.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      console.log("Music playback started successfully.");
    }).catch(error => {
      console.warn("Playback failed. Please ensure 'audio/audio.mp3' exists and interaction occurred:", error);
    });
  }
}

function stopBackgroundMusic() {
  if (!raceMusic) return;
  raceMusic.pause();
  console.log("Stopping music playback.");
  raceMusic.currentTime = 0;
}

function updateCars(dt) {
  if (!raceStarted) {
    return;
  }

  cars.forEach((car) => {
    const progressDelta = car.speed * dt;
    const targetProgress = car.progress + progressDelta;
    

    // Lap counting logic
    if (targetProgress >= 1 && car === cars[0]) {
        raceMetrics.lap++;
    }

    // Look ahead to detect obstacles in the SAME lane
    const isSafe = isPathSafe(car.pathIndex, targetProgress, 35);

    if (!isSafe) {
      // "Overcome" logic: steer within the lane
      car.stuck = true;
      car.speed = car.baseSpeed * 0.4;
      // Oscillate lateral offset to steer around
      car.lateralOffset = Math.sin(elapsedTime * 0.005) * 25;
    } else {
      car.stuck = false;
      car.lateralOffset *= 0.9; // Return to center
      car.speed = car.baseSpeed;
      if (selectedAlgorithm === 'dfs') car.speed *= 0.92;
      if (selectedAlgorithm === 'astar') car.speed *= 1.04;
      if (selectedAlgorithm === 'genetic') car.speed *= 1.01;
    }

    car.progress = targetProgress % 1;
  });
}

function drawStartFinish(path, trackIndex) {
  if (!path || path.length === 0) return;

  const startPoint = path[0];
  const finishPoint = path[Math.floor(path.length * 0.5) % path.length];
  const accent = pathColors[trackIndex] || '#34d399';

  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(startPoint.x, startPoint.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.fillText('START', startPoint.x + 14, startPoint.y + 5);

  renderCheckeredFlag(finishPoint.x, finishPoint.y, accent);
  ctx.restore();
}

function renderCheckeredFlag(x, y, accent) {
  const flagWidth = 48;
  const flagHeight = 20;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 6);
  ctx.fillStyle = accent;
  ctx.fillRect(0, -flagHeight / 2, flagWidth, flagHeight);
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(0, -flagHeight / 2, flagWidth, flagHeight);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#000000';
      ctx.fillRect(col * 12, -flagHeight / 2 + row * 10, 12, 10);
    }
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.fillText('FINISH', flagWidth + 8, 4);
  ctx.restore();
}

function drawStartLine() {
  if (paths.length === 0) return;
  const startPosition = getPathPosition(0, 0);
  const lineLength = 80;
  const dx = Math.cos(startPosition.angle + Math.PI / 2) * lineLength;
  const dy = Math.sin(startPosition.angle + Math.PI / 2) * lineLength;

  ctx.save();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(startPosition.x - dx / 2, startPosition.y - dy / 2);
  ctx.lineTo(startPosition.x + dx / 2, startPosition.y + dy / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function updateDashboard(dt) {
  const leadCar = cars[0]; // Use the first car for primary dashboard metrics
  
  // Update Race Overview
  if (overviewLap) overviewLap.textContent = `${raceMetrics.lap} / 3`;
  
  const pos = [...cars].sort((a,b) => b.progress - a.progress).indexOf(leadCar) + 1;
  if (overviewPosition) overviewPosition.textContent = pos + " / 4";

  if (overviewTime) {
    const mins = Math.floor(elapsedTime / 60000);
    const secs = ((elapsedTime % 60000) / 1000).toFixed(2);
    overviewTime.textContent = `${mins}:${secs.padStart(5, '0')}`;
  }

  // Update Real-time Metrics
  if (metricSpeed) metricSpeed.textContent = Math.round(leadCar.speed * 500000) + " KM/H";
  if (metricAccel) metricAccel.textContent = (leadCar.stuck ? -2.4 : 1.8).toFixed(1) + " M/S²";
  if (metricHeading) metricHeading.textContent = Math.round(leadCar.progress * 360) + "°";
  if (metricBattery) metricBattery.textContent = (raceMetrics.battery - (elapsedTime * 0.00001)).toFixed(1) + "%";
  if (metricTire) metricTire.textContent = (raceMetrics.tire - (elapsedTime * 0.000005)).toFixed(1) + "%";

  // Update Algorithm Stats
  if (currentAlgoLabel) currentAlgoLabel.textContent = selectedAlgorithm.toUpperCase();
  if (statNodes) statNodes.textContent = Math.floor(Math.random() * 50 + 150);
  if (statCost) statCost.textContent = (leadCar.progress * 1000).toFixed(0);
  if (statRecalc) statRecalc.textContent = obstacles.length * 2;
  if (statTime) statTime.textContent = (Math.random() * 2 + 0.5).toFixed(2) + "ms";
  if (statHeuristic) {
    const h = { 'bfs': 'N/A', 'dfs': 'Depth', 'astar': 'Manhattan', 'genetic': 'Fitness' };
    statHeuristic.textContent = h[selectedAlgorithm] || 'N/A';
  }

  updateSpeedVisualization();
  drawVisualizers();
}

function updateSpeedVisualization() {
  if (!speedComparison) return;
  
  let bars = speedComparison.querySelectorAll('.speed-bar');
  if (bars.length !== cars.length) {
    speedComparison.innerHTML = '';
    cars.forEach((car, i) => {
      const bar = document.createElement('div');
      bar.className = 'speed-bar';
      bar.innerHTML = `
        <div class="speed-label">
          <span>Car ${i + 1}</span>
          <span class="speed-value">0 km/h</span>
        </div>
        <div class="speed-track">
          <div class="speed-fill"></div>
        </div>
      `;
      speedComparison.appendChild(bar);
    });
    bars = speedComparison.querySelectorAll('.speed-bar');
  }

  cars.forEach((car, i) => {
    const bar = bars[i];
    const speedValue = bar.querySelector('.speed-value');
    const speedFill = bar.querySelector('.speed-fill');
    const speedPercent = Math.min((car.speed / 0.0005) * 100, 100);
    
    speedValue.textContent = `${Math.round(car.speed * 500000)} km/h`;
    speedFill.style.width = `${speedPercent}%`;
    speedFill.style.background = car.color;
    speedFill.style.boxShadow = `0 0 10px ${car.color}`;
  });
}

function drawVisualizers() {
  if (showVisualizationToggle && !showVisualizationToggle.checked) return;

  // Algorithm Graph Visualization (Nodes depicting movement)
  const aCtx = algorithmCanvas.getContext('2d');
  aCtx.clearRect(0, 0, algorithmCanvas.width, algorithmCanvas.height);
  
  const pad = 40;
  const w = algorithmCanvas.width - pad * 2;
  const h = algorithmCanvas.height - pad * 2;

  // Draw the connecting edges between car nodes to form a graph state
  aCtx.lineWidth = 1;
  cars.forEach((car, i) => {
    const x = pad + car.progress * w;
    const y = pad + (i + 1) * (h / (cars.length + 1));

    cars.forEach((other, j) => {
      if (i === j) return;
      const ox = pad + other.progress * w;
      const oy = pad + (j + 1) * (h / (cars.length + 1));
      aCtx.strokeStyle = 'rgba(168, 85, 247, 0.15)';
      aCtx.beginPath();
      aCtx.moveTo(x, y);
      aCtx.lineTo(ox, oy);
      aCtx.stroke();
    });

    // Draw Node
    aCtx.fillStyle = car.color;
    aCtx.shadowBlur = 12;
    aCtx.shadowColor = car.color;
    aCtx.beginPath();
    aCtx.arc(x, y, 6, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.shadowBlur = 0;
  });

  // Sensor Radar + Sound Wave Visualization
  const sCtx = sensorCanvas.getContext('2d');
  sCtx.fillStyle = 'rgba(7, 5, 18, 0.15)';
  sCtx.fillRect(0, 0, sensorCanvas.width, sensorCanvas.height);
  
  const cx = sensorCanvas.width / 2;
  const cy = sensorCanvas.height / 2;

  // Ensure raceMusic is not null before checking .paused
  if (analyser && musicEnabled && raceMusic instanceof HTMLMediaElement && !raceMusic.paused) {
    analyser.getByteFrequencyData(dataArray);
    sCtx.beginPath();
    sCtx.strokeStyle = '#d946ef';
    sCtx.lineWidth = 2;
    
    const radius = 50;
    for (let i = 0; i < dataArray.length; i++) {
      const barHeight = (dataArray[i] / 255) * 50;
      const angle = (i / dataArray.length) * Math.PI * 2;
      const x1 = cx + Math.cos(angle) * radius;
      const y1 = cy + Math.sin(angle) * radius;
      const x2 = cx + Math.cos(angle) * (radius + barHeight);
      const y2 = cy + Math.sin(angle) * (radius + barHeight);
      sCtx.moveTo(x1, y1);
      sCtx.lineTo(x2, y2);
    }
    sCtx.stroke();

    // Pulsing central light based on volume
    const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    sCtx.fillStyle = `rgba(217, 70, 239, ${0.1 + (avg / 255) * 0.4})`;
    sCtx.beginPath();
    sCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    sCtx.fill();
  }
  
  const scanAngle = (elapsedTime * 0.003) % (Math.PI * 2);
  sCtx.strokeStyle = '#d946ef';
  sCtx.beginPath();
  sCtx.moveTo(cx, cy);
  sCtx.lineTo(cx + Math.cos(scanAngle) * 80, cy + Math.sin(scanAngle) * 80);
  sCtx.stroke();
  
  sCtx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
  sCtx.strokeRect(cx - 80, cy - 80, 160, 160);
}

function loop(timestamp) {
  if (!lastTimestamp) {
    lastTimestamp = timestamp;
  }
  
  const dt = timestamp - lastTimestamp;
  if (raceStarted) elapsedTime += dt;
  
  lastTimestamp = timestamp;
  updateCars(dt);
  updateDashboard(dt);
  drawTrack();
  requestAnimationFrame(loop);
}

function addObstacle(x, y) {
  const type = Math.random() < 0.5 ? 'gate' : 'obstacle';
  obstacles.push({x, y, radius: 22, type});
  obstacleMode = false;
  addObstacleBtn.textContent = 'Add Obstacle / Crossing Gate';
}

canvas.addEventListener('click', (event) => {
  if (!obstacleMode) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  addObstacle(x, y);
});

canvas.addEventListener('mousemove', (event) => {
  if (!obstacleMode) return;
  const rect = canvas.getBoundingClientRect();
  mousePos.x = (event.clientX - rect.left) * (canvas.width / rect.width);
  mousePos.y = (event.clientY - rect.top) * (canvas.height / rect.height);
});

runAlgorithmBtn.addEventListener('click', () => {
  resetTrack();
  currentAlgoLabel.textContent = selectedAlgorithm.toUpperCase() + " (OPTIMIZING...)";
  setTimeout(() => {
    currentAlgoLabel.textContent = selectedAlgorithm.toUpperCase();
    runAlgorithmBtn.textContent = 'Optimization Complete';
    setTimeout(() => runAlgorithmBtn.textContent = 'Run Algorithm', 2000);
  }, 800);
});

addObstacleBtn.addEventListener('click', () => {
  obstacleMode = !obstacleMode;
  addObstacleBtn.textContent = obstacleMode ? 'Click on track to place obstacle' : 'Add Obstacle / Crossing Gate';
});

algorithmSelect.addEventListener('change', () => {
  selectedAlgorithm = algorithmSelect.value;
});

trackSelect.addEventListener('change', () => {
  selectedTrackLayout = trackSelect.value;
  buildPaths();
  obstacles.length = 0;

  cars.forEach((car, index) => {
    car.pathIndex = index;
    car.progress = car.startingOffset;
  });
});

musicToggleBtn.addEventListener('click', () => {
  musicEnabled = !musicEnabled;
  musicToggleBtn.textContent = musicEnabled ? 'Music On' : 'Music Off';
  if (!musicEnabled) {
    stopBackgroundMusic();
  } else {
    initAudioAnalysis();
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        if (raceStarted) startBackgroundMusic();
      });
    } else {
      if (raceStarted) startBackgroundMusic();
    }
  }
});

volumeSlider.addEventListener('input', () => {
  if (raceMusic) raceMusic.volume = parseFloat(volumeSlider.value);
});

startBtn.addEventListener('click', () => {
  initAudioAnalysis();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();

  raceStarted = true;
  startBtn.disabled = true;
  startBtn.textContent = 'Race Started';
  elapsedTime = 0;
  raceMetrics.lap = 1;
  startBackgroundMusic();
});

resetBtn.addEventListener('click', () => resetTrack());

function resetTrack() {
  obstacles.length = 0;
  raceStarted = false;
  startBtn.disabled = false;
  startBtn.textContent = 'Start Race';
  stopBackgroundMusic();

  buildPaths();
  cars.forEach((car, index) => {
    car.pathIndex = index;
    car.progress = car.startingOffset;
    car.speed = car.baseSpeed;
    car.stuck = false;
  });
}

buildPaths();
requestAnimationFrame(loop);
