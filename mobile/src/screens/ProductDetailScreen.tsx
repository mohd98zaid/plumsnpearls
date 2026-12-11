import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Product, fetchProductById, deleteProduct } from '../api/products';
import { resolveProductImageUrl } from '../api/config';
import { useAuth } from '../context/AuthContext';
import { DeleteModal } from '../components/DeleteModal';

interface ProductDetailScreenProps {
  route: any;
  navigation: any;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ route, navigation }) => {
  const { productId } = route.params;
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const item = await fetchProductById(productId);
        setProduct(item);
      } catch (err) {
        console.warn('Failed to load product detail:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productId]);

  const handleWhatsApp = () => {
    if (!product) return;
    const phone = '971501234567';
    const text = encodeURIComponent(
      `Hello Plums and Pearls, I would like to inquire about pricing and availability for product:\n\n*${product.name}*\nCategory: ${product.category}\nItem ID: #${product.id}`
    );
    Linking.openURL(`https://wa.me/${phone}?text=${text}`);
  };

  const handleCall = () => {
    Linking.openURL('tel:+971501234567');
  };

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Check out ${product.name} at Plums & Pearls FZE LLC: https://plumsnpearls.com/product.html?id=${product.id}`,
        title: product.name,
      });
    } catch {
      // ignore
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    setIsDeleting(true);
    try {
      await deleteProduct(product.id);
      setShowDeleteModal(false);
      navigation.goBack();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.brandCoral} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.notFoundText}>Product not found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Product Media Container */}
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: resolveProductImageUrl(product.image_path) }}
            style={styles.productImage}
            resizeMode="cover"
          />

          {/* Top Floating Actions */}
          <View style={styles.floatingNav}>
            <TouchableOpacity
              style={styles.navCircle}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color="#ffffff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navCircle}
              onPress={handleShare}
              activeOpacity={0.8}
            >
              <Ionicons name="share-social-outline" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Category Chip */}
          <View style={styles.categoryChip}>
            <Text style={styles.categoryChipText}>{product.category}</Text>
          </View>
        </View>

        {/* Product Details Section */}
        <View style={styles.detailsContainer}>
          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <Ionicons name="shield-checkmark-outline" size={14} color={Colors.brandCoral} />
              <Text style={styles.metaBadgeText}>Original Industrial Grade</Text>
            </View>
            <Text style={styles.refId}>Item #{product.id}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionHeader}>TECHNICAL SPECIFICATIONS & DESCRIPTION</Text>
          <Text style={styles.description}>
            {product.description ||
              'High precision automation component manufactured under rigorous quality standards. Engineered for smooth system integration, fault-tolerant operations, and extensive operational longevity in industrial environments.'}
          </Text>

          {/* Admin Management Card */}
          {isAuthenticated && (
            <View style={styles.adminCard}>
              <View style={styles.adminHeader}>
                <Ionicons name="cog-outline" size={18} color={Colors.brandCoral} />
                <Text style={styles.adminTitle}>Admin Controls</Text>
              </View>
              <View style={styles.adminActionRow}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => navigation.navigate('AddEditProduct', { product })}
                  activeOpacity={0.8}
                >
                  <Ionicons name="pencil" size={16} color="#ffffff" />
                  <Text style={styles.editBtnText}>Edit Product</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => setShowDeleteModal(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash-outline" size={16} color="#ffffff" />
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Inquiries & CTAs */}
          <View style={styles.ctaCard}>
            <Text style={styles.ctaHeading}>Direct Engineering Inquiries</Text>
            <Text style={styles.ctaSubtitle}>
              Contact our product specialists directly for quotes, bulk orders, and spec sheets.
            </Text>

            <TouchableOpacity
              style={styles.whatsappButton}
              onPress={handleWhatsApp}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#ffffff" />
              <Text style={styles.whatsappButtonText}>Quote on WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.phoneButton}
              onPress={handleCall}
              activeOpacity={0.85}
            >
              <Ionicons name="call-outline" size={18} color={Colors.textPrimary} />
              <Text style={styles.phoneButtonText}>Call Support (+971 50 123 4567)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Delete Modal */}
      <DeleteModal
        visible={showDeleteModal}
        title="Delete Product"
        itemTitle={product.name}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    color: Colors.textPrimary,
    fontSize: 16,
    marginBottom: 12,
  },
  backBtn: {
    backgroundColor: Colors.brandCoral,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageWrapper: {
    width: '100%',
    height: 320,
    backgroundColor: '#070b14',
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  floatingNav: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  navCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(15, 24, 43, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  categoryChip: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    backgroundColor: Colors.brandCoral,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    shadowColor: Colors.brandCoral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryChipText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  detailsContainer: {
    padding: 20,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaBadgeText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  refId: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  sectionHeader: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  adminCard: {
    backgroundColor: 'rgba(255, 111, 97, 0.08)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 111, 97, 0.25)',
    padding: 16,
    marginBottom: 24,
  },
  adminHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  adminTitle: {
    color: Colors.brandCoral,
    fontSize: 14,
    fontWeight: '700',
  },
  adminActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  editBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.danger,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  deleteBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  ctaCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
  },
  ctaHeading: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  ctaSubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 18,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    marginBottom: 10,
  },
  whatsappButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  phoneButtonText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});
