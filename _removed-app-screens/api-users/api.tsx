import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

type ApiUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
};

export default function ApiScreen() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const data: ApiUser[] = await response.json();
        setUsers(data);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>API Users</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.detail}>Email: {item.email}</Text>
            <Text style={styles.detail}>Phone: {item.phone}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    backgroundColor: '#f8fafc',
    flex: 1,
    padding: 20,
  },
  heading: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  loadingText: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '600',
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  name: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  detail: {
    color: '#4b5563',
    fontSize: 15,
    marginTop: 4,
  },
});
