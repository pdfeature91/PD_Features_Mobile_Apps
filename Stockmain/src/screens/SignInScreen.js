import React, {useState} from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert, SafeAreaView,
} from 'react-native';
import {useAuth} from '../context/AuthContext';
import {api} from '../api';

export default function SignInScreen({navigation}) {
  const {login} = useAuth();
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!mobile.trim()) return Alert.alert('Error', 'Please enter your mobile number');
    setLoading(true);
    try {
      const result = await api.signin({mobile: mobile.trim()});
      await login(result.user);
      navigation.replace('AddStock');
    } catch (err) {
      Alert.alert('Sign In Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.inner}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Welcome Back 👋</Text>
        <Text style={styles.subtitle}>Sign in to manage your stock</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Mobile Number</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your mobile number"
              keyboardType="phone-pad"
              value={mobile}
              onChangeText={setMobile}
              maxLength={15}
            />
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleSignIn} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('SignUp')} style={styles.linkRow}>
            <Text style={styles.linkText}>
              New user? <Text style={styles.link}>Sign Up here</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  inner: {flex: 1, padding: 20},
  backBtn: {marginBottom: 20},
  backText: {color: '#EF4444', fontSize: 15},
  title: {fontSize: 26, fontWeight: 'bold', color: '#EF4444', marginBottom: 6},
  subtitle: {fontSize: 14, color: '#64748B', marginBottom: 28},
  card: {backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 3, shadowColor: '#EF4444', shadowOpacity: 0.1, shadowRadius: 8, borderWidth: 1, borderColor: '#FEE2E2'},
  label: {fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6},
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderRadius: 10,
    backgroundColor: '#FFF5F5', marginBottom: 20, paddingHorizontal: 12,
  },
  inputIcon: {fontSize: 16, marginRight: 8},
  input: {flex: 1, padding: 12, fontSize: 15, color: '#111'},
  btn: {backgroundColor: '#EF4444', borderRadius: 10, padding: 14, alignItems: 'center'},
  btnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  linkRow: {marginTop: 16, alignItems: 'center'},
  linkText: {color: '#64748B', fontSize: 14},
  link: {color: '#EF4444', fontWeight: '600'},
});
