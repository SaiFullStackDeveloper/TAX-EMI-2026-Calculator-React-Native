import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Switch, ScrollView, KeyboardAvoidingView, Platform, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { calculateTax } from '../utils/taxLogic';
import { theme } from '../styles/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const InputField = ({ label, value, onChange, placeholder, disabled = false, subtext, icon }) => (
    <View style={[styles.inputGroup, disabled && styles.inputDisabled]}>
        <Text style={styles.label}>{label}</Text>
        {subtext && <Text style={styles.subtext}>{subtext}</Text>}
        <View style={styles.inputContainer}>
            {icon && <MaterialCommunityIcons name={icon} size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />}
            <TextInput
                style={[styles.input, icon && { paddingLeft: 40 }]}
                placeholder={placeholder}
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
                value={value}
                onChangeText={onChange}
                editable={!disabled}
            />
        </View>
    </View>
);

const SectionHeader = ({ title }) => (
    <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionLine} />
    </View>
);

export default function TaxCalculatorScreen() {
    const insets = useSafeAreaInsets();

    // Core details
    const [regime, setRegime] = useState('new');
    const [isSalaried, setIsSalaried] = useState(true);
    const [age, setAge] = useState('');

    // Income
    const [grossSalary, setGrossSalary] = useState('');
    const [exemptions, setExemptions] = useState(''); // HRA, LTA
    const [otherIncome, setOtherIncome] = useState('');
    const [homeLoanInterest, setHomeLoanInterest] = useState('');

    // Deductions
    const [deduction80C, setDeduction80C] = useState('');
    const [deduction80D, setDeduction80D] = useState('');
    const [deduction80CCD_1B, setDeduction80CCD_1B] = useState(''); // NPS Self
    const [deduction80CCD_2, setDeduction80CCD_2] = useState(''); // NPS Employer
    const [deductionOther, setDeductionOther] = useState(''); // Combined 80G, 80TTA etc

    const [result, setResult] = useState(null);

    const handleCalculate = () => {
        const details = {
            grossSalary: parseFloat(grossSalary) || 0,
            exemptions: parseFloat(exemptions) || 0,
            otherIncome: parseFloat(otherIncome) || 0,
            homeLoanInterest: parseFloat(homeLoanInterest) || 0,

            deduction80C: parseFloat(deduction80C) || 0,
            deduction80D: parseFloat(deduction80D) || 0,
            deduction80CCD_1B: parseFloat(deduction80CCD_1B) || 0,
            deduction80CCD_2: parseFloat(deduction80CCD_2) || 0,

            age: parseFloat(age) || 30,
            isSalaried
        };

        const taxResult = calculateTax(details, regime);
        setResult(taxResult);
    };

    const clear = () => {
        setGrossSalary('');
        setExemptions('');
        setOtherIncome('');
        setHomeLoanInterest('');
        setDeduction80C('');
        setDeduction80D('');
        setDeduction80CCD_1B('');
        setDeduction80CCD_2('');
        setDeductionOther('');
        setResult(null);
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[theme.colors.primaryDark, theme.colors.background]}
                style={styles.background}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: 100 }]}
                    showsVerticalScrollIndicator={false}
                >

                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Income Tax</Text>
                        <Text style={styles.headerSubtitle}>FY 2026-27 (Budget)</Text>
                    </View>

                    <View style={styles.card}>

                        {/* 1. Basic Settings */}
                        <View style={styles.segmentContainer}>
                            <TouchableOpacity
                                style={[styles.segmentButton, regime === 'new' && styles.segmentActive]}
                                onPress={() => setRegime('new')}
                            >
                                <Text style={[styles.segmentText, regime === 'new' && styles.segmentTextActive]}>New Regime</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.segmentButton, regime === 'old' && styles.segmentActive]}
                                onPress={() => setRegime('old')}
                            >
                                <Text style={[styles.segmentText, regime === 'old' && styles.segmentTextActive]}>Old Regime</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>Salaried Employee</Text>
                            <Switch
                                trackColor={{ false: theme.colors.surfaceLight, true: theme.colors.primary }}
                                thumbColor={isSalaried ? "#fff" : "#f4f3f4"}
                                onValueChange={setIsSalaried}
                                value={isSalaried}
                            />
                        </View>

                        {regime === 'old' && (
                            <InputField
                                label="Age (Years)"
                                value={age}
                                onChange={setAge}
                                placeholder="e.g. 30 (Affects Slabs)"
                                icon="account"
                            />
                        )}

                        {/* 2. Income Details */}
                        <SectionHeader title="Income Sources" />

                        <InputField
                            label="Gross Salary / Income"
                            value={grossSalary}
                            onChange={setGrossSalary}
                            placeholder="Basic + DA + HRA + Allowances"
                            icon="cash"
                        />

                        {regime === 'old' && isSalaried && (
                            <InputField
                                label="Exemptions (HRA, LTA, etc.)"
                                value={exemptions}
                                onChange={setExemptions}
                                placeholder="Total exempted allowances"
                                subtext="Less from Gross Salary under Sec 10"
                                icon="minus-circle-outline"
                            />
                        )}

                        <InputField
                            label="Income from Other Sources"
                            value={otherIncome}
                            onChange={setOtherIncome}
                            placeholder="Interest, Dividend, Freelance"
                            icon="bank-plus"
                        />

                        {regime === 'old' && (
                            <InputField
                                label="Interest on Home Loan"
                                value={homeLoanInterest}
                                onChange={setHomeLoanInterest}
                                placeholder="Self Occupied Property (Max 2L)"
                                subtext="Loss from House Property (Sec 24)"
                                icon="home-analytics"
                            />
                        )}

                        {/* 3. Deductions */}
                        <SectionHeader title="Deductions (Chapter VI-A)" />

                        {regime === 'old' ? (
                            <>
                                <InputField
                                    label="Sec 80C (LIC, PF, PPF, ELSS)"
                                    value={deduction80C}
                                    onChange={setDeduction80C}
                                    placeholder="Max limit ₹1.5 Lakhs"
                                    icon="shield-check"
                                />
                                <InputField
                                    label="Sec 80D (Medical Insurance)"
                                    value={deduction80D}
                                    onChange={setDeduction80D}
                                    placeholder="Self + Parents Premium"
                                    icon="medical-bag"
                                />
                                <InputField
                                    label="Sec 80CCD(1B) (NPS Self)"
                                    value={deduction80CCD_1B}
                                    onChange={setDeduction80CCD_1B}
                                    placeholder="Additional Max ₹50,000"
                                    icon="piggy-bank"
                                />
                            </>
                        ) : (
                            <Text style={styles.infoText}>
                                Most deductions (80C, 80D, HRA) are NOT available in New Regime. Only 80CCD(2) and Standard Deduction apply.
                            </Text>
                        )}

                        <InputField
                            label="Sec 80CCD(2) (NPS Employer)"
                            value={deduction80CCD_2}
                            onChange={setDeduction80CCD_2}
                            placeholder="Employer Contribution (Max 10%)"
                            icon="briefcase-plus"
                        />

                        <TouchableOpacity style={styles.button} onPress={handleCalculate}>
                            <LinearGradient
                                colors={[theme.colors.primary, theme.colors.primaryDark]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientButton}
                            >
                                <Text style={styles.buttonText}>Calculate Tax</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        {result && (
                            <TouchableOpacity style={styles.clearButton} onPress={clear}>
                                <Text style={styles.clearButtonText}>Clear & Reset</Text>
                            </TouchableOpacity>
                        )}

                    </View>

                    {result && (
                        <View style={styles.resultCard}>
                            <Text style={styles.resultTitle}>Detail Tax Breakdown</Text>

                            {/* Monthly Take Home Highlight */}
                            <LinearGradient
                                colors={[theme.colors.secondary, '#018786']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.takeHomeContainer}
                            >
                                <Text style={styles.takeHomeLabel}> Monthly Take Home </Text>
                                <Text style={styles.takeHomeValue}>₹ {result.monthlyTakeHome.toLocaleString()}</Text>
                                <Text style={styles.takeHomeSubtext}>(Approx based on annual tax)</Text>
                            </LinearGradient>

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Standard Deduction</Text>
                                <Text style={styles.resultValue}>- ₹ {result.standardDeduction.toLocaleString()}</Text>
                            </View>

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Other Deductions</Text>
                                <Text style={styles.resultValue}>- ₹ {result.deductions.toLocaleString()}</Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Net Taxable Income</Text>
                                <Text style={styles.resultValue}>₹ {result.taxableIncome.toLocaleString()}</Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Income Tax</Text>
                                <Text style={styles.resultValue}>₹ {result.tax.toLocaleString()}</Text>
                            </View>

                            {result.surcharge > 0 && (
                                <View style={styles.resultRow}>
                                    <Text style={styles.resultLabel}>Surcharge</Text>
                                    <Text style={styles.resultValue}>₹ {result.surcharge.toLocaleString()}</Text>
                                </View>
                            )}

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Cess (4%)</Text>
                                <Text style={styles.resultValue}>₹ {result.cess.toLocaleString()}</Text>
                            </View>

                            <LinearGradient
                                colors={['rgba(187, 134, 252, 0.1)', 'rgba(187, 134, 252, 0.05)']}
                                style={styles.totalContainer}
                            >
                                <Text style={styles.totalLabel}>Total Tax Payable</Text>
                                <Text style={styles.totalValue}>₹ {result.totalVal.toLocaleString()}</Text>
                            </LinearGradient>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 300,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: theme.spacing.m,
    },
    header: {
        marginBottom: theme.spacing.m,
        alignItems: 'center',
    },
    headerTitle: {
        ...theme.typography.h1,
        textAlign: 'center',
    },
    headerSubtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        marginTop: theme.spacing.xs,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: theme.spacing.m,
    },
    inputGroup: {
        marginBottom: theme.spacing.m,
    },
    inputDisabled: {
        opacity: 0.5,
    },
    label: {
        ...theme.typography.body,
        marginBottom: 6,
        fontWeight: '500',
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    subtext: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginBottom: 6,
        fontStyle: 'italic',
    },
    inputContainer: {
        position: 'relative',
        justifyContent: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: 12,
        zIndex: 1,
    },
    input: {
        backgroundColor: theme.colors.surfaceLight,
        borderRadius: theme.borderRadius.m,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 12,
        color: theme.colors.text,
        fontSize: 16,
        fontWeight: '600',
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: theme.spacing.m,
    },
    sectionTitle: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        fontSize: 16,
        marginRight: theme.spacing.s,
    },
    sectionLine: {
        flex: 1,
        height: 1,
        backgroundColor: theme.colors.border,
    },
    infoText: {
        color: theme.colors.textSecondary,
        fontSize: 13,
        fontStyle: 'italic',
        marginBottom: theme.spacing.m,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 10,
        borderRadius: 8,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    segmentContainer: {
        flexDirection: 'row',
        backgroundColor: theme.colors.surfaceLight,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.l,
        padding: 4,
    },
    segmentButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: theme.borderRadius.s,
    },
    segmentActive: {
        backgroundColor: theme.colors.primary,
    },
    segmentText: {
        color: theme.colors.textSecondary,
        fontWeight: '600',
        fontSize: 14,
    },
    segmentTextActive: {
        color: '#fff',
    },
    button: {
        marginTop: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
        overflow: 'hidden',
    },
    gradientButton: {
        paddingVertical: 14,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    clearButton: {
        marginTop: theme.spacing.m,
        alignItems: 'center',
        padding: theme.spacing.s,
    },
    clearButtonText: {
        color: theme.colors.error,
        fontWeight: '600',
    },
    resultCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    resultTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
        textAlign: 'center',
        fontSize: 20,
    },
    resultRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.s,
    },
    resultLabel: {
        color: theme.colors.textSecondary,
        fontSize: 15,
    },
    resultValue: {
        color: theme.colors.text,
        fontSize: 15,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: theme.spacing.m,
    },
    // New Styles for Take Home
    takeHomeContainer: {
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        alignItems: 'center',
        marginBottom: theme.spacing.l,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    takeHomeLabel: {
        color: '#000',
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        opacity: 0.8,
    },
    takeHomeValue: {
        color: '#000',
        fontSize: 32,
        fontWeight: '900',
        marginVertical: 4,
    },
    takeHomeSubtext: {
        color: '#000',
        fontSize: 12,
        fontStyle: 'italic',
        opacity: 0.7,
    },
    totalContainer: {
        marginTop: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(187, 134, 252, 0.3)',
    },
    totalLabel: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    totalValue: {
        color: theme.colors.primary,
        fontSize: 24,
        fontWeight: 'bold',
    },
});
