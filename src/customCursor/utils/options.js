import { __ } from '@wordpress/i18n';
export const cursorStyleTabs = [
  { name: 'shape', title: __('Cursor', 'b-blocks') },
  { name: 'effect', title: __('Click Effect', 'b-blocks') }
];

export const cursorShapeTabs = [
  { name: 'shape', title: __('Cursor', 'b-blocks') },
  { name: 'style', title: __('Shape Style', 'b-blocks') }
];

export const cursorEffectTabs = [
  { name: 'type', title: __('Effect Type', 'b-blocks') },
  { name: 'style', title: __('Effect Style', 'b-blocks') }
];

export const cursorSourceOptions = () => [
  { label: __('Default', 'b-blocks'), value: 'cursor', default: true },
  { label: __('Customizable Shape', 'b-blocks'), value: 'shape' }
]

export const cursorOptions = [
  { label: __('Default', 'b-blocks'), value: '', default: true },
  { label: __('Unset', 'b-blocks'), value: 'unset' },
  { label: __('Follow', 'b-blocks'), value: 'follow' },
  { label: __('Blob', 'b-blocks'), value: 'blob' },
  { label: __('Dot', 'b-blocks'), value: 'dot' },
  { label: __('Elastic', 'b-blocks'), value: 'elastic' }
]

export const cursorEffectsOptions = [
  { label: __("None", 'b-blocks'), value: "", default: true },
  { label: __('Unset', 'b-blocks'), value: 'unset' },
  { label: __("Spark", 'b-blocks'), value: "spark" },
  { label: __("Spark Simple", 'b-blocks'), value: "sparkSimple" },
  { label: __("Starburst", 'b-blocks'), value: "starburst" }
]

export const glitchBlendModeOptions = [
  { label: __('Normal', 'b-blocks'), value: 'normal' },
  { label: __('Multiply', 'b-blocks'), value: 'multiply' },
  { label: __('Screen', 'b-blocks'), value: 'screen' },
  { label: __('Overlay', 'b-blocks'), value: 'overlay' },
  { label: __('Difference', 'b-blocks'), value: 'difference' }
];

export const effectSparkEasingOptions = [
  { label: __('Ease Out', 'b-blocks'), value: 'ease-out', default: true },
  { label: __('Ease In', 'b-blocks'), value: 'ease-in' },
  { label: __('Ease In Out', 'b-blocks'), value: 'ease-in-out' },
  { label: __('Linear', 'b-blocks'), value: 'linear' }
]