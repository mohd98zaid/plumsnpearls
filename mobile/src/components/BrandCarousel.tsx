import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors } from '../theme/colors';
import { Brand, fetchBrands } from '../api/brands';
import { resolveBrandLogoUrl } from '../api/config';

interface BrandCarouselProps {
  onBrandPress?: (brand: Brand) => void;
  refreshTrigger?: number;
}

export const BrandCarousel: React.FC<BrandCarouselProps> = ({ onBrandPress, refreshTrigger }) => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadBrands = async () => {
      try {
        const data = await fetchBrands();
        if (isMounted) setBrands(data);
      } catch (e) {
        console.warn('Failed to load brands:', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadBrands();
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={Colors.brandCoral} />
      </View>
    );
  }

  if (brands.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>PARTNER BRANDS</Text>
        <Text style={styles.brandCount}>{brands.length} Global Partners</Text>
      </View>

      <FlatList
        data={brands}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.brandCard}
            activeOpacity={0.8}
            onPress={() => onBrandPress?.(item)}
          >
            <Image
              source={{ uri: resolveBrandLogoUrl(item.logo_path) }}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.brandName} numberOfLines={1}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    color: Colors.brandCoral,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  brandCount: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  brandCard: {
    width: 120,
    height: 90,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  logoImage: {
    width: 70,
    height: 45,
    marginBottom: 6,
  },
  brandName: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
