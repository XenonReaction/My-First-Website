// script.js

document.addEventListener("DOMContentLoaded", () => {
    const gridElement = document.getElementById("sieve-grid");
    const runButton = document.getElementById("run-sieve-btn");

    // If we're not on primes.html, these elements may not exist.
    if (!gridElement || !runButton) {
        return;
    }

    createNumberGrid(gridElement);

    runButton.addEventListener("click", () => {
        runSieveAnimation(gridElement, runButton);
    });
});

/**
 * Creates the 10×10 grid of numbers 1–100.
 */
function createNumberGrid(gridElement) {
    gridElement.innerHTML = "";

    for (let n = 1; n <= 100; n++) {
        const cell = document.createElement("div");
        cell.classList.add("sieve-cell");
        cell.textContent = n;
        cell.dataset.number = n.toString();
        gridElement.appendChild(cell);
    }

    // Mark 1 as "not prime" (special case)
    const oneCell = getCellElement(gridElement, 1);
    if (oneCell) {
        oneCell.classList.add("not-prime");
    }
}

/**
 * Helper to get the cell for a given number.
 */
function getCellElement(gridElement, n) {
    return gridElement.querySelector(`.sieve-cell[data-number="${n}"]`);
}

/**
 * Builds the list of animation steps for the Sieve of Eratosthenes.
 * Each step is either:
 *   { type: "prime", value: p }
 *   { type: "composite", value: multiple, base: p }
 */
function buildSieveSteps(limit) {
    const isComposite = new Array(limit + 1).fill(false);
    const steps = [];

    const maxP = Math.floor(Math.sqrt(limit));

    // Classic sieve loop
    for (let p = 2; p <= maxP; p++) {
        if (!isComposite[p]) {
            // We have found a new prime
            steps.push({ type: "prime", value: p });

            // Mark multiples as composite
            for (let multiple = p * 2; multiple <= limit; multiple += p) {
                if (!isComposite[multiple]) {
                    isComposite[multiple] = true;
                    steps.push({ type: "composite", value: multiple, base: p });
                }
            }
        }
    }

    // For primes greater than sqrt(limit), we still want to "highlight" them as discovered.
    for (let p = maxP + 1; p <= limit; p++) {
        if (p >= 2 && !isComposite[p]) {
            steps.push({ type: "prime", value: p });
        }
    }

    return { steps, isComposite };
}

/**
 * Runs the animation of the sieve.
 */
function runSieveAnimation(gridElement, runButton) {
    // Prevent multiple runs at the same time
    if (runButton.disabled) {
        return;
    }

    // Reset all cells
    const allCells = gridElement.querySelectorAll(".sieve-cell");
    allCells.forEach(cell => {
        cell.classList.remove("prime", "composite", "current-prime");
        const n = parseInt(cell.dataset.number, 10);
        if (n === 1) {
            cell.classList.add("not-prime");
        } else {
            cell.classList.remove("not-prime");
        }
    });

    const limit = 100;
    const { steps, isComposite } = buildSieveSteps(limit);

    let stepIndex = 0;
    let currentPrime = null;

    runButton.disabled = true;

    function doNextStep() {
        if (stepIndex >= steps.length) {
            // Final pass: mark all remaining non-composite numbers as primes
            for (let n = 2; n <= limit; n++) {
                if (!isComposite[n]) {
                    const cell = getCellElement(gridElement, n);
                    if (cell) {
                        cell.classList.add("prime");
                    }
                }
            }

            // Clear current-prime highlight
            if (currentPrime !== null) {
                const prevCell = getCellElement(gridElement, currentPrime);
                if (prevCell) {
                    prevCell.classList.remove("current-prime");
                }
            }

            runButton.disabled = false;
            return;
        }

        const step = steps[stepIndex];

        if (step.type === "prime") {
            // Remove "current-prime" from previous prime, if any
            if (currentPrime !== null) {
                const prevCell = getCellElement(gridElement, currentPrime);
                if (prevCell) {
                    prevCell.classList.remove("current-prime");
                }
            }

            currentPrime = step.value;
            const cell = getCellElement(gridElement, step.value);
            if (cell) {
                cell.classList.add("prime");
                cell.classList.add("current-prime");
            }

            stepIndex++;
            // A bit longer pause for new primes
            setTimeout(doNextStep, 800);

        } else if (step.type === "composite") {
            const cell = getCellElement(gridElement, step.value);
            if (cell) {
                cell.classList.add("composite");
                cell.classList.remove("prime");
            }

            stepIndex++;
            // Slightly faster for marking composites
            setTimeout(doNextStep, 200);
        }
    }

    // Start the animation
    doNextStep();
}

/* ============= Header Script ============= */

// Load shared header on every page
document.addEventListener("DOMContentLoaded", () => {
    const headerPlaceholder = document.getElementById("header-placeholder");
    if (headerPlaceholder) {
        fetch("header.html")
            .then(response => response.text())
            .then(html => {
                headerPlaceholder.innerHTML = html;
            });
    }
});

