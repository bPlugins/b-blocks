import { __ } from '@wordpress/i18n';

export const shapeAndEffectOptions = [
  { name: 'shape', title: __('Cursor', 'b-blocks') },
  { name: 'effect', title: __('Click Effect', 'b-blocks') }
]

export const shapeStyleTabs = [
  { name: 'type', title: __('Shape', 'b-blocks') },
  { name: 'style', title: __('Shape Style', 'b-blocks') }
]

export const cursorOptions = [
  { label: __('Default', 'b-blocks'), value: '', default: true },
  { label: __('Follow', 'b-blocks'), value: 'follow' },
  { label: __('Blob', 'b-blocks'), value: 'blob' },
  { label: __('Dot', 'b-blocks'), value: 'dot' },
  { label: __('Elastic', 'b-blocks'), value: 'elastic' }
]

export const cursorEffectsOptions = [
  { label: __('None', 'b-blocks'), value: '', default: true },
  { label: __('Spark', 'b-blocks'), value: 'spark' },
  { label: __('Spark Simple', 'b-blocks'), value: 'sparkSimple' },
  { label: __('Starburst', 'b-blocks'), value: 'starburst' }
]