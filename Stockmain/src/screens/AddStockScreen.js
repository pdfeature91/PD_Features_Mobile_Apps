import React, {useState} from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert, Image, SafeAreaView,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useAuth} from '../context/AuthContext';
import {api} from '../api';

export default function AddStockScreen({navigation}) {
  const {user} = useAuth();
  const [form, setForm] = useState({product_name: '', price: '', quantity: ''});
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key, val) => setForm(prev => ({...prev, [key]: val}));

  const pickImage = fromCamera => {
    const options = {mediaType: 'photo', quality: 0.7};
    const picker = fromCamera ? launchCamera : launchImageLibrary;
    picker(options, response => {
      if (!response.didCancel && !response.errorCode && response.assets?.length) {
        setImage(response.assets[0]);
      }
    });
  };

  const handleSubmit = async () => {
    if (!form.product_name.trim()) return Alert.alert('Error', 'Product name is required');
    if (!form.price || isNaN(form.price)) return Alert.alert('Error', 'Enter a valid price');
    if (!form.quantity || isNaN(form.quantity)) return Alert.alert('Error', 'Enter a valid quantity');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('user_id', String(user.id));
      formData.append('product_name', form.product_name.trim());
      formData.append('price', form.price);
      formData.append('quantity', form.quantity);
      if (image) {
        formData.append('image', {uri: image.uri, name: image.fileName || 'product.jpg', type: image.type || 'image/jpeg'});
      }
      await api.addStock(formData);
      Alert.alert('Success', 'Stock added successfully!', [
        {text: 'View List', onPress: () => navigation.navigate('StockList')},
        {text: 'Add More', onPress: () => {setForm({product_name: '', price: '', quantity: ''}); setImage(null);}},
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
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

        <Text style={styles.title}>Add New Stock</Text>
        <Text style={styles.subtitle}>Fill in the product details below</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Product Name</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>🏷️</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter product name"
              value={form.product_name}
              onChangeText={v => set('product_name', v)}
            />
          </View>

          <Text style={styles.label}>Price</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>₹</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={form.price}
              onChangeText={v => set('price', v)}
            />
          </View>

          <Text style={styles.label}>Quantity</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>📦</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              keyboardType="number-pad"
              value={form.quantity}
              onChangeText={v => set('quantity', v)}
            />
          </View>

          <Text style={styles.label}>Image</Text>
          {image ? (
            <View style={styles.previewBox}>
              <Image source={{uri: image.uri}} style={styles.preview} />
              <TouchableOpacity onPress={() => setImage(null)} style={styles.removeBtn}>
                <Text style={styles.removeText}>✕ Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imageInputRow}>
              <View style={styles.imageInputLeft}>
                <Text style={styles.imagePlaceholder}>No image selected</Text>
              </View>
              <TouchableOpacity style={styles.cameraIconBtn} onPress={() => pickImage(true)}>
                <Text style={styles.cameraIcon}>📷</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.galleryIconBtn} onPress={() => pickImage(false)}>
                <Text style={styles.cameraIcon}>🖼️</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  inner: {padding: 20, paddingBottom: 40},
  backBtn: {marginBottom: 16},
  backText: {color: '#EF4444', fontSize: 15},
  title: {fontSize: 24, fontWeight: 'bold', color: '#EF4444', marginBottom: 4},
  subtitle: {fontSize: 13, color: '#64748B', marginBottom: 24},
  card: {backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 3, shadowColor: '#EF4444', shadowOpacity: 0.1, shadowRadius: 8, borderWidth: 1, borderColor: '#FEE2E2'},
  label: {fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6},
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderRadius: 10,
    backgroundColor: '#FFF5F5', marginBottom: 18, paddingHorizontal: 12,
  },
  inputIcon: {fontSize: 16, marginRight: 8},
  input: {flex: 1, padding: 12, fontSize: 15, color: '#111'},
  imageInputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderRadius: 10,
    backgroundColor: '#FFF5F5', marginBottom: 18, overflow: 'hidden',
  },
  imageInputLeft: {flex: 1, paddingHorizontal: 14, paddingVertical: 14},
  imagePlaceholder: {fontSize: 14, color: '#9CA3AF'},
  cameraIconBtn: {padding: 14, backgroundColor: '#FEE2E2', borderLeftWidth: 1, borderLeftColor: '#FECACA'},
  galleryIconBtn: {padding: 14, backgroundColor: '#FECACA', borderLeftWidth: 1, borderLeftColor: '#FCA5A5'},
  cameraIcon: {fontSize: 20},
  previewBox: {marginBottom: 18, alignItems: 'center'},
  preview: {width: '100%', height: 180, borderRadius: 12, resizeMode: 'cover'},
  removeBtn: {marginTop: 8},
  removeText: {color: '#EF4444', fontSize: 13},
  submitBtn: {backgroundColor: '#EF4444', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 8},
  submitText: {color: '#fff', fontSize: 16, fontWeight: '700'},
});
