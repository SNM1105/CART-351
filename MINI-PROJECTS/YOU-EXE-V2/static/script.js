
const questions = [
    {
        question: "Which environment makes you feel most comfortable?",
        answers: [
            "A quiet forest",
            "A crowded city",
            "An empty beach",
            "A familiar room"
        ]
    },
    {
        question: "When do you feel most productive?",
        answers: [
            "Early morning",
            "Afternoon",
            "Late evening",
            "After midnight"
        ]
    },
    {
        question: "Which color are you most drawn to?",
        answers: [
            "Red",
            "Blue",
            "Green",
            "Black"
        ]
    },
    {
        question: "How do you approach difficult decisions?",
        answers: [
            "Trust my instincts",
            "Analyze every possibility",
            "Ask other people",
            "Avoid deciding"
        ]
    },
    {
        question: "Which object would you choose to keep?",
        answers: [
            "An old photograph",
            "A mysterious key",
            "A broken clock",
            "An empty notebook"
        ]
    }
];

const personalityTypes = {
    observer: {
        name: "THE OBSERVER",
        description: "You are analytical, introspective, and highly aware of your surroundings. You prefer understanding the world before participating in it."
    },
    explorer: {
        name: "THE EXPLORER",
        description: "You are driven by curiosity and novelty. You seek unfamiliar experiences and resist predictable routines."
    },
    architect: {
        name: "THE ARCHITECT",
        description: "You value structure, control, and logical thinking. You tend to organize the world into systems and patterns."
    },
    dreamer: {
        name: "THE DREAMER",
        description: "You are imaginative and emotionally perceptive. You often find meaning in things that others overlook."
    }
};

// Random Classes
const answerScores = [
    {
        "A quiet forest": "observer",
        "A crowded city": "explorer",
        "An empty beach": "dreamer",
        "A familiar room": "architect"
    },
    {
        "Early morning": "architect",
        "Afternoon": "explorer",
        "Late evening": "observer",
        "After midnight": "dreamer"
    },
    {
        "Red": "explorer",
        "Blue": "observer",
        "Green": "architect",
        "Black": "dreamer"
    },
    {
        "Trust my instincts": "explorer",
        "Analyze every possibility": "architect",
        "Ask other people": "dreamer",
        "Avoid deciding": "observer"
    },
    {
        "An old photograph": "dreamer",
        "A mysterious key": "explorer",
        "A broken clock": "observer",
        "An empty notebook": "architect"
    }
];


function generatePersonality(
    answers,
    weights = [1, 1, 1, 1, 1]
) {
    const scores = {
        observer: 0,
        explorer: 0,
        architect: 0,
        dreamer: 0
    };

    answers.forEach((item, index) => {
        const category = answerScores[index]?.[item.answer];

        if (category) {
            scores[category] += weights[index];
        }
    });

    const winner = Object.keys(scores).reduce((a, b) =>
        scores[a] >= scores[b] ? a : b
    );

    const confidence = (
        85 + Math.random() * 14
    ).toFixed(1);

    return {
        type: winner,
        name: personalityTypes[winner].name,
        description: personalityTypes[winner].description,
        confidence: confidence,
        scores: scores
    };
}

let currentQuestion = 0;
let userAnswers = [];

const welcomeScreen = document.getElementById("welcomeScreen");
const questionScreen = document.getElementById("questionScreen");
const completeScreen = document.getElementById("completeScreen");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const questionText = document.getElementById("questionText");
const answersContainer = document.getElementById("answers");
const progress = document.getElementById("progress");

// Start the questionnaire
startBtn.addEventListener("click", () => {

    currentQuestion = 0;
    userAnswers = [];

    analysisReady = false;

    updateNavigationAccess();

    openSystemScreen("questionScreen");

    showQuestion();
});

function showQuestion() {
    const current = questions[currentQuestion];

    progress.textContent =
        `QUESTION ${currentQuestion + 1} / ${questions.length}`;

    questionText.textContent = current.question;

    answersContainer.innerHTML = "";

    current.answers.forEach((answer) => {
        const button = document.createElement("button");

        button.textContent = answer;
        button.classList.add("answerBtn");

        button.addEventListener("click", () => {
            selectAnswer(answer);
        });

        answersContainer.appendChild(button);
    });
}

function selectAnswer(answer) {
    userAnswers.push({
        question: questions[currentQuestion].question,
        answer: answer
    });

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        finishQuestionnaire();
    }
}

// Finish the questionnaire


async function finishQuestionnaire() {

    if (analysisInProgress) return;

    analysisInProgress = true;
    analysisReady = false;

    updateNavigationAccess();

    questionScreen.classList.add("hidden");

    completeScreen.classList.add("hidden");

    const scanningScreen =
        document.getElementById("scanningScreen");

    scanningScreen.classList.remove("hidden");

    const saveStatus =
        document.getElementById("saveStatus");

    const buttons =
        completeScreen.querySelectorAll("button");

    buttons.forEach(button => button.disabled = true);

    // Clear previous results.
    document.getElementById("personalityName")
        .textContent = "";

    document.getElementById("personalityDescription")
        .textContent = "";

    document.getElementById("confidenceValue")
        .textContent = "--";

    document.getElementById("confidenceFill")
        .style.width = "0%";

    document.getElementById("biasReport")
        .innerHTML = "";

    try {

        // Run the animation and server request together.
        const request = fetch("/submit", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                answers: userAnswers
            })

        }).then(async response => {

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error || "Analysis failed"
                );
            }

            return data;
        });

        const [requestResult] = await Promise.allSettled([
            request,
            runScanningSequence()
        ]);

        if (requestResult.status === "rejected") {

            throw requestResult.reason;
        }

        const data = requestResult.value;

        const result = data.result;

        const personality =
            personalityTypes[result.personality];

        document.getElementById("personalityName")
            .textContent = personality.name;

        document.getElementById("personalityDescription")
            .textContent = personality.description;

        document.getElementById("confidenceValue")
            .textContent = result.confidence + "%";

        document.getElementById("confidenceFill")
            .style.width = result.confidence + "%";

        saveStatus.textContent =
            "Analysis complete. Responses recorded.";

        displayBiasReport(data);

        analysisReady = true;

        buttons.forEach(button => {
            button.disabled = false;
        });

        updateSystemStatus();

    } catch (error) {

        console.error(error);

        document.getElementById("personalityName")
            .textContent = "SYSTEM ERROR";

        saveStatus.textContent =
            "Analysis failed. Check your connection.";

        document.getElementById("restartBtn")
            .disabled = false;

    } finally {

        analysisInProgress = false;

        scanningScreen.classList.add("hidden");

        completeScreen.classList.remove("hidden");

        updateNavigationAccess();
    }
}

// Restart
restartBtn.addEventListener("click", () => {

    currentQuestion = 0;

    userAnswers = [];

    openSystemScreen("welcomeScreen");
});

// Collective dashboard elements
const collectiveScreen =
    document.getElementById("collectiveScreen");

const viewCollectiveBtn =
    document.getElementById("viewCollective");

const backToResultsBtn =
    document.getElementById("backToResults");

const populationChart =
    document.getElementById("populationChart");

const totalUsers =
    document.getElementById("totalUsers");

// Retrieve saved data from Flask
async function loadCollectiveData() {
    populationChart.textContent = "Retrieving population data...";
    totalUsers.textContent = "";

    try {
        const response = await fetch("/data");

        if (!response.ok) {
            throw new Error("Could not retrieve data");
        }

        const submissions = await response.json();

        // Count each personality type
        const counts = {
            observer: 0,
            explorer: 0,
            architect: 0,
            dreamer: 0
        };

        submissions.forEach(submission => {
            if (!Array.isArray(submission.answers)) {
                return;
            }

            const result =
                generatePersonality(submission.answers);

            counts[result.type]++;
        });

        displayPopulation(counts, submissions.length);

    } catch (error) {
        console.error(error);
        populationChart.textContent =
            "Failed to retrieve population data.";
    }
}

// Generate the visualization
function displayPopulation(counts, total) {
    populationChart.innerHTML = "";

    Object.keys(counts).forEach(type => {
        const count = counts[type];

        const percentage =
            total > 0 ? (count / total) * 100 : 0;

        const container = document.createElement("div");
        container.classList.add("populationItem");

        const label = document.createElement("div");
        label.classList.add("populationLabel");

        const name = document.createElement("span");
        name.textContent = personalityTypes[type].name;

        const value = document.createElement("span");
        value.textContent = percentage.toFixed(1) + "%";

        label.appendChild(name);
        label.appendChild(value);

        const bar = document.createElement("div");
        bar.classList.add("populationBar");

        const fill = document.createElement("div");
        fill.classList.add("populationFill");

        fill.style.width = percentage + "%";

        bar.appendChild(fill);

        container.appendChild(label);
        container.appendChild(bar);

        populationChart.appendChild(container);
    });

    totalUsers.textContent =
        `TOTAL SUBJECTS ANALYZED: ${total}`;
}

// Algorithm deconstruction
const deconstructionScreen =
    document.getElementById("deconstructionScreen");

const viewDeconstructionBtn =
    document.getElementById("viewDeconstruction");

const backFromDeconstructionBtn =
    document.getElementById("backFromDeconstruction");

const deconstructionChart =
    document.getElementById("deconstructionChart");

const deconstructionTotal =
    document.getElementById("deconstructionTotal");

const algorithmExplanation =
    document.getElementById("algorithmExplanation");

let savedSubmissions = [];

async function loadDeconstructionData() {
    deconstructionChart.textContent = "Loading data...";

    try {
        const response = await fetch("/data");

        if (!response.ok) {
            throw new Error("Failed to retrieve data");
        }

        savedSubmissions = await response.json();

        applyAlgorithm("original");

    } catch (error) {
        console.error(error);
        deconstructionChart.textContent =
            "Could not retrieve data.";
    }
}

function applyAlgorithm(mode) {
    const counts = {
        observer: 0,
        explorer: 0,
        architect: 0,
        dreamer: 0
    };

    let total = 0;

    savedSubmissions.forEach(submission => {
        if (!Array.isArray(submission.answers)) {
            return;
        }

        const originalResult =
            generatePersonality(submission.answers);

        let type = originalResult.type;

        if (mode === "reverse") {
            const reversed = {
                observer: "dreamer",
                explorer: "architect",
                architect: "explorer",
                dreamer: "observer"
            };

            type = reversed[type];
        }

        if (mode === "shift") {
            const shifted = {
                observer: "explorer",
                explorer: "architect",
                architect: "dreamer",
                dreamer: "observer"
            };

            type = shifted[type];
        }

        counts[type]++;
        total++;
    });

    displayDeconstruction(counts, total);

    const explanations = {
        original:
            "Original: Each answer is interpreted using the initial arbitrary classification rules.",

        reverse:
            "Reverse: The personality labels are swapped. The underlying answers remain identical.",

        shift:
            "Shift: Every personality category is reassigned to another category. No new data was collected."
    };

    algorithmExplanation.textContent = explanations[mode];
}

function displayDeconstruction(counts, total) {
    deconstructionChart.innerHTML = "";

    Object.keys(counts).forEach(type => {
        const percentage =
            total > 0 ? (counts[type] / total) * 100 : 0;

        const container = document.createElement("div");
        container.classList.add("populationItem");

        const label = document.createElement("div");
        label.classList.add("populationLabel");

        const name = document.createElement("span");
        name.textContent = personalityTypes[type].name;

        const value = document.createElement("span");
        value.textContent = percentage.toFixed(1) + "%";

        label.appendChild(name);
        label.appendChild(value);

        const bar = document.createElement("div");
        bar.classList.add("populationBar");

        const fill = document.createElement("div");
        fill.classList.add("populationFill");

        fill.style.width = percentage + "%";

        bar.appendChild(fill);

        container.appendChild(label);
        container.appendChild(bar);

        deconstructionChart.appendChild(container);
    });

    deconstructionTotal.textContent =
        `UNCHANGED DATASET: ${total} SUBMISSIONS`;
}

document.getElementById("originalAlgorithm")
    .addEventListener("click", () => {
        applyAlgorithm("original");
    });

document.getElementById("reverseAlgorithm")
    .addEventListener("click", () => {
        applyAlgorithm("reverse");
    });

document.getElementById("shiftAlgorithm")
    .addEventListener("click", () => {
        applyAlgorithm("shift");
    });

    const databaseScreen =
    document.getElementById("databaseScreen");

const queryResults =
    document.getElementById("queryResults");

const queryTotal =
    document.getElementById("queryTotal");

// Execute query button
document.getElementById("executeQuery")
    .addEventListener("click", executeDatabaseQuery);


// Query MongoDB through Flask
async function executeDatabaseQuery() {

    const personality =
        document.getElementById("personalityFilter").value;

    const color =
        document.getElementById("colorFilter").value;

    const params = new URLSearchParams({
        personality: personality,
        color: color
    });

    queryResults.textContent = "Searching database...";
    queryTotal.textContent = "";

    try {

        const response = await fetch(
            `/query?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Query failed");
        }

        const data = await response.json();

        displayQueryResults(data.results);

        queryTotal.textContent =
            `${data.total} MATCHING RECORDS FOUND`;

    } catch (error) {

        console.error(error);

        queryResults.textContent =
            "Database query failed.";
    }
}


// Display matching submissions
function displayQueryResults(results) {

    queryResults.innerHTML = "";

    if (results.length === 0) {

        queryResults.textContent =
            "No matching records found.";

        return;
    }

    results.forEach((submission, index) => {

        const card = document.createElement("div");
        card.classList.add("databaseCard");

        const subject = document.createElement("p");
        subject.classList.add("subjectLabel");
        subject.textContent =
            `QUERY RESULT ${String(index + 1).padStart(3, "0")}`;

        const name = document.createElement("h3");
        name.textContent =
            personalityTypes[submission.personality]?.name
            || "UNKNOWN";

        const confidence = document.createElement("p");
        confidence.textContent =
            `Simulated confidence: ${submission.confidence}%`;

        card.appendChild(subject);
        card.appendChild(name);
        card.appendChild(confidence);

        submission.answers.forEach(item => {

            const answer = document.createElement("p");
            answer.classList.add("databaseAnswer");

            answer.textContent = item.answer;

            card.appendChild(answer);
        });

        queryResults.appendChild(card);
    });
}

const laboratoryScreen =
    document.getElementById("laboratoryScreen");

const weightControls =
    document.getElementById("weightControls");

let labWeights = [1, 1, 1, 1, 1];

let labSubmissions = [];

const weightNames = [
    "Environment",
    "Productivity",
    "Favorite Color",
    "Decision Making",
    "Object Preference"
];

// Generate the sliders dynamically
function createWeightControls() {

    weightControls.innerHTML = "";

    weightNames.forEach((name, index) => {

        const container = document.createElement("div");
        container.classList.add("weightControl");

        const label = document.createElement("label");
        label.textContent = name;

        const value = document.createElement("span");
        value.textContent = labWeights[index] + "x";

        const header = document.createElement("div");
        header.classList.add("weightHeader");

        header.appendChild(label);
        header.appendChild(value);

        const slider = document.createElement("input");

        slider.type = "range";
        slider.min = 1;
        slider.max = 10;
        slider.step = 1;
        slider.value = labWeights[index];

        slider.setAttribute("aria-label", name);

        slider.addEventListener("input", () => {

            labWeights[index] = Number(slider.value);

            value.textContent = slider.value + "x";

            updateLaboratory();
        });

        container.appendChild(header);
        container.appendChild(slider);

        weightControls.appendChild(container);
    });
}


// Retrieve the original JSON dataset
async function loadLabData() {

    labSubmissions = [];

    document.getElementById("labChart").textContent =
        "Loading dataset...";

    try {

        const response = await fetch("/data");

        if (!response.ok) {
            throw new Error("Could not retrieve dataset");
        }

        labSubmissions = await response.json();

        updateLaboratory();

    } catch (error) {

        console.error(error);

        document.getElementById("labChart").textContent =
            "Unable to load population data.";
    }
}


// Reset all weights
document.getElementById("resetWeights")
    .addEventListener("click", () => {

        labWeights = [1, 1, 1, 1, 1];

        createWeightControls();

        updateLaboratory();
    });


// Recalculate individual and collective results
function updateLaboratory() {

    const original = generatePersonality(userAnswers);

    const modified = generatePersonality(
        userAnswers,
        labWeights
    );

    document.getElementById("labOriginalType").textContent =
        "Equal-weight classification: " + original.name;

    document.getElementById("labNewType").textContent =
        modified.name;

    const status =
        document.getElementById("labChangeStatus");

    if (original.type !== modified.type) {

        status.textContent =
            "CLASSIFICATION ALTERED — SAME ANSWERS.";

        status.style.color = "#ff647c";

    } else {

        status.textContent =
            "CLASSIFICATION UNCHANGED.";

        status.style.color = "#00ffcc";
    }

    const counts = {
        observer: 0,
        explorer: 0,
        architect: 0,
        dreamer: 0
    };

    let changedCount = 0;

    labSubmissions.forEach(submission => {

        const originalResult = generatePersonality(
            submission.answers
        );

        const modifiedResult = generatePersonality(
            submission.answers,
            labWeights
        );

        counts[modifiedResult.type]++;

        if (originalResult.type !== modifiedResult.type) {
            changedCount++;
        }
    });

    displayLabChart(counts, changedCount);
}


// Display the recalculated population
function displayLabChart(counts, changedCount) {

    const chart = document.getElementById("labChart");

    chart.innerHTML = "";

    const total = labSubmissions.length;

    Object.keys(counts).forEach(type => {

        const percentage =
            total > 0 ? counts[type] / total * 100 : 0;

        const container = document.createElement("div");
        container.classList.add("populationItem");

        const label = document.createElement("div");
        label.classList.add("populationLabel");

        const name = document.createElement("span");
        name.textContent = personalityTypes[type].name;

        const value = document.createElement("span");
        value.textContent = percentage.toFixed(1) + "%";

        label.appendChild(name);
        label.appendChild(value);

        const bar = document.createElement("div");
        bar.classList.add("populationBar");

        const fill = document.createElement("div");
        fill.classList.add("populationFill");

        fill.style.width = percentage + "%";

        bar.appendChild(fill);

        container.appendChild(label);
        container.appendChild(bar);

        chart.appendChild(container);
    });

    document.getElementById("labTotal").textContent =
        `${changedCount} OF ${total} SUBMISSIONS RECLASSIFIED.
        ZERO ORIGINAL ANSWERS MODIFIED.`;
}


function displayBiasReport(data) {

    const container =
        document.getElementById("biasReport");

    container.innerHTML = "";

    const original =
        personalityTypes[data.result.original_personality];

    const final =
        personalityTypes[data.result.personality];

    const heading = document.createElement("h3");

    heading.textContent = "POPULATION INFLUENCE";

    container.appendChild(heading);

    const population = document.createElement("p");

    population.textContent =
        `Previous submissions analyzed: ${data.population_size}`;

    container.appendChild(population);

    const originalLabel = document.createElement("p");

    originalLabel.textContent =
        `Without population bias: ${original.name}`;

    container.appendChild(originalLabel);

    const finalLabel = document.createElement("p");

    finalLabel.textContent =
        `With population bias: ${final.name}`;

    container.appendChild(finalLabel);

    Object.entries(data.bias).forEach(([type, bias]) => {

        const row = document.createElement("p");

        row.textContent =
            `${personalityTypes[type].name}: +${bias} points`;

        container.appendChild(row);
    });

    const conclusion = document.createElement("p");

    conclusion.textContent =
        data.result.original_personality !==
        data.result.personality

        ? "Your classification was altered by previous submissions."

        : "Population bias did not change your classification.";

    conclusion.style.color = "#00ffcc";

    container.appendChild(conclusion);

    const disclaimer = document.createElement("p");

    disclaimer.textContent =
        "This is an artistic simulation, not a psychological assessment. Confidence scores are randomly generated.";

    container.appendChild(disclaimer);
}
