import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';

interface CategoryPillsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const allCategories = ['All', ...categories.filter((c) => c && c.toLowerCase() !== 'all')];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {allCategories.map((cat) => {
          const isSelected =
            (selectedCategory === '' && cat === 'All') ||
            selectedCategory.toLowerCase() === cat.toLowerCase();

          return (
            <TouchableOpacity
              key={cat}
              onPress={() => onSelectCategory(cat === 'All' ? '' : cat)}
              style={[
                styles.pill,
                isSelected ? styles.pillActive : styles.pillInactive,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.pillText,
                  isSelected ? styles.pillTextActive : styles.pillTextInactive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
  },
  pillInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.brandCoral,
    borderColor: Colors.brandCoral,
    shadowColor: Colors.brandCoral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pillTextInactive: {
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: '#ffffff',
  },
});
