import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/src/theme/colors';

export default function HelpSupportScreen() {
    const router = useRouter();

    const contactMethods = [
        { icon: 'mail', label: 'Email Support', val: 'support@queuepro.com', action: () => Linking.openURL('mailto:support@queuepro.com') },
        { icon: 'call', label: 'Phone Call', val: '+1 (555) 000-1111', action: () => Linking.openURL('tel:+15550001111') },
        { icon: 'chatbubbles', label: 'Live Chat', val: 'Available 24/7', action: () => Alert.alert('Chat', 'Connecting to agent...') },
    ];

    const faqs = [
        { q: 'How do I join a queue?', a: 'Go to the home tab, find a service center, and click "Join Queue".' },
        { q: 'Can I cancel a booking?', a: 'Yes, go to your active items and select "Leave Queue" or cancel the appointment.' },
        { q: 'What payment methods are accepted?', a: 'We accept Visa, Mastercard, and Wallet payments.' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help & Support</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Contact Us</Text>
                <View style={styles.contactCard}>
                    {contactMethods.map((method, i) => (
                        <TouchableOpacity 
                            key={i} 
                            style={[styles.contactRow, i < contactMethods.length - 1 && styles.rowBorder]}
                            onPress={method.action}
                        >
                            <View style={styles.iconBox}>
                                <Ionicons name={method.icon as any} size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.methodInfo}>
                                <Text style={styles.methodLabel}>{method.label}</Text>
                                <Text style={styles.methodVal}>{method.val}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color={COLORS.border} />
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Frequently Asked Questions</Text>
                {faqs.map((faq, i) => (
                    <View key={i} style={styles.faqItem}>
                        <Text style={styles.faqQ}>{faq.q}</Text>
                        <Text style={styles.faqA}>{faq.a}</Text>
                    </View>
                ))}
                
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        gap: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.small,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    content: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
    },
    contactCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        paddingHorizontal: 16,
        ...SHADOWS.small,
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        gap: 12,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#EEF2FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    methodInfo: {
        flex: 1,
    },
    methodLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    methodVal: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    faqItem: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    faqQ: {
        fontSize: 15,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    faqA: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 20,
    }
});
