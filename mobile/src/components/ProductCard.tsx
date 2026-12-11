import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Product } from '../api/products';
import { resolveProductImageUrl } from '../api/config';
import { useAuth } from '../context/AuthContext';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onEdit,
  onDelete,
}) => {
  const { isAuthenticated } = useAuth();

  const handleWhatsApp = () => {
    const phone = '971501234567'; // Plums and Pearls official line
    const text = encodeURIComponent(
      `Hello Plums and Pearls team, I am interested in getting a quote for: ${product.name} (Ref ID: #${product.id}, Category: ${product.category}).`
    );
    Linking.openURL(`https://wa.me/${phone}?text=${text}`);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: resolveProductImageUrl(product.image_path) }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{product.category}</Text>
        </View>

        {isAuthenticated && (
          <View style={styles.adminActionRow}>
            {onEdit && (
              <TouchableOpacity
                style={[styles.adminBtn, styles.editBtn]}
                onPress={(e) => {
                  e.stopPropagation?.();
                  onEdit();
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="pencil" size={14} color="#ffffff" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                style={[styles.adminBtn, styles.deleteBtn]}
                onPress={(e) => {
                  e.stopPropagation?.();
                  onDelete();
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={14} color="#ffffff" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {product.description || 'Premium industrial automation component with high reliability.'}
        </Text>

        <View style={styles.footerRow}>
          <TouchableOpacity
            style={styles.quoteBtn}
            onPress={(e) => {
              e.stopPropagation?.();
              handleWhatsApp();
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-whatsapp" size={15} color="#ffffff" />
            <Text style={styles.quoteBtnText}>Quick Quote</Text>
          </TouchableOpacity>

          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={14} color={Colors.brandCoral} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  imageContainer: {
    width: '100%',
    height: 180,
    backgroundColor: '#0a0f1d',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 24, 43, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryBadgeText: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  adminActionRow: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  adminBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  editBtn: {
    backgroundColor: '#3b82f6',
  },
  deleteBtn: {
    backgroundColor: Colors.danger,
  },
  content: {
    padding: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 6,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  quoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    gap: 6,
  },
  quoteBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 111, 97, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
