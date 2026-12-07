
// ======================================
// YOU.EXE SYSTEM INTERFACE
// ======================================

const navigationButtons =
    document.querySelectorAll(".navButton");

let analysisReady = false;
let analysisInProgress = false;


// Enable or disable modules that need a result
function updateNavigationAccess() {

    navigationButtons.forEach(button => {

        const requiresResult =
            button.hasAttribute("data-requires-result");

        button.disabled =
            analysisInProgress ||
            (requiresResult && !analysisReady);
    });
}

updateNavigationAccess();


// Stop population animation when leaving the map
function stopPopulationMap() {

    mapActive = false;

    cancelAnimationFrame(mapAnimation);

    clearInterval(mapRefreshTimer);

    particleTooltip.classList.add("hidden");
}


// Open any system module
async function openSystemScreen(screenId) {

    if (analysisInProgress) return;

    const target = document.getElementById(screenId);

    if (!target) return;

    if (
        !analysisReady &&
        ["completeScreen", "laboratoryScreen"]
            .includes(screenId)
    ) {
        return;
    }

    stopPopulationMap();

    document.querySelectorAll("body > main")
        .forEach(screen => {
            screen.classList.add("hidden");
        });

    target.classList.remove("hidden");

    navigationButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.screen === screenId
        );
    });

    window.scrollTo(0, 0);

    switch (screenId) {

        case "collectiveScreen":
            await loadCollectiveData();
            break;

        case "databaseScreen":
            await executeDatabaseQuery();
            break;

        case "deconstructionScreen":
            await loadDeconstructionData();
            break;

        case "laboratoryScreen":

            labWeights = [1, 1, 1, 1, 1];

            createWeightControls();

            await loadLabData();

            break;

        case "populationMapScreen":

            mapActive = true;

            resizePopulationCanvas();

            loadPopulationMap();

            mapAnimation = requestAnimationFrame(
                animatePopulation
            );

            mapRefreshTimer = setInterval(
                loadPopulationMap,
                5000
            );

            break;

            case "historyScreen":

            await loadAlgorithmHistory();
                
            break;
    }
}


// Connect the sidebar buttons
navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        openSystemScreen(button.dataset.screen);
    });
});


// Update the system clock
function updateSystemClock() {

    document.getElementById("systemClock")
        .textContent = new Date().toLocaleTimeString(
            "en-GB"
        );
}

updateSystemClock();

setInterval(updateSystemClock, 1000);


// Update the database connection indicator
async function updateSystemStatus() {

    const connection =
        document.getElementById("sidebarConnection");

    try {

        const response = await fetch(
            "/algorithm-status"
        );

        if (!response.ok) {
            throw new Error("Connection failed");
        }

        const data = await response.json();

        document.getElementById("heroPopulation")
            .textContent = String(data.total).padStart(2, "0");

        connection.textContent = "● CONNECTED";

        connection.style.color = "#00ffcc";

        document.getElementById("sidebarPopulation")
            .textContent = `${data.total} SUBMISSIONS`;

    } catch (error) {

        connection.textContent = "● DISCONNECTED";

        connection.style.color = "#ff647c";
    }
}

updateSystemStatus();

setInterval(updateSystemStatus, 10000);


// Synchronize sidebar with existing screen buttons
const screenObserver = new MutationObserver(() => {

    const visibleScreen = Array.from(
        document.querySelectorAll("body > main")
    ).find(screen =>
        !screen.classList.contains("hidden")
    );

    if (!visibleScreen) return;

    navigationButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.screen === visibleScreen.id
        );
    });
});

document.querySelectorAll("body > main")
    .forEach(screen => {

        screenObserver.observe(screen, {
            attributes: true,
            attributeFilter: ["class"]
        });
    });



function runScanningSequence() {

    const terminal =
        document.getElementById("scanTerminal");

    const percentage =
        document.getElementById("scanPercentage");

    const progressFill =
        document.getElementById("scanProgressFill");

    terminal.innerHTML = "";

    percentage.textContent = "0%";

    progressFill.style.width = "0%";

    const messages = [
        "INITIALIZING CLASSIFICATION ENGINE...",
        "ESTABLISHING DATABASE CONNECTION...",
        "PROCESSING QUESTIONNAIRE RESPONSES...",
        "RETRIEVING POPULATION PATTERNS...",
        "CALCULATING CLASSIFICATION WEIGHTS...",
        "PREPARING IDENTITY REPORT..."
    ];

    return new Promise(resolve => {

        let progress = 0;
        let messageIndex = 0;

        const interval = setInterval(() => {

            progress += 2;

            percentage.textContent = progress + "%";

            progressFill.style.width = progress + "%";

            if (
                messageIndex < messages.length &&
                progress >= messageIndex * 16
            ) {

                const line = document.createElement("div");

                line.textContent =
                    "> " + messages[messageIndex];

                terminal.appendChild(line);

                messageIndex++;
            }

            if (progress >= 100) {

                clearInterval(interval);

                resolve();
            }

        }, 80);
    });
}

[startBtn, restartBtn].forEach(button => {

    button.addEventListener("click", () => {

        analysisReady = false;

        updateNavigationAccess();
    });
});