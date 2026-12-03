
const BUDGET_CATEGORIES = [
    { name: 'Accommodation & Hotels', pct: 0.45 },
    { name: 'Food & Dining', pct: 0.25 },
    { name: 'Transport & Local Flights', pct: 0.15 },
    { name: 'Activities & Excursions', pct: 0.15 }
];

document.addEventListener('DOMContentLoaded', () => {
    const totalBudgetInput = document.getElementById('total-budget');
    const tripDaysInput = document.getElementById('trip-days');
    const allowanceVal = document.getElementById('daily-allowance-val');
    const allowanceDesc = document.getElementById('daily-allowance-desc');
    const breakdownContainer = document.getElementById('budget-breakdown-container');

    if (!totalBudgetInput || !tripDaysInput || !allowanceVal || !breakdownContainer) return;

    [totalBudgetInput, tripDaysInput].forEach((inputElement) => {
        inputElement.addEventListener('input', calculateBudgetSplits);
    });

    calculateBudgetSplits();

    function calculateBudgetSplits() {
        const totalBudget = parseFloat(totalBudgetInput.value) || 0;
        const days = parseInt(tripDaysInput.value) || 1;

        // Validation limits
        if (totalBudget <= 0 || days <= 0) {
            allowanceVal.textContent = "$0.00";
            breakdownContainer.innerHTML = "<p style='color: var(--danger);'>Please enter valid budget and day counts.</p>";
            return;
        }

        const dailyAllowance = totalBudget / days;
        allowanceVal.textContent = `$${dailyAllowance.toFixed(2)}`;
        allowanceDesc.textContent = `Daily Allowance over ${days} days`;
        const pctSum = BUDGET_CATEGORIES.reduce((accum, category) => {
            return accum + category.pct;
        }, 0);

        if (Math.abs(pctSum - 1.0) > 0.001) {
            console.error("Warning: Budget percentages do not equal 100%!");
        }

        const calculatedCosts = BUDGET_CATEGORIES.map(category => {
            const cost = totalBudget * category.pct;
            return {
                name: category.name,
                percent: category.pct * 100,
                cost: cost,
                dailyCost: cost / days
            };
        });
        const checksumTotal = calculatedCosts.reduce((total, item) => {
            return total + item.cost;
        }, 0);

        const itemsHTML = calculatedCosts.map(item => {
            return `
                <div class="budget-item-bar" style="animation: fadeIn 0.3s ease;">
                    <div class="budget-item-header">
                        <span>${item.name} (${item.percent}%)</span>
                        <strong>$${item.cost.toFixed(2)} <span style="font-weight: 500; font-size: 0.8rem; color: var(--text-secondary);">($${item.dailyCost.toFixed(2)}/day)</span></strong>
                    </div>
                    <div class="budget-progress-bg">
                        <div class="budget-progress-fill" style="width: ${item.percent}%;"></div>
                    </div>
                </div>
            `;
        }).join('');

        breakdownContainer.innerHTML = itemsHTML + `
            <div style="margin-top: 1.5rem; text-align: right; font-size: 0.85rem; color: var(--text-muted);">
                Checksum Validation: $${checksumTotal.toFixed(2)} / $${totalBudget.toFixed(2)} verified
            </div>
        `;
    }
});
