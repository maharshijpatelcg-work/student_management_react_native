import { Alert, Button, StyleSheet, Text, View } from 'react-native';

export default function ProfileScreen() {
  const handleEditProfile = () => {
    Alert.alert('Profile Updated');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Profile</Text>

      <View style={styles.profileCard}>
        <Text style={styles.label}>Student Name</Text>
        <Text style={styles.value}>Maharshi Patel</Text>

        <Text style={styles.label}>Course</Text>
        <Text style={styles.value}>React Native</Text>

        <Text style={styles.label}>College</Text>
        <Text style={styles.value}>CodingGita</Text>
      </View>

      <Button title="Edit Profile" onPress={handleEditProfile} />
    </View>
  );
}

const styles = StyleSheet.create({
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
  profileCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
    padding: 18,
  },
  label: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  value: {
    color: '#111827',
    fontSize: 18,
    marginBottom: 16,
  },
});
