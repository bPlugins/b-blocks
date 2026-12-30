import { __ } from '@wordpress/i18n';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];

export const pathTypeOptions = [
	{label:__('Wave','b-blocks'),value:'wave'},
	{label:__('Arc','b-blocks'),value:'arc'},
	{label:__('Circle','b-blocks'),value:'circle'},
	{label:__('Custom','b-blocks'),value:'custom'}
]