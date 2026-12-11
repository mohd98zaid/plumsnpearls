import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Header } from '../components/Header';
import { BrandCarousel } from '../components/BrandCarousel';
import { ProductCard } from '../components/ProductCard';
import { Product, fetchProducts, deleteProduct } from '../api/products';
import { useAuth } from '../context/AuthContext';
import { DeleteModal } from '../components/DeleteModal';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { isAuthenticated, stats, refreshStats } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await fetchProducts();
      setFeaturedProducts(data.slice(0, 5));
      await refreshStats();
    } catch (e) {
      console.warn('Error loading home data:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshStats]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.brandCoral}
          />
        }
      >
        {/* Hero Section */}
        <View style={styles.heroBanner}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>INDUSTRIAL AUTOMATION LEADER</Text>
          </View>
          <Text style={styles.heroTitle}>
            Engineering <Text style={styles.highlightText}>Excellence</Text> for Modern Industry
          </Text>
          <Text style={styles.heroDescription}>
            Plums and Pearls provides premium automation solutions, sensors, controllers, and components from globally renowned manufacturers.
          </Text>

          {/* Quick Metrics Bar */}
          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{stats?.total_products ?? featuredProducts.length}+</Text>
              <Text style={styles.metricLabel}>Products</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{stats?.total_brands ?? 16}+</Text>
              <Text style={styles.metricLabel}>Brands</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>100%</Text>
              <Text style={styles.metricLabel}>Authentic</Text>
            </View>
          </View>

          {/* Call to action */}
          <View style={styles.ctaRow}>
            <TouchableOpacity
              style={styles.primaryCta}
              onPress={() => navigation.navigate('Catalog')}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryCtaText}>Browse Catalog</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" />
            </TouchableOpacity>

            {isAuthenticated ? (
              <TouchableOpacity
                style={styles.adminCta}
                onPress={() => navigation.navigate('AddEditProduct')}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle" size={18} color={Colors.brandCoral} />
                <Text style={styles.adminCtaText}>Add Product</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.secondaryCta}
                onPress={() => navigation.navigate('AdminTab')}
                activeOpacity={0.8}
              >
                <Ionicons name="lock-closed-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.secondaryCtaText}>Admin Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Global Partner Brands Carousel */}
        <BrandCarousel refreshTrigger={featuredProducts.length} />

        {/* Featured Products Showcase */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionSubtitle}>PORTFOLIO</Text>
            <Text style={styles.sectionTitle}>Featured Products</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Catalog')}
            activeOpacity={0.7}
          >
            <Text style={styles.seeAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productsList}>
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
              onEdit={() => navigation.navigate('AddEditProduct', { product })}
              onDelete={() => setDeleteTarget(product)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        visible={!!deleteTarget}
        title="Delete Product"
        itemTitle={deleteTarget?.name}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroBanner: {
    margin: 16,
    padding: 22,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 111, 97, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 111, 97, 0.3)',
  },
  heroBadgeText: {
    color: Colors.brandCoral,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroTitle: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 10,
  },
  highlightText: {
    color: Colors.brandCoral,
  },
  heroDescription: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 24, 43, 0.6)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricNumber: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brandCoral,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    shadowColor: Colors.brandCoral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryCtaText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  secondaryCtaText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  adminCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 111, 97, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.brandCoral,
    gap: 6,
  },
  adminCtaText: {
    color: Colors.brandCoral,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  sectionSubtitle: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    color: Colors.brandCoral,
    fontSize: 13,
    fontWeight: '600',
  },
  productsList: {
    paddingHorizontal: 16,
  },
});
