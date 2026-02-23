import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const API_BASE_URL = 'https://jaydev2205.click';
const TOKEN_KEY = 'qldh_auth_token';

type OrderItem = {
  productName?: string;
  quantity?: number;
  total?: number;
};

type CustomerInfo = {
  name?: string;
  phone?: string;
};

type Order = {
  _id: string;
  customer?: CustomerInfo;
  grandTotal?: number;
  exportDate?: string;
  items?: OrderItem[];
};

function App(): React.JSX.Element {
  const [tokenInput, setTokenInput] = useState('');
  const [savedToken, setSavedToken] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const authHeaders = useMemo(() => {
    if (!savedToken.trim()) {
      return {};
    }

    return {
      Authorization: `Bearer ${savedToken.trim()}`,
    };
  }, [savedToken]);

  const loadOrders = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError('');

        const response = await axios.get<Order[]>(`${API_BASE_URL}/api/orders`, {
          headers: authHeaders,
          timeout: 15000,
        });

        setOrders(Array.isArray(response.data) ? response.data : []);
      } catch (fetchError: any) {
        const message =
          fetchError?.response?.data?.error ||
          fetchError?.message ||
          'Không thể tải đơn hàng';
        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders],
  );

  const loadSavedToken = useCallback(async () => {
    const value = (await AsyncStorage.getItem(TOKEN_KEY)) || '';
    setSavedToken(value);
    setTokenInput(value);
  }, []);

  useEffect(() => {
    loadSavedToken();
  }, [loadSavedToken]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleSaveToken = async () => {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, tokenInput.trim());
      setSavedToken(tokenInput.trim());
      Alert.alert('Thành công', 'Đã lưu token');
    } catch {
      Alert.alert('Lỗi', 'Không thể lưu token');
    }
  };

  const formatCurrency = (value?: number) => {
    return new Intl.NumberFormat('vi-VN').format(Number(value || 0));
  };

  const renderOrder = ({item}: {item: Order}) => {
    const itemCount = item.items?.reduce((sum, it) => sum + Number(it.quantity || 0), 0) || 0;
    const exportDate = item.exportDate
      ? new Date(item.exportDate).toLocaleDateString('vi-VN')
      : 'N/A';

    return (
      <View style={styles.card}>
        <Text style={styles.orderId}>Mã đơn: {item._id}</Text>
        <Text style={styles.meta}>Khách hàng: {item.customer?.name || 'N/A'}</Text>
        <Text style={styles.meta}>SĐT: {item.customer?.phone || 'N/A'}</Text>
        <Text style={styles.meta}>Ngày xuất: {exportDate}</Text>
        <Text style={styles.meta}>Số lượng SP: {itemCount}</Text>
        <Text style={styles.total}>Tổng tiền: {formatCurrency(item.grandTotal)} đ</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View style={styles.container}>
        <Text style={styles.title}>QuanLyDonHang - Đơn hàng</Text>
        <Text style={styles.label}>API: {API_BASE_URL}</Text>

        <TextInput
          placeholder="Nhập Bearer token"
          value={tokenInput}
          onChangeText={setTokenInput}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={handleSaveToken}>
            <Text style={styles.buttonText}>Lưu token</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.buttonSecondary} onPress={() => loadOrders(true)}>
            <Text style={styles.buttonTextSecondary}>Tải lại</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#1f6feb" />
            <Text style={styles.loadingText}>Đang tải đơn hàng...</Text>
          </View>
        ) : (
          <>
            {error ? <Text style={styles.errorText}>Lỗi: {error}</Text> : null}

            <FlatList
              data={orders}
              keyExtractor={item => item._id}
              renderItem={renderOrder}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={() => loadOrders(true)} />
              }
              ListEmptyComponent={<Text style={styles.emptyText}>Chưa có đơn hàng</Text>}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0b1f33',
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    color: '#4b5563',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#fff',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#1f6feb',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  buttonSecondary: {
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#111827',
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#4b5563',
  },
  errorText: {
    color: '#dc2626',
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 10,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 2,
  },
  total: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '700',
    color: '#065f46',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 30,
  },
});

export default App;
