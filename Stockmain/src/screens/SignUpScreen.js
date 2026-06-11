import React, {useState} from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert, SafeAreaView, Modal, FlatList,
} from 'react-native';
import {useAuth} from '../context/AuthContext';
import {api} from '../api';

const COUNTRIES = ['Australia', 'India', 'USA', 'UK', 'Singapore', 'Malaysia', 'Other'];
const BUSINESS_TYPES = ['Retail', 'Wholesale', 'Manufacturing', 'E-Commerce', 'Other'];

function DropdownModal({visible, title, options, onSelect, onClose}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>{title}</Text>
          <FlatList
            data={options}
            keyExtractor={item => item}
            renderItem={({item}) => (
              <TouchableOpacity style={styles.modalItem} onPress={() => onSelect(item)}>
                <Text style={styles.modalItemText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function SignUpScreen({navigation}) {
  const {login} = useAuth();
  const [form, setForm] = useState({mobile: '', country: '', business_type: ''});
  const [loading, setLoading] = useState(false);
  const [showCountry, setShowCountry] = useState(false);
  const [showBusiness, setShowBusiness] = useState(false);

  const set = (key, val) => setForm(prev => ({...prev, [key]: val}));

  const handleSignUp = async () => {
    if (!form.mobile.trim()) return Alert.alert('Error', 'Please enter your mobile number');
    if (!form.country) return Alert.alert('Error', 'Please select your country');
    if (!form.business_type) return Alert.alert('Error', 'Please select your business type');
    setLoading(true);
    try {
      const result = await api.signup(form);
      await login(result.user);
      navigation.replace('AddStock');
    } catch (err) {
      const msg = err.name === 'AbortError' ? 'Connection timed out. Is the server running?' : err.message;
      Alert.alert('Signup Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Set up your stock management profile</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Mobile Number *</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter mobile number"
              keyboardType="phone-pad"
              value={form.mobile}
              onChangeText={v => set('mobile', v)}
              maxLength={15}
            />
          </View>

          <Text style={styles.label}>Country *</Text>
          <TouchableOpacity style={styles.inputRow} onPress={() => setShowCountry(true)}>
            <Text style={styles.inputIcon}>🌏</Text>
            <Text style={[styles.input, styles.dropdownText, !form.country && styles.placeholder]}>
              {form.country || 'Select country'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Business Type *</Text>
          <TouchableOpacity style={styles.inputRow} onPress={() => setShowBusiness(true)}>
            <Text style={styles.inputIcon}>🏪</Text>
            <Text style={[styles.input, styles.dropdownText, !form.business_type && styles.placeholder]}>
              {form.business_type || 'Select business type'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleSignUp} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign Up</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('SignIn')} style={styles.linkRow}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.link}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <DropdownModal
        visible={showCountry} title="Select Country" options={COUNTRIES}
        onSelect={v => {set('country', v); setShowCountry(false);}}
        onClose={() => setShowCountry(false)}
      />
      <DropdownModal
        visible={showBusiness} title="Select Business Type" options={BUSINESS_TYPES}
        onSelect={v => {set('business_type', v); setShowBusiness(false);}}
        onClose={() => setShowBusiness(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  inner: {padding: 20, paddingBottom: 40},
  backBtn: {marginBottom: 20},
  backText: {color: '#EF4444', fontSize: 15},
  title: {fontSize: 26, fontWeight: 'bold', color: '#EF4444', marginBottom: 6},
  subtitle: {fontSize: 14, color: '#64748B', marginBottom: 28},
  card: {backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 3, shadowColor: '#EF4444', shadowOpacity: 0.1, shadowRadius: 8, borderWidth: 1, borderColor: '#FEE2E2'},
  label: {fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6},
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderRadius: 10,
    backgroundColor: '#FFF5F5', marginBottom: 18, paddingHorizontal: 12,
  },
  inputIcon: {fontSize: 16, marginRight: 8},
  input: {flex: 1, padding: 12, fontSize: 15, color: '#111'},
  dropdownText: {paddingVertical: 14},
  placeholder: {color: '#9CA3AF'},
  chevron: {fontSize: 14, color: '#6B7280'},
  btn: {backgroundColor: '#EF4444', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 8},
  btnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  linkRow: {marginTop: 16, alignItems: 'center'},
  linkText: {color: '#64748B', fontSize: 14},
  link: {color: '#EF4444', fontWeight: '600'},
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'},
  modalBox: {backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '60%'},
  modalTitle: {fontSize: 16, fontWeight: '700', color: '#EF4444', marginBottom: 12},
  modalItem: {paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#FEE2E2'},
  modalItemText: {fontSize: 15, color: '#374151'},
  modalCancel: {marginTop: 12, padding: 14, backgroundColor: '#FFF5F5', borderRadius: 10, alignItems: 'center'},
  modalCancelText: {color: '#EF4444', fontWeight: '600', fontSize: 15},
});
