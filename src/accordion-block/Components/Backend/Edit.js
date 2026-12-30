import { __ } from '@wordpress/i18n';

import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, SelectControl, Button, RangeControl, ColorPalette } from '@wordpress/components';
import '../../editor.scss';
import { useState } from 'react';
import oldClass from '../../../utils/oldClass';

const TEMPLATES = {
    none: { label: __('None', 'b-blocks'), items: [] },
    faq: {
        label: __('FAQ', 'b-blocks'),
        items: [
            {
                title: __('What is your return policy?', 'b-blocks'),
                content: __('We offer a 30-day money-back guarantee. If you\'re not satisfied with your purchase, contact our support team for a full refund.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('How long does shipping take?', 'b-blocks'),
                content: __('Standard shipping takes 5-7 business days. Express shipping options are available at checkout for faster delivery.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Do you offer customer support?', 'b-blocks'),
                content: __('Yes! Our customer support team is available 24/7 via email, phone, and live chat to assist you with any questions.', 'b-blocks'),
                isOpen: false
            }
        ]
    },
    features: {
        label: __('Product Features', 'b-blocks'),
        items: [
            {
                title: __('Easy to Use', 'b-blocks'),
                content: __('Our intuitive interface makes it simple to get started. No technical knowledge required - just install and start creating.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Fully Customizable', 'b-blocks'),
                content: __('Customize every aspect of your accordion with our powerful theme editor. Colors, spacing, fonts - it\'s all under your control.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Mobile Responsive', 'b-blocks'),
                content: __('Works perfectly on all devices. Your accordions will look great whether viewed on desktop, tablet, or mobile.', 'b-blocks'),
                isOpen: false
            }
        ]
    },
    timeline: {
        label: __('Timeline', 'b-blocks'),
        items: [
            {
                title: __('2020 - Foundation', 'b-blocks'),
                content: __('Our company was founded with a vision to create innovative solutions that make a difference in people\'s lives.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('2021 - Growth', 'b-blocks'),
                content: __('Expanded our team and launched three major products that received excellent feedback from customers worldwide.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('2022 - Innovation', 'b-blocks'),
                content: __('Introduced cutting-edge features and won multiple industry awards for innovation and customer satisfaction.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('2023 - Global Expansion', 'b-blocks'),
                content: __('Opened offices in 5 new countries and reached 1 million satisfied customers across the globe.', 'b-blocks'),
                isOpen: false
            }
        ]
    },
    pricing: {
        label: __('Pricing Details', 'b-blocks'),
        items: [
            {
                title: __('Basic Plan - $9/month', 'b-blocks'),
                content: __('Perfect for individuals and small projects. Includes 10 GB storage, basic support, and access to core features.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Pro Plan - $29/month', 'b-blocks'),
                content: __('Ideal for professionals and growing businesses. Includes 100 GB storage, priority support, and all premium features.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Enterprise Plan - Custom', 'b-blocks'),
                content: __('For large organizations with specific needs. Unlimited storage, dedicated support team, custom integrations, and SLA guarantees.', 'b-blocks'),
                isOpen: false
            }
        ]
    },
    steps: {
        label: __('Steps Guide', 'b-blocks'),
        items: [
            {
                title: __('Step 1: Sign Up', 'b-blocks'),
                content: __('Create your free account in seconds. Just enter your email address and choose a secure password to get started.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Step 2: Configure Settings', 'b-blocks'),
                content: __('Customize your preferences and connect your existing tools. Our setup wizard will guide you through the process.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Step 3: Add Content', 'b-blocks'),
                content: __('Start adding your content using our intuitive editor. Import existing data or create new content from scratch.', 'b-blocks'),
                isOpen: false
            },
            {
                title: __('Step 4: Publish & Share', 'b-blocks'),
                content: __('When you\'re ready, publish your work and share it with your audience. Track performance with built-in analytics.', 'b-blocks'),
                isOpen: false
            }
        ]
    }
};

const THEME_COLORS = [
    { name: __('Black', 'b-blocks'), color: '#000000' },
    { name: __('White', 'b-blocks'), color: '#FFFFFF' },
    { name: __('Light Gray', 'b-blocks'), color: '#f8f9fa' },
    { name: __('Gray', 'b-blocks'), color: '#6c757d' },
    { name: __('Dark Gray', 'b-blocks'), color: '#343a40' },
    { name: __('Blue', 'b-blocks'), color: '#0d6efd' },
    { name: __('Indigo', 'b-blocks'), color: '#6610f2' },
    { name: __('Purple', 'b-blocks'), color: '#6f42c1' },
    { name: __('Pink', 'b-blocks'), color: '#d63384' },
    { name: __('Red', 'b-blocks'), color: '#dc3545' },
    { name: __('Orange', 'b-blocks'), color: '#fd7e14' },
    { name: __('Yellow', 'b-blocks'), color: '#ffc107' },
    { name: __('Green', 'b-blocks'), color: '#198754' },
    { name: __('Teal', 'b-blocks'), color: '#20c997' },
    { name: __('Cyan', 'b-blocks'), color: '#0dcaf0' },
];

const Edit = ({ attributes, setAttributes }) => {

    const { items, theme, template, customStyles } = attributes;
    const [openItems, setOpenItems] = useState(items.map((item, index) => index === 0));

    const blockProps = useBlockProps({
        className: `b-blocks-accordion b-blocks-accordion-theme-${theme}${oldClass(`accordion-block accordion-theme-${theme}`)}`
    });

    const toggleItem = (index) => {
        const newOpenItems = [...openItems];
        newOpenItems[index] = !newOpenItems[index];
        setOpenItems(newOpenItems);
    };

    const addItem = () => {
        const newItems = [
            ...items,
            {
                title: __('New Accordion Item', 'b-blocks'),
                content: __('Add your content here.', 'b-blocks'),
                isOpen: false
            }
        ];
        setAttributes({ items: newItems });
        setOpenItems([...openItems, false]);
    };

    const removeItem = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        setAttributes({ items: newItems });
        const newOpenItems = openItems.filter((_, i) => i !== index);
        setOpenItems(newOpenItems);
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setAttributes({ items: newItems });
    };

    const applyTemplate = (templateKey) => {
        if (templateKey !== 'none' && TEMPLATES[templateKey]) {
            setAttributes({
                template: templateKey,
                items: TEMPLATES[templateKey].items
            });
            setOpenItems(TEMPLATES[templateKey].items.map(() => false));
        }
    };

    const updateCustomStyle = (key, value) => {
        setAttributes({
            customStyles: {
                ...customStyles,
                [key]: value
            }
        });
    };

    const getInlineStyles = () => {
        if (theme !== 'custom') return {};

        return {
            '--bBlocks-accordion-header-bg': customStyles.headerBgColor,
            '--bBlocks-accordion-header-text': customStyles.headerTextColor,
            '--bBlocks-accordion-content-bg': customStyles.contentBgColor,
            '--bBlocks-accordion-content-text': customStyles.contentTextColor,
            '--bBlocks-accordion-border-color': customStyles.borderColor,
            '--bBlocks-accordion-borderWidth': `${customStyles.borderWidth}px`,
            '--bBlocks-accordion-borderRadius': `${customStyles.borderRadius}px`,
            '--bBlocks-accordion-headerPadding': `${customStyles.headerPadding}px`,
            '--bBlocks-accordion-content-padding': `${customStyles.contentPadding}px`,
            '--bBlocks-accordion-header-font-size': `${customStyles.headerFontSize}px`,
            '--bBlocks-accordion-content-font-size': `${customStyles.contentFontSize}px`,
            '--bBlocks-accordion-icon-color': customStyles.iconColor,
            '--bBlocks-accordion-animation-speed': `${customStyles.animationSpeed}ms`
        };
    };

    return <>
        <InspectorControls>
            <PanelBody title={__('Accordion Items', 'b-blocks')} initialOpen={true}>
                <Button
                    variant="primary"
                    onClick={addItem}
                    style={{ width: '100%' }}
                >
                    {__('Add Item', 'b-blocks')}
                </Button>
            </PanelBody>

            <PanelBody title={__('Theme Settings', 'b-blocks')} initialOpen={false}>
                <SelectControl
                    label={__('Theme', 'b-blocks')}
                    value={theme}
                    options={[
                        { label: __('Modern', 'b-blocks'), value: 'modern' },
                        { label: __('Classic', 'b-blocks'), value: 'classic' },
                        { label: __('Minimal', 'b-blocks'), value: 'minimal' },
                        { label: __('Custom', 'b-blocks'), value: 'custom' }
                    ]}
                    onChange={(value) => setAttributes({ theme: value })}
                />
            </PanelBody>

            <PanelBody title={__('Templates', 'b-blocks')} initialOpen={false}>
                <SelectControl
                    label={__('Apply Template', 'b-blocks')}
                    value={template}
                    options={Object.keys(TEMPLATES).map(key => ({
                        label: TEMPLATES[key].label,
                        value: key
                    }))}
                    onChange={applyTemplate}
                    help={__('Select a pre-built template to get started quickly', 'b-blocks')}
                />
            </PanelBody>

            {theme === 'custom' && (
                <>
                    <PanelBody title={__('Header Styles', 'b-blocks')} initialOpen={false}>
                        <p><strong>{__('Background Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.headerBgColor}
                            onChange={(value) => updateCustomStyle('headerBgColor', value || '#f8f9fa')}
                        />
                        <p><strong>{__('Text Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.headerTextColor}
                            onChange={(value) => updateCustomStyle('headerTextColor', value || '#212529')}
                        />
                        <RangeControl
                            label={__('Font Size', 'b-blocks')}
                            value={customStyles.headerFontSize}
                            onChange={(value) => updateCustomStyle('headerFontSize', value)}
                            min={12}
                            max={32}
                        />
                        <RangeControl
                            label={__('Padding', 'b-blocks')}
                            value={customStyles.headerPadding}
                            onChange={(value) => updateCustomStyle('headerPadding', value)}
                            min={8}
                            max={40}
                        />
                    </PanelBody>

                    <PanelBody title={__('Content Styles', 'b-blocks')} initialOpen={false}>
                        <p><strong>{__('Background Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.contentBgColor}
                            onChange={(value) => updateCustomStyle('contentBgColor', value || '#ffffff')}
                        />
                        <p><strong>{__('Text Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.contentTextColor}
                            onChange={(value) => updateCustomStyle('contentTextColor', value || '#495057')}
                        />
                        <RangeControl
                            label={__('Font Size', 'b-blocks')}
                            value={customStyles.contentFontSize}
                            onChange={(value) => updateCustomStyle('contentFontSize', value)}
                            min={12}
                            max={24}
                        />
                        <RangeControl
                            label={__('Padding', 'b-blocks')}
                            value={customStyles.contentPadding}
                            onChange={(value) => updateCustomStyle('contentPadding', value)}
                            min={8}
                            max={40}
                        />
                    </PanelBody>

                    <PanelBody title={__('Border & Spacing', 'b-blocks')} initialOpen={false}>
                        <p><strong>{__('Border Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.borderColor}
                            onChange={(value) => updateCustomStyle('borderColor', value || '#dee2e6')}
                        />
                        <RangeControl
                            label={__('Border Width', 'b-blocks')}
                            value={customStyles.borderWidth}
                            onChange={(value) => updateCustomStyle('borderWidth', value)}
                            min={0}
                            max={5}
                        />
                        <RangeControl
                            label={__('Border Radius', 'b-blocks')}
                            value={customStyles.borderRadius}
                            onChange={(value) => updateCustomStyle('borderRadius', value)}
                            min={0}
                            max={30}
                        />
                    </PanelBody>

                    <PanelBody title={__('Icon & Animation', 'b-blocks')} initialOpen={false}>
                        <p><strong>{__('Icon Color', 'b-blocks')}</strong></p>
                        <ColorPalette
                            colors={THEME_COLORS}
                            value={customStyles.iconColor}
                            onChange={(value) => updateCustomStyle('iconColor', value || '#212529')}
                        />
                        <RangeControl
                            label={__('Animation Speed (ms)', 'b-blocks')}
                            value={customStyles.animationSpeed}
                            onChange={(value) => updateCustomStyle('animationSpeed', value)}
                            min={100}
                            max={1000}
                            step={50}
                        />
                    </PanelBody>
                </>
            )}
        </InspectorControls>

        <div {...blockProps} style={getInlineStyles()}>
            <div className={`b-blocks-accordion-items${oldClass('accordion-items')}`}>
                {items.map((item, index) => (
                    <div key={index} className={`b-blocks-accordion-item${oldClass('accordion-item')} ${openItems[index] ? 'is-open' : ''}`}>
                        <div className={`b-blocks-accordion-header${oldClass('accordion-header')}`}>
                            <button
                                className="b-blocks-accordion-toggle"
                                onClick={() => toggleItem(index)}
                                type="button"
                            >
                                <RichText
                                    tagName="span"
                                    value={item.title}
                                    onChange={(value) => updateItem(index, 'title', value)}
                                    placeholder={__('Accordion title...', 'b-blocks')}
                                    className={`b-blocks-accordion-title${oldClass('accordion-title')}`}
                                />
                                <span className={`b-blocks-accordion-icon${oldClass('accordion-icon')}`}>
                                    {openItems[index] ? '−' : '+'}
                                </span>
                            </button>
                            <Button
                                isDestructive
                                isSmall
                                onClick={() => removeItem(index)}
                                className="b-blocks-accordion-remove"
                            >
                                {__('Remove Item', 'b-blocks')}
                            </Button>
                        </div>
                        {openItems[index] && (
                            <div className={`b-blocks-accordion-content${oldClass('accordion-content')}`} style={{ maxHeight: 'unset' }}>
                                <RichText
                                    tagName="div"
                                    value={item.content}
                                    onChange={(value) => updateItem(index, 'content', value)}
                                    placeholder={__('Accordion content...', 'b-blocks')}
                                    className={`b-blocks-accordion-text${oldClass('accordion-text')}`}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {items.length === 0 && (
                <div className="b-blocks-accordion-empty">
                    <p>{__('No accordion items yet. Click "Add Item" to get started.', 'b-blocks')}</p>
                    <Button variant="primary" onClick={addItem}>
                        {__('Add Item', 'b-blocks')}
                    </Button>
                </div>
            )}
        </div>
    </>
}

export default Edit;