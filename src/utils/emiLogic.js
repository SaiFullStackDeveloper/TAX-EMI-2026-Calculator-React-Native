export const calculateEMI = (principal, rate, tenureYears) => {
    // E = P * r * (1+r)^n / ((1+r)^n - 1)
    // P = Principal
    // r = Monthly interest rate (annual_rate / 12 / 100)
    // n = Total months (tenureYears * 12)

    if (principal <= 0 || rate <= 0 || tenureYears <= 0) {
        return {
            monthlyEMI: 0,
            totalInterest: 0,
            totalAmount: 0
        };
    }

    const n = tenureYears * 12;
    const r = rate / 12 / 100;

    const numerator = principal * r * Math.pow(1 + r, n);
    const denominator = Math.pow(1 + r, n) - 1;

    const emi = numerator / denominator;

    const totalAmount = emi * n;
    const totalInterest = totalAmount - principal;

    return {
        monthlyEMI: Math.round(emi),
        totalInterest: Math.round(totalInterest),
        totalAmount: Math.round(totalAmount)
    };
};
