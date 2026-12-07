const mapScreen =
    document.getElementById("populationMapScreen");

const canvas =
    document.getElementById("populationCanvas");

const ctx = canvas.getContext("2d");

const particleTooltip =
    document.getElementById("particleTooltip");

const mapColors = {
    observer: "#00ffcc",
    explorer: "#60a5fa",
    architect: "#fbbf24",
    dreamer: "#c084fc"
};

const mapTypes = [
    "observer",
    "explorer",
    "architect",
    "dreamer"
];

let particles = [];
let mapAnimation = null;
let mapRefreshTimer = null;
let mapActive = false;
let mapLoading = false;

let mapWidth = 0;
let mapHeight = 0;

let mapMouse = {
    x: -1000,
    y: -1000
};


// Resize the canvas
function resizePopulationCanvas() {

    const rect = canvas.getBoundingClientRect();

    mapWidth = rect.width;
    mapHeight = rect.height;

    const ratio = window.devicePixelRatio || 1;

    canvas.width = mapWidth * ratio;
    canvas.height = mapHeight * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}


// Calculate the center of each personality cluster
function getClusterCenter(type) {

    const centers = {
        observer: [0.25, 0.25],
        explorer: [0.75, 0.25],
        architect: [0.25, 0.75],
        dreamer: [0.75, 0.75]
    };

    const center = centers[type];

    return {
        x: center[0] * mapWidth,
        y: center[1] * mapHeight
    };
}


// A single database submission becomes a particle
class PopulationParticle {

    constructor(submission, index) {

        this.submission = submission;
        this.index = index;

        this.type = submission.personality;

        this.color = mapColors[this.type];

        this.angle = Math.random() * Math.PI * 2;

        this.distance =
            Math.sqrt(Math.random()) * 0.15;

        this.speed =
            0.00005 + Math.random() * 0.0001;

        this.radius =
            2 + Math.random() * 2;

        this.phase = Math.random() * Math.PI * 2;

        this.x = 0;
        this.y = 0;
    }


    update(time) {

        const center = getClusterCenter(this.type);

        const distance =
            this.distance *
            Math.min(mapWidth, mapHeight);

        const angle =
            this.angle + time * this.speed;

        this.x =
            center.x +
            Math.cos(angle) * distance +
            Math.sin(time * 0.001 + this.phase) * 5;

        this.y =
            center.y +
            Math.sin(angle) * distance +
            Math.cos(time * 0.001 + this.phase) * 5;
    }


    draw() {

        ctx.beginPath();

        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        ctx.fillStyle = this.color;

        ctx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}


// Draw the background grid
function drawMapGrid() {

    ctx.fillStyle = "#080b10";

    ctx.fillRect(
        0, 0, mapWidth, mapHeight
    );

    ctx.strokeStyle = "#152027";
    ctx.lineWidth = 0.5;

    const spacing = 30;

    for (let x = 0; x < mapWidth; x += spacing) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapHeight);
        ctx.stroke();
    }

    for (let y = 0; y < mapHeight; y += spacing) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(mapWidth, y);
        ctx.stroke();
    }
}


// Draw connections between nearby particles
function drawParticleConnections() {

    // Limit connection calculations for performance.
    const visibleParticles = particles.slice(0, 300);

    for (let i = 0; i < visibleParticles.length; i++) {

        for (
            let j = i + 1;
            j < visibleParticles.length;
            j++
        ) {

            const a = visibleParticles[i];
            const b = visibleParticles[j];

            if (a.type !== b.type) continue;

            const distance = Math.hypot(
                a.x - b.x,
                a.y - b.y
            );

            if (distance < 65) {

                ctx.beginPath();

                ctx.strokeStyle = a.color;

                ctx.globalAlpha =
                    (1 - distance / 65) * 0.35;

                ctx.lineWidth = 0.8;

                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);

                ctx.stroke();

                ctx.globalAlpha = 1;
            }
        }
    }
}


// Draw personality cluster labels
function drawClusterLabels() {

    mapTypes.forEach(type => {

        const center = getClusterCenter(type);

        const count = particles.filter(
            particle => particle.type === type
        ).length;

        ctx.textAlign = "center";

        ctx.fillStyle = mapColors[type];

        ctx.font = "12px monospace";

        ctx.fillText(
            type.toUpperCase(),
            center.x,
            center.y + mapHeight * 0.18
        );

        ctx.fillStyle = "#9ca3af";

        ctx.font = "10px monospace";

        ctx.fillText(
            `${count} SUBJECTS`,
            center.x,
            center.y + mapHeight * 0.18 + 18
        );
    });
}


// Main animation loop
function animatePopulation(time) {

    if (!mapActive) return;

    drawMapGrid();

    particles.forEach(particle => {
        particle.update(time);
    });

    drawParticleConnections();

    particles.forEach(particle => {
        particle.draw();
    });

    drawClusterLabels();

    updateParticleTooltip();

    mapAnimation = requestAnimationFrame(
        animatePopulation
    );
}


// Retrieve current population from MongoDB
async function loadPopulationMap() {

    if (mapLoading) return;

    mapLoading = true;

    try {

        const [queryResponse, statusResponse] =
            await Promise.all([
                fetch("/query"),
                fetch("/algorithm-status")
            ]);

        if (!queryResponse.ok || !statusResponse.ok) {

            throw new Error(
                "Could not retrieve population"
            );
        }

        const queryData =
            await queryResponse.json();

        const statusData =
            await statusResponse.json();

        if (!mapActive) return;

        const submissions = queryData.results.filter(
            submission =>
                mapTypes.includes(submission.personality)
        );

        // Preserve existing particles between refreshes.
        const existing = new Map();

        particles.forEach(particle => {

            existing.set(
                particle.submission.timestamp,
                particle
            );
        });

        particles = submissions.map(
            (submission, index) => {

                const previous = existing.get(
                    submission.timestamp
                );

                if (
                    previous &&
                    previous.type === submission.personality
                ) {

                    previous.submission = submission;

                    return previous;
                }

                return new PopulationParticle(
                    submission,
                    index
                );
            }
        );

        document.getElementById("mapTotal")
            .textContent =
                `${particles.length} SUBJECTS CONNECTED`;

        document.getElementById("mapLive")
            .textContent = "● LIVE";

        document.getElementById("lastUpdated")
            .textContent =
                "LAST SYNCHRONIZED: " +
                new Date().toLocaleTimeString();

        updateMapLegend();

        displayLiveBias(statusData);

    } catch (error) {

        console.error(error);

        document.getElementById("mapLive")
            .textContent = "● CONNECTION ERROR";

    } finally {

        mapLoading = false;
    }
}


// Display the personality legend
function updateMapLegend() {

    const legend =
        document.getElementById("mapLegend");

    legend.innerHTML = "";

    mapTypes.forEach(type => {

        const count = particles.filter(
            particle => particle.type === type
        ).length;

        const item = document.createElement("div");

        item.classList.add("mapLegendItem");

        const dot = document.createElement("span");

        dot.classList.add("legendDot");
        dot.style.background = mapColors[type];

        const label = document.createElement("span");

        label.textContent =
            `${type.toUpperCase()} / ${count}`;

        item.appendChild(dot);
        item.appendChild(label);

        legend.appendChild(item);
    });
}


// Display the evolving population bias
function displayLiveBias(data) {

    const container =
        document.getElementById("liveBias");

    container.innerHTML = "";

    mapTypes.forEach(type => {

        const row = document.createElement("div");

        row.classList.add("liveBiasRow");

        const label = document.createElement("span");

        label.textContent = type.toUpperCase();
        label.style.color = mapColors[type];

        const value = document.createElement("span");

        value.textContent =
            `+${Number(data.bias[type]).toFixed(2)} POINTS`;

        row.appendChild(label);
        row.appendChild(value);

        container.appendChild(row);
    });
}


// Track the cursor
canvas.addEventListener("mousemove", event => {

    const rect = canvas.getBoundingClientRect();

    mapMouse.x = event.clientX - rect.left;
    mapMouse.y = event.clientY - rect.top;
});


canvas.addEventListener("mouseleave", () => {

    mapMouse.x = -1000;
    mapMouse.y = -1000;

    particleTooltip.classList.add("hidden");
});


// Show information about the hovered submission
function updateParticleTooltip() {

    const hovered = particles.find(particle => {

        return Math.hypot(
            particle.x - mapMouse.x,
            particle.y - mapMouse.y
        ) < 12;
    });

    if (!hovered) {

        particleTooltip.classList.add("hidden");

        canvas.style.cursor = "default";

        return;
    }

    canvas.style.cursor = "pointer";

    const submission = hovered.submission;

    const original =
        submission.original_personality || "Not recorded";

    particleTooltip.textContent = [
        "SUBJECT " + String(hovered.index + 1).padStart(3, "0"),

        "ASSIGNED: " +
            submission.personality.toUpperCase(),

        "ORIGINAL: " +
            original.toUpperCase(),

        "SIMULATED CONFIDENCE: " +
            submission.confidence + "%",

        "ALGORITHM VERSION: " +
            (submission.algorithm_version || 1)

    ].join("\n");

    particleTooltip.classList.remove("hidden");

    particleTooltip.style.left =
        Math.max(
            0,
            Math.min(
                mapMouse.x + 15,
                mapWidth - particleTooltip.offsetWidth
            )
        ) + "px";

    particleTooltip.style.top =
        Math.max(
            0,
            Math.min(
                mapMouse.y + 15,
                mapHeight - particleTooltip.offsetHeight
            )
        ) + "px";

    particleTooltip.style.borderColor =
        hovered.color;
}

// Manual refresh
document.getElementById("refreshMap")
    .addEventListener("click", loadPopulationMap);


// Resize when the browser changes size
window.addEventListener("resize", () => {

    if (mapActive) {
        resizePopulationCanvas();
    }
});
