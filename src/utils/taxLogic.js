export const calculateTax = (details, regime) => {
    const {
        grossSalary = 0,
        exemptions = 0, // HRA, LTA etc. (Old Regime Only)
        otherIncome = 0, // Interest etc.
        homeLoanInterest = 0, // Max 2L for Self-occupied (Old Only)

        deduction80C = 0, // Max 1.5L (Old Only)
        deduction80D = 0, // Health Insurance (Old Only)
        deduction80CCD_1B = 0, // NPS Self Max 50k (Old Only)
        deduction80CCD_2 = 0, // NPS Employer (Allowed in Both)

        age = 30,
        isSalaried = true
    } = details;

    // --- 1. Deductions & Taxable Income ---
    let netSalary = grossSalary;
    let stdDeduction = 0;

    if (isSalaried) {
        // Standard Deduction
        // As per latest interim/final rules often 50k (Old) / 75k (New)
        stdDeduction = regime === 'new' ? 75000 : 50000;

        // Ensure Std Deduction doesn't exceed Salary
        stdDeduction = Math.min(stdDeduction, netSalary);

        // Exemptions (HRA, LTA) - Old Regime Only
        let claimedExemptions = 0;
        if (regime === 'old') {
            claimedExemptions = exemptions;
        }

        netSalary = Math.max(0, netSalary - stdDeduction - claimedExemptions);
    }

    // House Property Loss
    let housingLoss = 0;
    if (regime === 'old') {
        housingLoss = Math.min(homeLoanInterest, 200000);
    }

    // Gross Total Income
    let grossTotalIncome = netSalary + otherIncome - housingLoss;
    grossTotalIncome = Math.max(0, grossTotalIncome);

    // Chapter VI-A Deductions
    let chapterVIA = 0;
    if (regime === 'old') {
        // 80C (Max 1.5L)
        const d80C = Math.min(deduction80C, 150000);
        // 80D (Health Insurance) - Cap 1L for safety in logic
        const d80D = Math.min(deduction80D, 100000);
        // 80CCD(1B) (NPS Self) - Max 50k
        const dNPS = Math.min(deduction80CCD_1B, 50000);
        chapterVIA = d80C + d80D + dNPS;
    }
    // 80CCD(2) - NPS Employer Contribution (Targeting 10% of Basic, user inputs value)
    chapterVIA += deduction80CCD_2;

    const taxableIncome = Math.max(0, grossTotalIncome - chapterVIA);

    // --- 2. Tax Calculation ---
    let tax = 0;

    if (regime === 'new') {
        // Slabs from Image (New Tax Regime u/s 115BAC)
        // Up to 3,00,000 : Nil
        // 3L - 7L : 5%
        // 7L - 10L : 10%
        // 10L - 12L : 15%
        // 12L - 15L : 20%
        // > 15L : 30%

        const slabs = [
            { limit: 300000, rate: 0 },
            { limit: 700000, rate: 0.05 },
            { limit: 1000000, rate: 0.10 },
            { limit: 1200000, rate: 0.15 },
            { limit: 1500000, rate: 0.20 },
            { limit: Infinity, rate: 0.30 },
        ];

        let remainingIncome = taxableIncome;
        let previousLimit = 0;

        for (let slab of slabs) {
            if (remainingIncome <= 0) break;

            const currentLimit = slab.limit === Infinity ? remainingIncome + previousLimit : slab.limit;
            const slabSize = currentLimit - previousLimit;
            // Income falling in this slab
            const slabAmount = Math.min(remainingIncome, slabSize);

            tax += slabAmount * slab.rate;

            remainingIncome -= slabAmount;
            previousLimit = slab.limit;
        }

        // Rebate u/s 87A (New Regime)
        // Tax is zero if taxable income <= 7 Lakhs (as per latest standard rules matching these slabs)
        // Note: With 80C etc gone, effective tax free income is 7L + Std Deduction = 7.75L
        if (taxableIncome <= 700000) {
            tax = 0;
        } else {
            // Marginal Relief for 87A (New Regime)
            // If income is slightly > 7L, tax shouldn't exceed (Income - 7L)
            if (taxableIncome > 700000 && taxableIncome <= 727777) {
                const incomeOver7L = taxableIncome - 700000;
                if (tax > incomeOver7L) {
                    tax = incomeOver7L;
                }
            }
        }

    } else {
        // Slabs from Image (Old Tax Regime)
        // Up to 2,50,000 : Nil
        // 2.5L - 5L : 5%
        // 5L - 10L : 20%
        // > 10L : 30%

        let limit1 = 250000;
        if (age >= 60 && age < 80) limit1 = 300000;
        if (age >= 80) limit1 = 500000;

        let remainingIncome = taxableIncome;

        // 0 - limit1 : 0%
        remainingIncome -= Math.min(remainingIncome, limit1);

        if (remainingIncome > 0) {
            // limit1 - 5L : 5%
            let slabLimit2 = 500000;
            let slabSize2 = Math.max(0, slabLimit2 - limit1);
            let taxableAt5 = Math.min(remainingIncome, slabSize2);

            tax += taxableAt5 * 0.05;
            remainingIncome -= taxableAt5;
        }

        if (remainingIncome > 0) {
            // 5L - 10L : 20%
            let slabSize3 = 500000; // 10L - 5L
            let taxableAt20 = Math.min(remainingIncome, slabSize3);

            tax += taxableAt20 * 0.20;
            remainingIncome -= taxableAt20;
        }

        if (remainingIncome > 0) {
            // > 10L : 30%
            tax += remainingIncome * 0.30;
        }

        // Rebate u/s 87A (Old Regime Limit 5L)
        if (taxableIncome <= 500000) {
            tax = 0;
        }
    }

    // --- 3. Surcharge ---
    let surchargeRate = 0;

    if (regime === 'new') {
        // New Regime Surcharge
        // > 50L: 10%
        // > 1Cr: 15%
        // > 2Cr: 25% (Capped here as per image)
        if (taxableIncome > 20000000) surchargeRate = 0.25;
        else if (taxableIncome > 10000000) surchargeRate = 0.15;
        else if (taxableIncome > 5000000) surchargeRate = 0.10;

    } else {
        // Old Regime Surcharge
        // > 50L: 10%
        // > 1Cr: 15%
        // > 2Cr: 25%
        // > 5Cr: 37%
        if (taxableIncome > 50000000) surchargeRate = 0.37;
        else if (taxableIncome > 20000000) surchargeRate = 0.25;
        else if (taxableIncome > 10000000) surchargeRate = 0.15;
        else if (taxableIncome > 5000000) surchargeRate = 0.10;
    }

    let surcharge = tax * surchargeRate;
    let taxWithSurcharge = tax + surcharge;

    // --- 4. Cess ---
    // Health & Education Cess: 4% on (Tax + Surcharge)
    let cess = taxWithSurcharge * 0.04;

    let totalTax = taxWithSurcharge + cess;

    // Monthly Take Home Calculation
    const netAnnualIncome = Math.max(0, grossSalary - totalTax);
    const monthlyTakeHome = Math.round(netAnnualIncome / 12);

    return {
        tax: Math.round(tax),
        surcharge: Math.round(surcharge),
        cess: Math.round(cess),
        totalVal: Math.round(totalTax),
        taxableIncome: Math.round(taxableIncome),
        standardDeduction: stdDeduction,
        deductions: Math.round(chapterVIA + housingLoss + (regime === 'old' ? exemptions : 0)),
        monthlyTakeHome: monthlyTakeHome
    };
};
