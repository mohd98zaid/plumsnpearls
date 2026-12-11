import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';
import { Header } from '../components/Header';
import { createProduct, updateProduct, Product } from '../api/products';
import { resolveProductImageUrl } from '../api/config';
import { useAuth } from '../context/AuthContext';

interface AddEditProductScreenProps {
  route: any;
  navigation: any;
}

export const AddEditProductScreen: React.FC<AddEditProductScreenProps> = ({
  route,
  navigation,
}) => {
  const existingProduct: Product | undefined = route.params?.product;
  const isEditing = !!existingProduct;
  const { stats, refreshStats } = useAuth();

  const [name, setName] = useState(existingProduct?.name || '');
  const [category, setCategory] = useState(existingProduct?.category || 'Automation');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [description, setDescription] = useState(existingProduct?.description || '');
  const [imageUri, setImageUri] = useState<string | null>(
    existingProduct ? resolveProductImageUrl(existingProduct.image_path) : null
  );
  const [isLocalImage, setIsLocalImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const availableCategories = stats?.categories && stats.categories.length > 0
    ? stats.categories
    : ['Automation', 'Control', 'Motion', 'Power', 'Security', 'Accessories'];

  // Take photo with device camera
  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to capture product photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
        setIsLocalImage(true);
      }
    } catch (err: any) {
      Alert.alert('Camera Error', err.message || 'Could not open camera');
    }
  };

  // Choose from photo gallery
  const handlePickGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Gallery permission is required to select photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
        setIsLocalImage(true);
      }
    } catch (err: any) {
      Alert.alert('Gallery Error', err.message || 'Could not open photo gallery');
    }
  };

  const handleSave = async () => {
    const finalCategory = isCustomCategory ? customCategory.trim() : category;

    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please provide a product title.');
      return;
    }
    if (!finalCategory) {
      Alert.alert('Missing Category', 'Please select or enter a category.');
      return;
    }
    if (!isEditing && !imageUri) {
      Alert.alert('Missing Image', 'Please select or capture a product image.');
      return;
    }

    setIsLoading(true);

    try {
      if (isEditing && existingProduct) {
        await updateProduct(existingProduct.id, {
          name: name.trim(),
          category: finalCategory,
          description: description.trim(),
          imageUri: isLocalImage ? imageUri : null,
        });
        Alert.alert('Success', 'Product updated successfully!');
      } else {
        await createProduct({
          name: name.trim(),
          category: finalCategory,
          description: description.trim(),
          imageUri: imageUri!,
        });
        Alert.alert('Success', 'Product added to catalog successfully!');
      }

      await refreshStats();
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Save Failed', err.message || 'An error occurred while saving.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title={isEditing ? 'Edit Product' : 'Add New Product'}
        subtitle="Admin Product Control"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Product Media Picker */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardHeader}>PRODUCT IMAGE</Text>

          {imageUri ? (
            <View style={styles.imagePreviewWrapper}>
              <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
              <View style={styles.previewOverlay}>
                <TouchableOpacity
                  style={styles.changeImageBtn}
                  onPress={handlePickGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images-outline" size={16} color="#ffffff" />
                  <Text style={styles.changeImageText}>Change</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.changeImageBtn}
                  onPress={handleTakePhoto}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera-outline" size={16} color="#ffffff" />
                  <Text style={styles.changeImageText}>Camera</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.imagePickerEmpty}>
              <Ionicons name="image-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.pickerHint}>Upload an image or take a photo</Text>
              <View style={styles.pickerButtonsRow}>
                <TouchableOpacity
                  style={styles.pickerBtn}
                  onPress={handlePickGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images" size={18} color={Colors.brandCoral} />
                  <Text style={styles.pickerBtnText}>Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pickerBtn, styles.pickerBtnHighlight]}
                  onPress={handleTakePhoto}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={18} color="#ffffff" />
                  <Text style={styles.pickerBtnHighlightText}>Camera</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Product Details Form */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardHeader}>GENERAL INFORMATION</Text>

          {/* Product Name */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>PRODUCT TITLE *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Omron E2B Proximity Sensor"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Category Selector */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>CATEGORY *</Text>
            <View style={styles.categoryChipsWrap}>
              {availableCategories.map((cat) => {
                const selected = !isCustomCategory && category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, selected && styles.chipActive]}
                    onPress={() => {
                      setIsCustomCategory(false);
                      setCategory(cat);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={[styles.chip, isCustomCategory && styles.chipActive]}
                onPress={() => setIsCustomCategory(true)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, isCustomCategory && styles.chipTextActive]}>
                  + Custom
                </Text>
              </TouchableOpacity>
            </View>

            {isCustomCategory && (
              <TextInput
                style={[styles.input, { marginTop: 10 }]}
                placeholder="Type new category name..."
                placeholderTextColor={Colors.textMuted}
                value={customCategory}
                onChangeText={setCustomCategory}
              />
            )}
          </View>

          {/* Description */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>SPECIFICATIONS & DETAILS</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe product specs, voltage, wiring, industrial applications..."
              placeholderTextColor={Colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSave}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" />
                <Text style={styles.submitBtnText}>
                  {isEditing ? 'Save Product Changes' : 'Publish Product to Catalog'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Discard</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  imagePickerEmpty: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  pickerHint: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  pickerButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  pickerBtnText: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  pickerBtnHighlight: {
    backgroundColor: Colors.brandCoral,
    borderColor: Colors.brandCoral,
  },
  pickerBtnHighlightText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  imagePreviewWrapper: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0a0f1d',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  changeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 24, 43, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 6,
  },
  changeImageText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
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
  },
  textArea: {
    minHeight: 110,
  },
  categoryChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.brandCoral,
    borderColor: Colors.brandCoral,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brandCoral,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    shadowColor: Colors.brandCoral,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
