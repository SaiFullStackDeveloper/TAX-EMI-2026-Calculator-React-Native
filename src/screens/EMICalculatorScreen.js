import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';
import { calculateEMI } from '../utils/emiLogic';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function EMICalculatorScreen() {
    const insets = useSafeAreaInsets();
    const [amount, setAmount] = useState('');
    const [interest, setInterest] = useState('');
    const [tenure, setTenure] = useState('');

    const [result, setResult] = useState(null);

    const handleCalculate = () => {
        const p = parseFloat(amount);
        const r = parseFloat(interest);
        const t = parseFloat(tenure);

        if (!p || !r || !t) {
            // Basic validation
            return;
        }

        const emiResult = calculateEMI(p, r, t);
        setResult(emiResult);
    };

    const clear = () => {
        setAmount('');
        setInterest('');
        setTenure('');
        setResult(null);
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[theme.colors.secondary, theme.colors.background]} // Using secondary color for EMI
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.background}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>EMI Calculator</Text>
                        <Text style={styles.headerSubtitle}>Plan your loans effectively</Text>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Loan Amount (₹)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 5000000"
                                placeholderTextColor={theme.colors.textSecondary}
                                keyboardType="numeric"
                                value={amount}
                                onChangeText={setAmount}
                            />
                        </View>

                        <View style={styles.row}>
                            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                                <Text style={styles.label}>Interest Rate (%)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. 8.5"
                                    placeholderTextColor={theme.colors.textSecondary}
                                    keyboardType="numeric"
                                    value={interest}
                                    onChangeText={setInterest}
                                />
                            </View>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Tenure (Years)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. 20"
                                    placeholderTextColor={theme.colors.textSecondary}
                                    keyboardType="numeric"
                                    value={tenure}
                                    onChangeText={setTenure}
                                />
                            </View>
                        </View>

                        <TouchableOpacity style={styles.button} onPress={handleCalculate}>
                            <LinearGradient
                                colors={[theme.colors.secondary, '#018786']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientButton}
                            >
                                <Text style={styles.buttonText}>Calculate EMI</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        {result && (
                            <TouchableOpacity style={styles.clearButton} onPress={clear}>
                                <Text style={styles.clearButtonText}>Reset</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {result && (
                        <View style={styles.resultCard}>
                            <View style={styles.mainResult}>
                                <Text style={styles.mainResultLabel}>Monthly EMI</Text>
                                <Text style={styles.mainResultValue}>₹ {result.monthlyEMI.toLocaleString()}</Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Principal Amount</Text>
                                <Text style={styles.resultValue}>₹ {parseFloat(amount).toLocaleString()}</Text>
                            </View>

                            <View style={styles.resultRow}>
                                <Text style={styles.resultLabel}>Total Interest</Text>
                                <Text style={styles.resultValue}>₹ {result.totalInterest.toLocaleString()}</Text>
                            </View>

                            <View style={[styles.resultRow, styles.totalRow]}>
                                <Text style={styles.totalLabel}>Total Amount Payable</Text>
                                <Text style={styles.totalValue}>₹ {result.totalAmount.toLocaleString()}</Text>
                            </View>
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
        opacity: 0.8,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: theme.spacing.m,
    },
    header: {
        marginBottom: theme.spacing.l,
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
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    label: {
        ...theme.typography.body,
        marginBottom: theme.spacing.s,
        fontWeight: '500',
        fontSize: 14,
        color: theme.colors.textSecondary,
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
        color: '#000', // Black text on secondary color usually looks better or check contrast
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
        color: theme.colors.textSecondary,
        fontWeight: '600',
    },
    resultCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    mainResult: {
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    mainResultLabel: {
        color: theme.colors.secondary,
        fontSize: 16,
        marginBottom: 8,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    mainResultValue: {
        color: theme.colors.secondary,
        fontSize: 32,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginBottom: theme.spacing.m,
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
    totalRow: {
        marginTop: theme.spacing.s,
        paddingTop: theme.spacing.s,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
    },
    totalLabel: {
        color: theme.colors.secondary,
        fontWeight: 'bold',
        fontSize: 18,
    },
    totalValue: {
        color: theme.colors.secondary,
        fontWeight: 'bold',
        fontSize: 20,
    },
});
