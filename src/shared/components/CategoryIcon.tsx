import React from 'react';
import {
  Shirt,
  Smartphone,
  UtensilsCrossed,
  Sparkles,
  Home,
  Dumbbell,
  BookOpen,
  ShoppingBag,
} from 'lucide-react';
import type { Category } from '../types';
import { getCategoryInfo } from '../constants/categories';

interface CategoryIconProps {
  category: Category;
  size?: number;
  showBackground?: boolean;
}

const iconMap: Record<Category, React.ElementType> = {
  clothing: Shirt,
  electronics: Smartphone,
  food: UtensilsCrossed,
  beauty: Sparkles,
  home: Home,
  sports: Dumbbell,
  books: BookOpen,
  other: ShoppingBag,
};

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 20,
  showBackground = false,
}) => {
  const info = getCategoryInfo(category);
  const Icon = iconMap[category] || ShoppingBag;

  if (showBackground) {
    return (
      <div
        className="flex items-center justify-center rounded-lg"
        style={{
          width: size + 12,
          height: size + 12,
          backgroundColor: `${info.color}15`,
        }}
      >
        <Icon size={size} color={info.color} strokeWidth={2} />
      </div>
    );
  }

  return <Icon size={size} color={info.color} strokeWidth={2} />;
};

export { iconMap };
