import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';
import { Header } from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { Brand, fetchBrands, createBrand, deleteBrand } from '../api/brands';
import { resolveBrandLogoUrl, getCachedBaseUrl, setApiBaseUrl } from '../api/config';
import { changeAdminPassword } from '../api/auth';
import { DeleteModal } from '../components/DeleteModal';

interface AdminDashboardScreenProps {
  navigation: any;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({ navigation }) => {
  const { user, stats, logout, refreshStats } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'brands' | 'security' | 'server'>('overview');

  // Brand Management State
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandLogoUri, setNewBrandLogoUri] = useState<string | null>(null);
  const [isAddingBrand, setIsAddingBrand] = useState(false);
  const [deleteBrandTarget, setDeleteBrandTarget] = useState<Brand | null>(null);
  const [isDeletingBrand, setIsDeletingBrand] = useState(false);

  // Security / Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Server URL State
  const [serverUrl, setServerUrl] = useState(getCachedBaseUrl());

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    setBrandsLoading(true);
    try {
      const data = await fetchBrands();
      setBrands(data);
    } catch {
      // ignore
    } finally {
      setBrandsLoading(false);
    }
  };

  const handlePickBrandLogo = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Gallery permission required to select brand logo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [2, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setNewBrandLogoUri(result.assets[0].uri);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not pick logo');
    }
  };

  const handleAddBrand = async () => {
    if (!newBrandName.trim()) {
      Alert.alert('Missing Name', 'Please enter brand name');
      return;
    }
    if (!newBrandLogoUri) {
      Alert.alert('Missing Logo', 'Please select a logo image');
      return;
    }

    setIsAddingBrand(true);
    try {
      await createBrand({
        name: newBrandName.trim(),
        logoUri: newBrandLogoUri,
      });
      setNewBrandName('');
      setNewBrandLogoUri(null);
      await loadBrands();
      await refreshStats();
      Alert.alert('Success', 'Brand partner added successfully!');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to add brand');
    } finally {
      setIsAddingBrand(false);
    }
  };

  const handleDeleteBrandConfirm = async () => {
    if (!deleteBrandTarget) return;
    setIsDeletingBrand(true);
    try {
      await deleteBrand(deleteBrandTarget.id);
      setDeleteBrandTarget(null);
      await loadBrands();
      await refreshStats();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to delete brand');
    } finally {
      setIsDeletingBrand(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Missing fields', 'Please fill all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Too short', 'New password must be at least 6 characters.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Success', 'Password updated successfully!');
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSaveServerUrl = async () => {
    if (!serverUrl.trim()) return;
    await setApiBaseUrl(serverUrl.trim());
    await refreshStats();
    Alert.alert('Server Saved', `Backend host updated to: ${serverUrl.trim()}`);
  };

  return (
    <View style={styles.container}>
      <Header title="Control Center" subtitle={`Admin: ${user?.username}`} />

      {/* Admin Navigation Pills */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>
            Overview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'brands' && styles.tabBtnActive]}
          onPress={() => setActiveTab('brands')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'brands' && styles.tabBtnTextActive]}>
            Brands ({brands.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'security' && styles.tabBtnActive]}
          onPress={() => setActiveTab('security')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'security' && styles.tabBtnTextActive]}>
            Security
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'server' && styles.tabBtnActive]}
          onPress={() => setActiveTab('server')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'server' && styles.tabBtnTextActive]}>
            Server
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <View>
            {/* Stat Cards */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={styles.statIconCircle}>
                  <Ionicons name="cube-outline" size={24} color={Colors.brandCoral} />
                </View>
                <Text style={styles.statValue}>{stats?.total_products ?? 0}</Text>
                <Text style={styles.statLabel}>Active Products</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIconCircle, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                  <Ionicons name="ribbon-outline" size={24} color="#3b82f6" />
                </View>
                <Text style={styles.statValue}>{stats?.total_brands ?? brands.length}</Text>
                <Text style={styles.statLabel}>Partner Brands</Text>
              </View>
            </View>

            {/* Quick Actions Card */}
            <View style={styles.actionCard}>
              <Text style={styles.cardTitle}>QUICK MANAGEMENT</Text>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => navigation.navigate('AddEditProduct')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconBox, { backgroundColor: Colors.brandCoral }]}>
                  <Ionicons name="add" size={20} color="#ffffff" />
                </View>
                <View style={styles.actionTextBox}>
                  <Text style={styles.actionTitle}>Add New Product</Text>
                  <Text style={styles.actionSub}>Upload photos, title, specs and category</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => navigation.navigate('Catalog')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconBox, { backgroundColor: '#3b82f6' }]}>
                  <Ionicons name="list" size={18} color="#ffffff" />
                </View>
                <View style={styles.actionTextBox}>
                  <Text style={styles.actionTitle}>Manage Products Catalog</Text>
                  <Text style={styles.actionSub}>Edit specifications, prices or delete listings</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => setActiveTab('brands')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconBox, { backgroundColor: '#10b981' }]}>
                  <Ionicons name="briefcase-outline" size={18} color="#ffffff" />
                </View>
                <View style={styles.actionTextBox}>
                  <Text style={styles.actionTitle}>Manage Partner Brands</Text>
                  <Text style={styles.actionSub}>Add or delete global partner logos</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => Linking.openURL('https://plumsnpearls.com')}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIconBox, { backgroundColor: 'rgba(255, 255, 255, 0.1)' }]}>
                  <Ionicons name="globe-outline" size={18} color={Colors.textPrimary} />
                </View>
                <View style={styles.actionTextBox}>
                  <Text style={styles.actionTitle}>Visit Live Website</Text>
                  <Text style={styles.actionSub}>Open plumsnpearls.com in browser</Text>
                </View>
                <Ionicons name="open-outline" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
              <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
              <Text style={styles.logoutBtnText}>Sign Out of Admin Portal</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* TAB 2: BRANDS MANAGER */}
        {activeTab === 'brands' && (
          <View>
            {/* Add Brand Form */}
            <View style={styles.actionCard}>
              <Text style={styles.cardTitle}>ADD NEW PARTNER BRAND</Text>
              <TextInput
                style={styles.input}
                placeholder="Brand Name (e.g. Siemens, ABB, Omron)"
                placeholderTextColor={Colors.textMuted}
                value={newBrandName}
                onChangeText={setNewBrandName}
              />

              <View style={styles.brandLogoPickRow}>
                {newBrandLogoUri ? (
                  <View style={styles.brandLogoPreviewBox}>
                    <Image source={{ uri: newBrandLogoUri }} style={styles.brandLogoPreview} resizeMode="contain" />
                    <TouchableOpacity onPress={() => setNewBrandLogoUri(null)} style={styles.removeLogoBtn}>
                      <Ionicons name="close-circle" size={18} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.pickLogoBtn} onPress={handlePickBrandLogo}>
                    <Ionicons name="image-outline" size={20} color={Colors.brandCoral} />
                    <Text style={styles.pickLogoText}>Select Brand Logo Image</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.addBrandSubmitBtn, (!newBrandName.trim() || !newBrandLogoUri) && styles.btnDisabled]}
                  onPress={handleAddBrand}
                  disabled={isAddingBrand || !newBrandName.trim() || !newBrandLogoUri}
                >
                  {isAddingBrand ? (
                    <ActivityIndicator color="#ffffff" size="small" />
                  ) : (
                    <Text style={styles.addBrandSubmitText}>Add Brand</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Existing Brands List */}
            <Text style={styles.listHeader}>EXISTING PARTNERS ({brands.length})</Text>
            {brandsLoading ? (
              <ActivityIndicator color={Colors.brandCoral} style={{ marginVertical: 20 }} />
            ) : (
              brands.map((brand) => (
                <View key={brand.id} style={styles.brandItemCard}>
                  <Image
                    source={{ uri: resolveBrandLogoUrl(brand.logo_path) }}
                    style={styles.brandItemLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.brandItemName}>{brand.name}</Text>
                  <TouchableOpacity
                    style={styles.deleteBrandBtn}
                    onPress={() => setDeleteBrandTarget(brand)}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* TAB 3: SECURITY */}
        {activeTab === 'security' && (
          <View style={styles.actionCard}>
            <Text style={styles.cardTitle}>CHANGE ADMIN PASSWORD</Text>
            <Text style={styles.subHint}>
              Keep your credentials secure. Password changes affect both this mobile app and the Hostinger web admin portal.
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>CURRENT PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder="Current password"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>NEW PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimum 6 characters"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>CONFIRM NEW PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-enter new password"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.savePasswordBtn}
              onPress={handleChangePassword}
              disabled={isChangingPassword}
              activeOpacity={0.85}
            >
              {isChangingPassword ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.savePasswordText}>Update Password</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* TAB 4: SERVER CONFIG */}
        {activeTab === 'server' && (
          <View style={styles.actionCard}>
            <Text style={styles.cardTitle}>BACKEND SERVER SETTINGS</Text>
            <Text style={styles.subHint}>
              Configure the REST API endpoint. Defaults to your Hostinger live deployment.
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>API BASE URL</Text>
              <TextInput
                style={styles.input}
                placeholder="https://plumsnpearls.com"
                placeholderTextColor={Colors.textMuted}
                value={serverUrl}
                onChangeText={setServerUrl}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.serverPresetsRow}>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => setServerUrl('https://plumsnpearls.com')}
              >
                <Text style={styles.presetChipText}>Live Hostinger</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => setServerUrl('http://10.0.2.2')}
              >
                <Text style={styles.presetChipText}>Android Local (10.0.2.2)</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.savePasswordBtn}
              onPress={handleSaveServerUrl}
              activeOpacity={0.85}
            >
              <Text style={styles.savePasswordText}>Apply Endpoint</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Delete Brand Modal */}
      <DeleteModal
        visible={!!deleteBrandTarget}
        title="Delete Partner Brand"
        itemTitle={deleteBrandTarget?.name}
        isDeleting={isDeletingBrand}
        onConfirm={handleDeleteBrandConfirm}
        onCancel={() => setDeleteBrandTarget(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  tabBtnActive: {
    backgroundColor: Colors.brandCoral,
  },
  tabBtnText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  tabBtnTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    alignItems: 'center',
  },
  statIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 111, 97, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  actionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    gap: 12,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextBox: {
    flex: 1,
  },
  actionTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  actionSub: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  logoutBtnText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    color: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  brandLogoPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickLogoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingVertical: 12,
    gap: 8,
  },
  pickLogoText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  brandLogoPreviewBox: {
    flex: 1,
    height: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  brandLogoPreview: {
    width: 60,
    height: 36,
  },
  removeLogoBtn: {
    padding: 4,
  },
  addBrandSubmitBtn: {
    backgroundColor: Colors.brandCoral,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  addBrandSubmitText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  listHeader: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginVertical: 12,
  },
  brandItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  brandItemLogo: {
    width: 50,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 6,
  },
  brandItemName: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteBrandBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  subHint: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  savePasswordBtn: {
    backgroundColor: Colors.brandCoral,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  savePasswordText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  serverPresetsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  presetChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetChipText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },
});
