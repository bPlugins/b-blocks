// image source
export const imgSrcOptions = [
	{ label: __('Custom', 'b-blocks'), value: 'custom' },
	{ label: __('Featured Image', 'b-blocks'), value: 'featured' }
]
export const imgStyleOptions = [
	{ label: __('Rounded', 'b-blocks'), value: 'rounded' },
	{ label: __('Square', 'b-blocks'), value: 'square' },
	{ label: __('Circle', 'b-blocks'), value: 'Circle' },
	{ label: __('Octagon', 'b-blocks'), value: 'Octagon' },
	{ label: __('Rhombus', 'b-blocks'), value: 'Rhombus' },
	{ label: __('Triangle', 'b-blocks'), value: 'Triangle' }
]
export const imgSizes = [
	{ label: __('Default', 'b-blocks'), value: 'default' },
	{ label: __('Thumbnail', 'b-blocks'), value: 'thumbnail' },
	{ label: __('Medium', 'b-blocks'), value: 'medium' },
	{ label: __('Large', 'b-blocks'), value: 'large' },
	{ label: __('Full', 'b-blocks'), value: 'full' }
]
export const imgFitOptions = [
	{ label: __('Cover', 'b-blocks'), value: 'cover' },
	{ label: __('Contain', 'b-blocks'), value: 'contain' },
	{ label: __('Fill', 'b-blocks'), value: 'fill' }
]
export const hoverEffectOptions = [
	{ label: __('No Effect', 'b-blocks'), value: 'none' },
	{ label: __('Zoom in', 'b-blocks'), value: 'zoomIn' },
	{ label: __('Zoom out', 'b-blocks'), value: 'zoomOut' },
	{ label: __('Blur', 'b-blocks'), value: 'blur' },
]
export const imgAlignOptions = [
	{ label: __('Left', 'b-blocks'), value: 'start', icon: 'align-left' },
	{ label: __('Center', 'b-blocks'), value: 'center', icon: 'align-center' },
	{ label: __('Right', 'b-blocks'), value: 'end', icon: 'align-right' },
]
// colors
export const colors = [
	{ name: 'red', color: '#f00' },
	{ name: 'white', color: '#fff' },
	{ name: 'purple', color: 'purple' },
	{ name: 'blue', color: '#00f' },
	{ name: 'green', color: 'green' },
	{ name: 'yellow', color: 'yellow' },
	{ name: 'pink', color: 'pink' },
	{ name: 'violet', color: 'violet' },
	{ name: 'tomato', color: 'tomato' }
];

export const textAlignOptions = [
	{ label: __('Left', 'b-blocks'), value: 'left', icon: 'editor-alignleft' },
	{ label: __('Center', 'b-blocks'), value: 'center', icon: 'editor-aligncenter' },
	{ label: __('Right', 'b-blocks'), value: 'right', icon: 'editor-alignright' },
	{ label: __('Justify', 'b-blocks'), value: 'justify', icon: 'editor-justify' },
]

export const hAlignOptions = [
	{ label: __('Left', 'b-blocks'), value: 'left', icon: 'align-left' },
	{ label: __('Center', 'b-blocks'), value: 'center', icon: 'align-center' },
	{ label: __('Right', 'b-blocks'), value: 'right', icon: 'align-right' }
]

export const vAlignOptions = [
	{ label: __('Top', 'b-blocks'), value: 'top' },
	{ label: __('Middle', 'b-blocks'), value: 'middle' },
	{ label: __('Bottom', 'b-blocks'), value: 'bottom' }
]

import { __ } from '@wordpress/i18n';

export const animationOptions = [
	{ label: __('None', 'b-blocks'), value: '' },
	{ label: __('Bounce', 'b-blocks'), value: 'nBounce' },
	{ label: __('Pulse', 'b-blocks'), value: 'nPulse' },
	{ label: __('Spin', 'b-blocks'), value: 'nSpin' },
	{ label: __('Shake', 'b-blocks'), value: 'nShake' },
	{ label: __('Wiggle', 'b-blocks'), value: 'nWiggle' },
	{ label: __('Ping', 'b-blocks'), value: 'nPing' },
	{ label: __('Float', 'b-blocks'), value: 'nFloat' },
];
export const hAnimationOptions = [
	{ label: __('None', 'b-blocks'), value: '' },
	{ label: __('Bounce', 'b-blocks'), value: 'hBounce' },
	{ label: __('Pulse', 'b-blocks'), value: 'hPulse' },
	{ label: __('Spin', 'b-blocks'), value: 'hSpin' },
	{ label: __('Shake', 'b-blocks'), value: 'hShake' },
	{ label: __('Wiggle', 'b-blocks'), value: 'hWiggle' },
	{ label: __('Ping', 'b-blocks'), value: 'hPing' },
	{ label: __('Float', 'b-blocks'), value: 'hFloat' },
];

export const iterationOptions = [
	{ label: __('None', 'b-blocks'), value: '' },
	{ label: __('Infinite', 'b-blocks'), value: 'infinite' },
	{ label: __('Number', 'b-blocks'), value: 'number' }
]