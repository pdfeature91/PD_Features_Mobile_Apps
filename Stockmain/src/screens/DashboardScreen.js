import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ScrollView,
} from 'react-native';
import {useAuth} from '../context/AuthContext';

const MENU = [
  {icon: '🛒', title: 'Add New Stock', desc: 'Add products to your inventory', action: 'add'},
  {icon: '📊', title: 'Stock List', desc: 'View, edit & manage your stocks', action: 'list'},
  {icon: '💡', title: 'About Us', desc: 'Learn more about this app', action: 'about'},
];

const STATS = [
  {icon: '📦', label: 'Products'},
  {icon: '📈', label: 'Track Prices'},
  {icon: '🔔', label: 'Updates'},
];

export default function DashboardScreen({navigation}) {
  const {user, logout} = useAuth();

  const handleMenu = action => {
    if (action === 'add') user ? navigation.navigate('AddStock') : navigation.navigate('SignIn');
    else if (action === 'list') user ? navigation.navigate('StockList') : navigation.navigate('SignIn');
    else navigation.navigate('About');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#C81D1D" barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.appTitle}>📦 StockMate</Text>
              <Text style={styles.appSubtitle}>Smart Inventory Manager</Text>
            </View>
            {user && (
              <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            )}
          </View>

          {user && (
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.mobile?.slice(-2)}</Text>
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.profileMobile}>{user.mobile}</Text>
                <Text style={styles.profileBusiness}>{user.business_type} · {user.country}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {STATS.map(s => (
            <View key={s.label} style={styles.statBox}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerBadge}>FREE</Text>
            <Text style={styles.bannerTitle}>Stock Entry is 100% Free!</Text>
            <Text style={styles.bannerSub}>Add products, track prices & manage inventory with ease.</Text>
          </View>
          <Text style={styles.bannerEmoji}>🎁</Text>
        </View>

        {/* Menu */}
        <Text style={styles.sectionLabel}>Quick Actions</Text>
        <View style={styles.menuGrid}>
          {MENU.map((m, i) => (
            <TouchableOpacity
              key={m.action}
              style={styles.menuCard}
              onPress={() => handleMenu(m.action)}
              activeOpacity={0.85}>
              <View style={styles.menuIconBox}>
                <Text style={styles.menuIcon}>{m.icon}</Text>
              </View>
              <View style={styles.menuTextBlock}>
                <Text style={styles.menuTitle}>{m.title}</Text>
                <Text style={styles.menuDesc}>{m.desc}</Text>
              </View>
              <View style={styles.menuArrow}>
                <Text style={styles.menuArrowText}>→</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>StockMate © 2025 · All rights reserved</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FFF5F5'},

  // Header
  header: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  headerTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'},
  appTitle: {fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: 0.5},
  appSubtitle: {fontSize: 12, color: '#FECACA', marginTop: 2},
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
  },
  logoutText: {color: '#fff', fontSize: 12, fontWeight: '700'},
  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14,
    padding: 12, marginTop: 18, gap: 12,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: {fontSize: 15, fontWeight: '800', color: '#EF4444'},
  profileMobile: {fontSize: 14, fontWeight: '700', color: '#fff'},
  profileBusiness: {fontSize: 12, color: '#FECACA', marginTop: 2},

  // Stats
  statsRow: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: -18,
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    elevation: 6, shadowColor: '#EF4444', shadowOpacity: 0.15, shadowRadius: 10,
  },
  statBox: {flex: 1, alignItems: 'center'},
  statIcon: {fontSize: 24, marginBottom: 4},
  statLabel: {fontSize: 11, color: '#64748B', fontWeight: '600'},

  // Banner
  banner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EF4444', marginHorizontal: 16, marginTop: 20,
    borderRadius: 18, padding: 18,
    elevation: 4, shadowColor: '#EF4444', shadowOpacity: 0.3, shadowRadius: 8,
  },
  bannerLeft: {flex: 1},
  bannerBadge: {
    alignSelf: 'flex-start', backgroundColor: '#fff',
    color: '#EF4444', fontSize: 10, fontWeight: '800',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginBottom: 6,
    overflow: 'hidden',
  },
  bannerTitle: {fontSize: 15, fontWeight: '800', color: '#fff'},
  bannerSub: {fontSize: 12, color: '#FECACA', marginTop: 4, lineHeight: 18},
  bannerEmoji: {fontSize: 44, marginLeft: 12},

  // Menu
  sectionLabel: {fontSize: 14, fontWeight: '700', color: '#64748B', marginHorizontal: 16, marginTop: 24, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1},
  menuGrid: {paddingHorizontal: 16, gap: 12},
  menuCard: {
    backgroundColor: '#fff', borderRadius: 18,
    paddingVertical: 16, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center',
    elevation: 3, shadowColor: '#EF4444', shadowOpacity: 0.1, shadowRadius: 8,
    borderWidth: 1, borderColor: '#FEE2E2',
  },
  menuIconBox: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  menuIcon: {fontSize: 26},
  menuTextBlock: {flex: 1},
  menuTitle: {fontSize: 15, fontWeight: '800', color: '#1E1E1E'},
  menuDesc: {fontSize: 12, color: '#94A3B8', marginTop: 3},
  menuArrow: {
    backgroundColor: '#FEE2E2', borderRadius: 20,
    width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginLeft: 8,
  },
  menuArrowText: {fontSize: 16, color: '#EF4444', fontWeight: '700'},

  footer: {textAlign: 'center', color: '#CBD5E1', fontSize: 11, marginVertical: 24},
});
