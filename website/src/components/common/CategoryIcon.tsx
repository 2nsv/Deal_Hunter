import React from 'react';
import {
  Cpu,
  Laptop,
  Monitor,
  PenTool,
  Smartphone,
  Tablet,
  Tv,
  Watch,
  Package,
} from 'lucide-react';

interface CategoryIconProps {
  slug: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ slug, className = 'w-5 h-5' }) => {
  switch (slug) {
    case 'mobile_phones':
      return <Smartphone className={className} />;
    case 'tablets':
      return <Tablet className={className} />;
    case 'laptops':
      return <Laptop className={className} />;
    case 'desktops':
      return <Cpu className={className} />;
    case 'monitors':
      return <Monitor className={className} />;
    case 'tvs':
      return <Tv className={className} />;
    case 'wearables':
      return <Watch className={className} />;
    case 'styli':
      return <PenTool className={className} />;
    default:
      return <Package className={className} />;
  }
};
