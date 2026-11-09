
import {
  LayoutDashboard,
  FileText,
  Plus,
  Image,
  Tags,
  Calendar,
  Clock,
  Globe,
  Users,
  Settings,
  HelpCircle,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Upload,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  Menu,
  LayoutGrid,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Grid: LayoutGrid,
  FileText,
  Plus,
  Image,
  Tags,
  Calendar,
  Clock,
  Globe,
  Users,
  Settings,
  HelpCircle,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Upload,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  Menu,
};

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className = "" }: IconProps) {
  const IconComponent = icons[name] ?? LayoutGrid;

  return <IconComponent className={className} />;
}

export default Icon;
