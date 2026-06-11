import React, {useState, useCallback} from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Image, TextInput, Modal, SafeAreaView, ScrollView,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {launchCamera} from 'react-native-image-picker';
import {useAuth} from '../context/AuthContext';
import {api} from '../api';

function EditModal({visible, stock, onClose, onSave}) {
  const [price, setPrice] = useState(String(stock?.price ?? ''));
  const [quantity, setQuantity] = useState(String(stock?.quantity ?? ''));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!price || isNaN(price)) return Alert.alert('Error', 'Enter a valid price');
    if (!quantity || isNaN(quantity)) return Alert.alert('Error', 'Enter a valid quantity');
    setSaving(true);
    try {
      await api.updateStock(stock.id, parseFloat(price), parseInt(quantity, 10));
      onSave();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Edit Stock</Text>
          <Text style={styles.modalProduct}>{stock?.product_name}</Text>

          <Text style={styles.label}>Price</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>₹</Text>
            <TextInput style={styles.input} keyboardType="decimal-pad" value={price} onChangeText={setPrice} placeholder="0.00" placeholderTextColor="#9CA3AF" />
          </View>

          <Text style={styles.label}>Quantity</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputIcon}>📦</Text>
            <TextInput style={styles.input} keyboardType="number-pad" value={quantity} onChangeText={setQuantity} placeholder="0" />
          </View>

          <View style={styles.modalBtns}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function HistoryModal({visible, stock, onClose}) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    if (!stock) return;
    setLoading(true);
    try {
      const result = await api.stockHistory(stock.id);
      setHistory(result.history);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [stock]);

  React.useEffect(() => {
    if (visible) loadHistory();
  }, [visible, loadHistory]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalCard, {maxHeight: '75%'}]}>
          <Text style={styles.modalTitle}>Edit History</Text>
          <Text style={styles.modalProduct}>{stock?.product_name}</Text>

          {loading ? (
            <ActivityIndicator color="#2563EB" style={{marginVertical: 24}} />
          ) : history.length === 0 ? (
            <Text style={styles.noHistory}>No edit history found</Text>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {history.map(h => (
                <View key={h.id} style={styles.historyRow}>
                  <View style={styles.historyLeft}>
                    <Text style={styles.historyDate}>
                      {new Date(h.updated_at).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata'})}
                    </Text>
                    {h.is_added && <Text style={styles.historyBadge}>Added</Text>}
                    {!h.is_added && <Text style={styles.historyBadge}>Edited</Text>}
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={styles.historyItem}>₹ {parseFloat(h.price).toFixed(2)}</Text>
                    <Text style={styles.historyItem}>📦 {h.quantity}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function StockListScreen({navigation}) {
  const {user} = useAuth();
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editStock, setEditStock] = useState(null);
  const [historyStock, setHistoryStock] = useState(null);
  const [search, setSearch] = useState('');

  const loadStocks = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.listStocks(user.id);
      setStocks(result.stocks);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => {loadStocks();}, [loadStocks]));

  const openCamera = () => {
    launchCamera({mediaType: 'photo', quality: 0.7}, () => {});
  };

  const handleDelete = item => {
    Alert.alert('Delete', `Delete "${item.product_name}"?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteStock(item.id);
            loadStocks();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const filtered = stocks.filter(s =>
    s.product_name.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({item}) => (
    <View style={styles.stockCard}>
      <View style={styles.cardTop}>
        <TouchableOpacity onPress={openCamera} style={styles.imageBox}>
          {item.image_path ? (
            <Image source={{uri: api.imageUrl(item.image_path)}} style={styles.stockImage} />
          ) : (
            <View style={styles.noImage}>
              <Text style={styles.cameraIcon}>📷</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.stockInfo}>
          <Text style={styles.productName}>{item.product_name}</Text>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Price:</Text>
            <Text style={styles.fieldValue}>₹{parseFloat(item.price).toFixed(2)}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Qty:</Text>
            <Text style={styles.fieldValue}>{item.quantity}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionBtns}>
        <TouchableOpacity style={styles.editBtn} onPress={() => setEditStock(item)}>
          <Text style={styles.editIcon}>✎</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.historyBtn} onPress={() => setHistoryStock(item)}>
          <Text style={styles.editIcon}>⏱</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <Text style={styles.editIcon}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Stock List</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddStock')}>
          <Text style={styles.addText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{marginTop: 40}} />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>{search ? '🔍' : '📭'}</Text>
          <Text style={styles.emptyText}>{search ? 'No results found' : 'No stocks found'}</Text>
          <Text style={styles.emptySub}>{search ? `No products matching "${search}"` : 'Tap "+ Add" to add your first stock'}</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {editStock && (
        <EditModal
          visible={true} stock={editStock}
          onClose={() => setEditStock(null)}
          onSave={() => {setEditStock(null); loadStocks();}}
        />
      )}

      {historyStock && (
        <HistoryModal
          visible={true} stock={historyStock}
          onClose={() => setHistoryStock(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#EF4444'},
  backText: {color: '#fff', fontSize: 15},
  headerTitle: {fontSize: 18, fontWeight: '700', color: '#fff'},
  addText: {color: '#fff', fontSize: 15, fontWeight: '600'},
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', margin: 12, borderRadius: 12,
    paddingHorizontal: 12, elevation: 2, shadowColor: '#EF4444', shadowOpacity: 0.08, shadowRadius: 4,
    borderWidth: 1, borderColor: '#FEE2E2',
  },
  searchIcon: {fontSize: 16, marginRight: 8},
  searchInput: {flex: 1, paddingVertical: 11, fontSize: 15, color: '#111'},
  clearIcon: {fontSize: 14, color: '#9CA3AF', padding: 4},
  list: {padding: 12, paddingTop: 0},
  stockCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    flexDirection: 'column',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, marginBottom: 12,
  },
  cardTop: {flexDirection: 'row', alignItems: 'center'},
  imageBox: {marginRight: 12},
  stockImage: {width: 64, height: 64, borderRadius: 10, resizeMode: 'cover'},
  noImage: {
    width: 64, height: 64, borderRadius: 10, backgroundColor: '#FFF5F5',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderStyle: 'dashed',
  },
  cameraIcon: {fontSize: 24},
  stockInfo: {flex: 1},
  productName: {fontSize: 15, fontWeight: '700', color: '#1E3A5F', marginBottom: 6},
  fieldRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 3},
  fieldLabel: {fontSize: 12, color: '#64748B', width: 40},
  fieldValue: {fontSize: 13, fontWeight: '600', color: '#EF4444'},
  actionBtns: {flexDirection: 'row', gap: 8, marginTop: 12},
  editBtn: {flex: 1, padding: 8, backgroundColor: '#EF4444', borderRadius: 10, alignItems: 'center'},
  historyBtn: {flex: 1, padding: 8, backgroundColor: '#EF4444', borderRadius: 10, alignItems: 'center'},
  deleteBtn: {flex: 1, padding: 8, backgroundColor: '#EF4444', borderRadius: 10, alignItems: 'center'},
  editIcon: {fontSize: 18, color: '#fff'},
  emptyBox: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emptyIcon: {fontSize: 56, marginBottom: 12},
  emptyText: {fontSize: 18, fontWeight: '700', color: '#334155'},
  emptySub: {fontSize: 13, color: '#94A3B8', marginTop: 6},
  overlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'},
  modalCard: {backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 36},
  modalTitle: {fontSize: 20, fontWeight: '700', color: '#EF4444', marginBottom: 4},
  modalProduct: {fontSize: 14, color: '#64748B', marginBottom: 20},
  label: {fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6},
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', borderRadius: 10,
    backgroundColor: '#FFF5F5', marginBottom: 16, paddingHorizontal: 12,
  },
  inputIcon: {fontSize: 16, marginRight: 8, color: '#374151', fontWeight: '700'},
  input: {flex: 1, padding: 12, fontSize: 15, color: '#111'},
  modalBtns: {flexDirection: 'row', gap: 12, marginTop: 8},
  cancelBtn: {flex: 1, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 13, alignItems: 'center'},
  cancelText: {color: '#6B7280', fontWeight: '600'},
  saveBtn: {flex: 1, backgroundColor: '#EF4444', borderRadius: 10, padding: 13, alignItems: 'center'},
  saveText: {color: '#fff', fontWeight: '700'},
  historyRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  historyLeft: {flex: 1},
  historyDate: {fontSize: 12, color: '#64748B'},
  historyRight: {alignItems: 'flex-end'},
  historyItem: {fontSize: 13, fontWeight: '600', color: '#1E3A5F'},
  noHistory: {textAlign: 'center', color: '#94A3B8', marginVertical: 24, fontSize: 14},
  historyBadge: {fontSize: 10, color: '#EF4444', fontWeight: '700', marginTop: 2},
  closeBtn: {marginTop: 16, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 13, alignItems: 'center'},
});
