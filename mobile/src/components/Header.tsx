import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onOpenSettings?: () => void;
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, title, subtitle }) => {
  const { isAuthenticated, user } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.logoGroup}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandTitle}>{title || 'Plums & Pearls'}</Text>
            <Text style={styles.brandSubtitle}>
              {subtitle || (isAuthenticated ? `Admin • @${user?.username}` : 'Automation Solutions')}
            </Text>
          </View>
        </View>

        <View style={styles.actionsGroup}>
          {isAuthenticated && (
            <View style={styles.adminBadge}>
              <View style={styles.onlineDot} />
              <Text style={styles.adminBadgeText}>ADMIN</Text>
            </View>
          )}

          {onOpenSettings && (
            <TouchableOpacity
              onPress={onOpenSettings}
              style={styles.iconButton}
              activeOpacity={0.7}
              accessibilityLabel="Server Settings"
            >
              <Ionicons name="server-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.brandNavyDark,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 8,
  },
  brandTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  brandSubtitle: {
    color: Colors.brandCoral,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 111, 97, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 111, 97, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.brandCoral,
  },
  adminBadgeText: {
    color: Colors.brandCoral,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
