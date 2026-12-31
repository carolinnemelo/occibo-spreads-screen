import type { ComponentType } from 'react';
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  LayersIcon,
  LeftPageIcon,
  RightPageIcon,
  SpreadIcon,
  UnderlineIcon,
} from './icons';
import type { PageSide, Scope, TextAlign } from './types';

export interface MenuOption<Value> {
  value: Value;
  label: string;
  icon: ComponentType;
}

/** Tools that move into the More menu when the bar gets narrow, the last one first. */
export const COLLAPSIBLE = ['size', 'align', 'spacing', 'color', 'format', 'text', 'style', 'wrap', 'pages'] as const;

export type ToolId = 'history' | 'font' | (typeof COLLAPSIBLE)[number] | 'delete';

export const TOOLS: readonly ToolId[] = ['history', 'font', ...COLLAPSIBLE, 'delete'];

export const FONTS = [
  { name: 'Baloo 2', previewSize: 16 },
  { name: 'Inter', previewSize: 13 },
  { name: 'Roboto', previewSize: 13 },
  { name: 'Open Sans', previewSize: 13 },
] as const;

export const SIZE = { min: 6, max: 200 };

export const ALIGNMENTS: readonly MenuOption<TextAlign>[] = [
  { value: 'left', label: 'Align left', icon: AlignLeftIcon },
  { value: 'center', label: 'Align center', icon: AlignCenterIcon },
  { value: 'right', label: 'Align right', icon: AlignRightIcon },
  { value: 'justify', label: 'Justify', icon: AlignJustifyIcon },
];

export const FORMATS = [
  { key: 'bold', label: 'Bold', icon: BoldIcon },
  { key: 'italic', label: 'Italic', icon: ItalicIcon },
  { key: 'underline', label: 'Underline', icon: UnderlineIcon },
] as const;

export const SPACINGS = [
  { key: 'lineHeight', label: 'Line', min: 0.8, max: 3, step: 0.1 },
  { key: 'letterSpacing', label: 'Letter', min: -5, max: 20, step: 0.5 },
  { key: 'paragraphSpacing', label: 'Paragraph', min: 0, max: 100, step: 2 },
] as const;

export const BACKGROUNDS = [
  { value: '#ffffff', label: 'White' },
  { value: '#f3f4f6', label: 'Light grey' },
  { value: '#efe3d0', label: 'Sand' },
  { value: '#f8e8a6', label: 'Yellow' },
  { value: '#d8f0e4', label: 'Mint' },
  { value: '#f9dcd6', label: 'Pink' },
  { value: '#dce8f7', label: 'Light blue' },
  { value: '#2f3640', label: 'Charcoal' },
  { value: '#1e2a4a', label: 'Navy' },
  { value: '#2e4a3a', label: 'Forest' },
  { value: '#4a3426', label: 'Brown' },
  { value: '#4a2a5a', label: 'Plum' },
] as const;

/** Shown when the text boxes have different values. */
export const MIXED = 'Mixed';
export const MIXED_NUMBER = '–';

export const SCOPES: readonly MenuOption<Scope>[] = [
  { value: 'spread', label: 'This spread', icon: SpreadIcon },
  { value: 'book', label: 'All spreads', icon: LayersIcon },
];

export const PAGES: readonly MenuOption<PageSide>[] = [
  { value: 'left', label: 'Left', icon: LeftPageIcon },
  { value: 'right', label: 'Right', icon: RightPageIcon },
];
