import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeEuro,
  Bell,
  Bot,
  Boxes,
  BrainCircuit,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Command,
  Compass,
  Copy,
  Eye,
  FileDown,
  FileText,
  Files,
  Filter,
  FolderTree,
  Gauge,
  History,
  Image,
  Layers,
  LayoutDashboard,
  Lightbulb,
  LifeBuoy,
  ListChecks,
  Lock,
  MessageCircle,
  MoreHorizontal,
  MousePointerClick,
  Package,
  Pause,
  Pencil,
  Play,
  Plug,
  Plus,
  Radar,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Sheet,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Square,
  Star,
  Store,
  TrendingUp,
  Truck,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  AlertTriangle, ArrowRight, ArrowUpRight, BadgeEuro, Bell, Bot, Boxes, BrainCircuit,
  Calendar, Check, CheckCircle2, ChevronDown, ChevronRight, Circle, Clock, Command,
  Compass, Copy, Eye, FileDown, FileText, Files, Filter, FolderTree, Gauge, History,
  Image, Layers, LayoutDashboard, Lightbulb, LifeBuoy, ListChecks, Lock, MessageCircle,
  MoreHorizontal, MousePointerClick, Package, Pause, Pencil, Play, Plug, Plus, Radar,
  RefreshCw, RotateCcw, Search, Settings, Sheet, ShieldCheck, ShoppingCart, Sparkles,
  Square, Star, Store, TrendingUp, Truck, Users, X, Zap,
};

interface IconProps {
  name: string;
  className?: string;
  strokeWidth?: number;
  size?: number;
}

export function Icon({ name, className, strokeWidth = 1.9, size }: IconProps) {
  const Cmp = ICONS[name] ?? Bot;
  return <Cmp className={className} strokeWidth={strokeWidth} size={size} />;
}
