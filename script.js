document.addEventListener('DOMContentLoaded', () => {
    const simulateBtn = document.getElementById('simulateBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const vizCanvas = document.getElementById('vizCanvas');
    const ctx = vizCanvas.getContext('2d');
    const currentSpeedSpan = document.getElementById('currentSpeed');
    const linearSpeedSpan = document.getElementById('linearSpeed');
    const currentTimeSpan = document.getElementById('currentTime');
    const jumpBtn = document.getElementById('jumpBtn');

    let velChart, posChart, energyChart;
    let animationId;
    let simulationData = null;
    let animationStartTime = 0;

    // Pause State
    let isPaused = false;
    let pauseStartTime = 0;
    let totalPausedTime = 0;

    // Resize canvas
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = vizCanvas.parentElement.getBoundingClientRect();

        vizCanvas.width = rect.width * dpr;
        vizCanvas.height = rect.height * dpr;

        ctx.scale(dpr, dpr);
        vizCanvas.style.width = `${rect.width}px`;
        vizCanvas.style.height = `${rect.height}px`;

        if (simulationData && !animationId) {
            // Redraw if static
            // We need current state... simplified re-render if paused/stopped
        }
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    simulateBtn.addEventListener('click', runSimulation);
    pauseBtn.addEventListener('click', togglePause);
    jumpBtn.addEventListener('click', jumpToTime);

    // Initial run
    runSimulation();

    function togglePause() {
        if (!simulationData) return;

        if (isPaused) {
            // Resume
            isPaused = false;
            pauseBtn.textContent = "Pause";
            pauseBtn.classList.remove('active');

            // Calculate how long we were paused
            const now = performance.now();
            totalPausedTime += (now - pauseStartTime);

            animate();
        } else {
            // Pause
            isPaused = true;
            pauseBtn.textContent = "Resume";
            pauseBtn.classList.add('active');

            pauseStartTime = performance.now();
            cancelAnimationFrame(animationId);
        }
    }

    function runSimulation() {
        const torque = parseFloat(document.getElementById('torque').value);
        const moi = parseFloat(document.getElementById('moi').value);
        const timeStep = parseFloat(document.getElementById('timeStep').value);
        const totalTime = parseFloat(document.getElementById('totalTime').value);
        const radius = parseFloat(document.getElementById('radius').value);

        if (isNaN(torque) || isNaN(moi) || isNaN(timeStep) || isNaN(totalTime) || isNaN(radius) || moi <= 0 || timeStep <= 0 || totalTime <= 0 || radius <= 0) {
            alert("Please enter valid positive parameters.");
            return;
        }

        // Reset Pause State
        isPaused = false;
        totalPausedTime = 0;
        pauseBtn.textContent = "Pause";
        pauseBtn.disabled = false;
        pauseBtn.classList.remove('active');

        // Calculate Physics
        const numSteps = Math.floor(totalTime / timeStep);
        const timeArr = [];
        const angularVelArr = [];
        const angularPosArr = [];
        const keArr = [];

        let t = 0;
        let w = 0; // Initial angular velocity
        let theta = 0; // Initial angular position

        for (let i = 0; i <= numSteps; i++) {
            t = i * timeStep;

            // w = w0 + (tau/I)*t
            w = (torque / moi) * t;

            // theta = 0.5 * (tau/I) * t^2
            let thetaRad = 0.5 * (torque / moi) * t * t;
            let thetaDeg = thetaRad * (180 / Math.PI);

            // KE = 0.5 * I * w^2
            let ke = 0.5 * moi * w * w;

            timeArr.push(t);
            angularVelArr.push(w);
            angularPosArr.push(thetaDeg);
            keArr.push(ke);
        }

        simulationData = {
            torque, moi, totalTime, radius,
            maxW: angularVelArr[angularVelArr.length - 1]
        };

        updateCharts(timeArr, angularVelArr, angularPosArr, keArr);
        startVisualization();
    }

    function updateCharts(time, vel, pos, energy) {
        // Sample data to avoid overcrowding charts if too many points
        const maxPoints = 100;
        const step = Math.ceil(time.length / maxPoints);

        const filterData = (arr) => arr.filter((_, i) => i % step === 0);

        const labels = filterData(time).map(t => t.toFixed(1));
        const velData = filterData(vel);
        const posData = filterData(pos);
        const energyData = filterData(energy);

        const commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    titleColor: '#0f172a',
                    bodyColor: '#0f172a',
                    borderColor: '#cbd5e1',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } }
                },
                y: {
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } }
                }
            },
            elements: {
                point: { radius: 0, hitRadius: 10, hoverRadius: 4 },
                line: { tension: 0.4 } // Smooth curves
            }
        };

        // Velocity Chart
        const velCtx = document.getElementById('velocityChart').getContext('2d');
        if (velChart) velChart.destroy();
        velChart = new Chart(velCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    data: velData,
                    borderColor: '#0284c7', // Sky-600
                    borderWidth: 2,
                    fill: true,
                    backgroundColor: 'rgba(2, 132, 199, 0.05)'
                }]
            },
            options: commonOptions
        });

        // Position Chart
        const posCtx = document.getElementById('positionChart').getContext('2d');
        if (posChart) posChart.destroy();
        posChart = new Chart(posCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    data: posData,
                    borderColor: '#7c3aed', // Violet-600
                    borderWidth: 2,
                    fill: true,
                    backgroundColor: 'rgba(124, 58, 237, 0.05)'
                }]
            },
            options: commonOptions
        });

        // Energy Chart
        const energyCtx = document.getElementById('energyChart').getContext('2d');
        if (energyChart) energyChart.destroy();
        energyChart = new Chart(energyCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    data: energyData,
                    borderColor: '#d97706', // Amber-600
                    borderWidth: 2,
                    fill: true,
                    backgroundColor: 'rgba(217, 119, 6, 0.05)'
                }]
            },
            options: commonOptions
        });
    }

    function startVisualization() {
        if (animationId) cancelAnimationFrame(animationId);
        animationStartTime = performance.now();
        totalPausedTime = 0;
        animate();
    }

    function jumpToTime() {
        if (!simulationData) return;

        const jumpVal = parseFloat(document.getElementById('jumpTime').value);
        if (isNaN(jumpVal) || jumpVal < 0 || jumpVal > simulationData.totalTime) {
            alert(`Please enter a time between 0 and ${simulationData.totalTime}`);
            return;
        }

        // Force pause to study the situation
        if (!isPaused) {
            togglePause();
        }

        // Update animation state to match this time
        const now = performance.now();
        animationStartTime = now - totalPausedTime - (jumpVal * 1000);

        // Render immediately
        const t = jumpVal;
        const w = (simulationData.torque / simulationData.moi) * t;
        const theta = 0.5 * (simulationData.torque / simulationData.moi) * t * t;

        drawScene(theta, w);
        const v = w * simulationData.radius * 3.6; // km/hr
        currentSpeedSpan.textContent = `ω: ${w.toFixed(2)} rad/s`;
        linearSpeedSpan.textContent = `v: ${v.toFixed(2)} km/hr`;
        currentTimeSpan.textContent = `t: ${t.toFixed(2)}s`;
    }

    function animate() {
        if (!simulationData || isPaused) return;

        const now = performance.now();
        const elapsed = (now - animationStartTime - totalPausedTime) / 1000; // seconds

        const t = elapsed % simulationData.totalTime;

        const w = (simulationData.torque / simulationData.moi) * t;
        const theta = 0.5 * (simulationData.torque / simulationData.moi) * t * t;

        drawScene(theta, w);
        const v = w * simulationData.radius * 3.6; // km/hr
        currentSpeedSpan.textContent = `ω: ${w.toFixed(2)} rad/s`;
        linearSpeedSpan.textContent = `v: ${v.toFixed(2)} km/hr`;
        currentTimeSpan.textContent = `t: ${t.toFixed(2)}s`;

        animationId = requestAnimationFrame(animate);
    }

    function drawGrid(width, height) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        const gridSize = 40;

        ctx.beginPath();
        for (let x = 0; x <= width; x += gridSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        for (let y = 0; y <= height; y += gridSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        ctx.stroke();
    }

    function drawScene(angleRad, angularVel) {
        const width = vizCanvas.width / window.devicePixelRatio;
        const height = vizCanvas.height / window.devicePixelRatio;

        // Clear
        ctx.clearRect(0, 0, width, height);

        drawGrid(width, height);

        // Split Canvas: Left (Wheel), Right (Position Tracker)
        const leftCx = width * 0.3;
        const rightCx = width * 0.75;
        const cy = height / 2;
        const radius = Math.min(width * 0.2, height * 0.35);

        // --- LEFT: Rotating Wheel ---
        ctx.save();
        ctx.translate(leftCx, cy);

        // Label
        ctx.fillStyle = '#64748b';
        ctx.font = '600 12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText("ROTATING BODY", 0, -radius - 20);

        ctx.rotate(angleRad);

        // Outer rim
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#0f172a'; // Dark Slate
        ctx.stroke();

        // Inner Fill
        ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
        ctx.fill();

        // Spokes
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            ctx.moveTo(0, 0);
            ctx.lineTo(radius, 0);
            ctx.rotate(Math.PI / 2);
        }
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        // Marker
        ctx.beginPath();
        ctx.arc(radius - 12, 0, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#d97706'; // Amber Marker
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();

        // Center Hub (Left)
        ctx.beginPath();
        ctx.arc(leftCx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();


        // --- RIGHT: Angular Position Tracker ---
        ctx.save();
        ctx.translate(rightCx, cy);

        // Label
        ctx.fillStyle = '#64748b';
        ctx.font = '600 12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText("ANGULAR POSITION (MOD 360°)", 0, -radius - 20);

        // Static Circle Path
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#cbd5e1';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Moving Dot
        const dotX = radius * Math.cos(angleRad);
        const dotY = radius * Math.sin(angleRad);

        // Draw Dot
        ctx.beginPath();
        ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7'; // Blue Dot
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Line to center
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dotX, dotY);
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Angle Text (Modulo 360)
        ctx.fillStyle = '#0f172a';
        ctx.font = '500 12px JetBrains Mono';
        const totalDeg = angleRad * 180 / Math.PI;
        const modDeg = (totalDeg % 360).toFixed(1);
        ctx.fillText(`${modDeg}°`, 0, radius + 30);

        ctx.restore();

        // Center Hub (Right)
        ctx.beginPath();
        ctx.arc(rightCx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
    }
});
