import {
  createElement,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowLeftRight,
  BookOpen,
  BookMarked,
  BookOpenCheck,
  Bike,
  BedDouble,
  Building2,
  Camera,
  CarFront,
  Check,
  CircleCheck,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  CircleHelp,
  Clock3,
  CloudRain,
  CloudSun,
  Compass,
  Copy,
  Crosshair,
  Download,
  DoorOpen,
  Earth,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Footprints,
  Fullscreen,
  Gamepad2,
  GraduationCap,
  House,
  Info,
  Languages,
  Layers,
  LocateFixed,
  Map,
  MapPin,
  MapPinned,
  Maximize2,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Music2,
  Navigation,
  Pause,
  PenTool,
  PersonStanding,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Route,
  School,
  Search,
  Settings,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Timer,
  Trees,
  Trophy,
  University,
  Utensils,
  Users,
  View,
  Volume2,
  VolumeX,
  Waypoints,
  X,
  ZoomIn,
  ZoomOut,
  Landmark,
  LibraryBig,
  Medal,
  Rabbit,
  Palette,
  Scan,
  Keyboard,
  Mouse,
  Smartphone,
  SquareArrowOutUpRight,
  SquareCheckBig,
  Target,
  Heart,
  BusFront,
  NotebookTabs,
  GlassWater,
  Dribbble,
  List,
  ChevronsUp,
  Activity,
  ShoppingBag,
  WandSparkles,
  Coffee,
} from 'lucide'
import { type Kind } from '../content/guide'
import type { Mode } from '../world/anteater'

const icons = {
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowLeftRight,
  BookOpen,
  BookMarked,
  BookOpenCheck,
  Bike,
  BedDouble,
  Building2,
  Camera,
  CarFront,
  Check,
  CircleCheck,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  CircleHelp,
  Clock3,
  CloudRain,
  CloudSun,
  Compass,
  Copy,
  Crosshair,
  Download,
  DoorOpen,
  Earth,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Footprints,
  Fullscreen,
  Gamepad2,
  GraduationCap,
  House,
  Info,
  Languages,
  Layers,
  LocateFixed,
  Map,
  MapPin,
  MapPinned,
  Maximize2,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Music2,
  Navigation,
  Pause,
  PenTool,
  PersonStanding,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Route,
  School,
  Search,
  Settings,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Timer,
  Trees,
  Trophy,
  University,
  Utensils,
  Users,
  View,
  Volume2,
  VolumeX,
  Waypoints,
  X,
  ZoomIn,
  ZoomOut,
  Landmark,
  LibraryBig,
  Medal,
  Rabbit,
  Palette,
  Scan,
  Keyboard,
  Mouse,
  Smartphone,
  SquareArrowOutUpRight,
  SquareCheckBig,
  Target,
  Heart,
  BusFront,
  NotebookTabs,
  GlassWater,
  Dribbble,
  List,
  ChevronsUp,
  Activity,
  ShoppingBag,
  WandSparkles,
  Coffee,
}
export type Icon = keyof typeof icons
const svg: Partial<Record<Icon, string>> = {}
export function icon(name: Icon) {
  if (!svg[name]) {
    const el = createElement(icons[name])
    el.setAttribute('aria-hidden', 'true')
    svg[name] = el.outerHTML
  }
  return svg[name]!
}
export const kindIcon: Record<Kind, Icon> = {
  study: 'University',
  arts: 'Palette',
  park: 'Trees',
  sport: 'Trophy',
  transit: 'BusFront',
  housing: 'BedDouble',
  life: 'Utensils',
  other: 'Building2',
}
export const modeIcon: Record<Mode, Icon> = {
  walk: 'Footprints',
  fly: 'Navigation',
  bike: 'Bike',
  cart: 'CarFront',
}
export function esc(s: string | number) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
export const at = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!
export const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
export const button = (action: string, content: string, label = '', cls = '', extra = '') =>
  '<button type="button" class="' +
  cls +
  '" data-action="' +
  esc(action) +
  '" ' +
  (label ? 'aria-label="' + esc(label) + '" title="' + esc(label) + '" ' : '') +
  extra +
  '>' +
  content +
  '</button>'
export const tool = (act: string, i: Icon, label: string, cls = '') =>
  button(act, icon(i), label, 'tool ' + cls)
export const link = (url: string, text: string, cls = '') =>
  '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>'
export const credit = () =>
  link('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors', 'credit')
export function timeStr(minutes: number) {
  const num = Math.floor(minutes)
  return ('' + Math.floor(num / 60)).padStart(2, '0') + ':' + ('' + (num % 60)).padStart(2, '0')
}
export const fmtTime = (n: number) => Math.floor(n / 60) + ':' + (n % 60).toFixed(1).padStart(4, '0')
export const key = (k: string) => '<kbd>' + esc(k) + '</kbd>'
