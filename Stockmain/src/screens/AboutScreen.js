import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView} from 'react-native';

export default function AboutScreen({navigation}) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={{width: 60}} />
      </View>

      <ScrollView contentContainerStyle={styles.inner}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>📦</Text>
          <Text style={styles.appName}>Stock Maintenance</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>What is Stock Maintenance?</Text>
          <Text style={styles.bodyText}>
            Stock Maintenance is a simple and powerful mobile app designed to help small and
            medium businesses manage their inventory efficiently. Track products, update prices,
            monitor quantities — all from your phone.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          {[
            '📋  View and manage your stock list',
            '➕  Add new products with images',
            '✏️   Edit prices and quantities anytime',
            '🔐  Secure mobile-based authentication',
            '☁️   Cloud-powered backend (AWS RDS)',
            '🎉  Free stock entry for all users',
          ].map((f, i) => (
            <Text key={i} style={styles.featureItem}>{f}</Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Technology Stack</Text>
          <Text style={styles.bodyText}>📱 React Native CLI</Text>
          <Text style={styles.bodyText}>🐍 Python FastAPI</Text>
          <Text style={styles.bodyText}>🗄️  MySQL on AWS RDS</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F1F5F9'},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#2563EB'},
  backText: {color: '#fff', fontSize: 15},
  headerTitle: {fontSize: 18, fontWeight: '700', color: '#fff'},
  inner: {padding: 20, paddingBottom: 40},
  logoBox: {alignItems: 'center', paddingVertical: 24},
  logoIcon: {fontSize: 64},
  appName: {fontSize: 22, fontWeight: 'bold', color: '#1E3A5F', marginTop: 12},
  version: {fontSize: 13, color: '#94A3B8', marginTop: 4},
  card: {backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, marginBottom: 16},
  sectionTitle: {fontSize: 15, fontWeight: '700', color: '#1E3A5F', marginBottom: 12},
  bodyText: {fontSize: 14, color: '#475569', lineHeight: 26},
  featureItem: {fontSize: 14, color: '#475569', lineHeight: 28},
});
