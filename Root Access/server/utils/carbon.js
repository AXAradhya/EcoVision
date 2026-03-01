// Carbon footprint calculation utility
const carbonMap = {
    biodegradable: 0.5,
    recyclable: 2.5,
    hazardous: 1.0,
};

// Base points per waste type
const pointsMap = {
    biodegradable: 10,
    recyclable: 20,
    hazardous: 30,   // raised: hazardous segregation is harder & more impactful
};

function calculateCarbon(type, weight) {
    const rate = carbonMap[type.toLowerCase()] || 0.5;
    return parseFloat((rate * weight).toFixed(2));
}

// Simple single-value (legacy use)
function calculatePoints(type) {
    return pointsMap[type.toLowerCase()] || 10;
}

/**
 * Rich points calculation with breakdown.
 * @param {string}  type           — waste_type
 * @param {number}  weightKg       — weight in kg
 * @param {boolean} isFirstToday   — true if this is the user's first upload today
 * @param {number}  streakDays     — consecutive days with ≥1 upload (including today)
 * @returns {{ total: number, breakdown: { label: string, points: number }[] }}
 */
function calculatePointsDetailed(type, weightKg, isFirstToday = false, streakDays = 1) {
    const breakdown = [];

    // Base points
    const base = pointsMap[type.toLowerCase()] || 10;
    breakdown.push({ label: `${type} waste`, points: base });

    // Weight bonuses
    if (weightKg >= 5) {
        breakdown.push({ label: 'Heavy load (≥ 5 kg)', points: 10 });
    } else if (weightKg >= 1) {
        breakdown.push({ label: 'Bulk upload (≥ 1 kg)', points: 5 });
    }

    // First upload of the day
    if (isFirstToday) {
        breakdown.push({ label: 'Daily first upload', points: 10 });
    }

    // Streak bonus (2+ consecutive days)
    if (streakDays >= 2) {
        const streakBonus = Math.min(streakDays * 2, 20); // cap at 20
        breakdown.push({ label: `${streakDays}-day streak 🔥`, points: streakBonus });
    }

    const total = breakdown.reduce((s, b) => s + b.points, 0);
    return { total, breakdown };
}

// Equivalent impact conversions
function getEquivalents(carbonKg) {
    return {
        treesSaved: parseFloat((carbonKg / 21).toFixed(2)),
        fuelLitersSaved: parseFloat((carbonKg / 2.31).toFixed(2)),
        kmNotDriven: parseFloat((carbonKg / 0.21).toFixed(1)),
        waterLitersSaved: parseFloat((carbonKg * 1000).toFixed(0)),
    };
}

module.exports = { calculateCarbon, calculatePoints, calculatePointsDetailed, getEquivalents, carbonMap };
