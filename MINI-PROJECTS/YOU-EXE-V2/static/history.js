let historyChartInstance = null;

async function loadAlgorithmHistory() {

    const log = document.getElementById("historyLog");

    log.textContent = "Retrieving historical records...";

    try {

        const response = await fetch("/algorithm-history");

        if (!response.ok) {
            throw new Error("History request failed");
        }

        const data = await response.json();

        const history = data.history;

        const comparable = history.filter(item =>
            item.original_personality && item.personality
        );

        const changed = comparable.filter(item =>
            item.original_personality !== item.personality
        ).length;

        const rate = comparable.length
            ? changed / comparable.length * 100
            : 0;

        document.getElementById("historyTotal")
            .textContent = history.length;

        document.getElementById("historyChanged")
            .textContent = changed;

        document.getElementById("historyRate")
            .textContent = comparable.length
                ? rate.toFixed(1) + "%"
                : "N/A";

        displayHistoryChart(history);

        displayHistoryLog(history);

    } catch (error) {

        console.error(error);

        log.textContent =
            "Unable to retrieve algorithm history.";
    }
}


function displayHistoryChart(history) {

    if (historyChartInstance) {
        historyChartInstance.destroy();
    }

    const colors = {
        observer: "#00ffcc",
        explorer: "#60a5fa",
        architect: "#fbbf24",
        dreamer: "#c084fc"
    };

    const types = Object.keys(colors);

    const datasets = types.map(type => ({

        label: type.toUpperCase(),

        data: history.map(item =>
            item.population_bias?.[type] ?? null
        ),

        borderColor: colors[type],

        backgroundColor: colors[type],

        borderWidth: 2,

        pointRadius: 3,

        pointHoverRadius: 6,

        tension: 0.25

    }));

    historyChartInstance = new Chart(
        document.getElementById("historyChart"),
        {
            type: "line",

            data: {
                labels: history.map((item, index) =>
                    index + 1
                ),

                datasets: datasets
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                interaction: {
                    mode: "index",
                    intersect: false
                },

                plugins: {
                    legend: {
                        labels: {
                            color: "#9ca3af"
                        }
                    }
                },

                scales: {

                    x: {
                        title: {
                            display: true,
                            text: "RECORDED ITERATION",
                            color: "#9ca3af"
                        },

                        ticks: {
                            color: "#9ca3af"
                        },

                        grid: {
                            color: "#ffffff08"
                        }
                    },

                    y: {
                        beginAtZero: true,

                        title: {
                            display: true,
                            text: "BIAS POINTS",
                            color: "#9ca3af"
                        },

                        ticks: {
                            color: "#9ca3af"
                        },

                        grid: {
                            color: "#ffffff08"
                        }
                    }
                }
            }
        }
    );
}


function displayHistoryLog(history) {

    const container =
        document.getElementById("historyLog");

    container.innerHTML = "";

    if (!history.length) {

        container.textContent =
            "No historical records available.";

        return;
    }

    history.slice().reverse().forEach((item, index) => {

        const row = document.createElement("div");

        row.classList.add("historyRow");

        const number = document.createElement("span");

        number.textContent =
            "#" + String(history.length - index)
                .padStart(3, "0");

        const original = document.createElement("span");

        original.textContent =
            (item.original_personality || "UNKNOWN")
                .toUpperCase();

        const assigned = document.createElement("span");

        assigned.textContent =
            "→ " + item.personality.toUpperCase();

        const status = document.createElement("span");

        if (!item.original_personality) {

            status.textContent = "UNKNOWN";

        } else if (
            item.original_personality !== item.personality
        ) {

            status.textContent = "ALTERED";

            status.style.color = "#ff647c";

        } else {

            status.textContent = "UNCHANGED";

            status.style.color = "#00ffcc";
        }

        row.append(number, original, assigned, status);

        container.appendChild(row);
    });
}


document.getElementById("refreshHistory")
    .addEventListener("click", loadAlgorithmHistory);
