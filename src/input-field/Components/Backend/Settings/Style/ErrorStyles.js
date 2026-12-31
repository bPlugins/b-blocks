import { __experimentalBorderBoxControl as BorderBoxControl, Flex, PanelBody, ToggleControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { Background, BoxControl, ColorControl, Device, Typography } from '../../../../../../../bpl-tools/Components';
import { useState } from 'react';

const ErrorStyles = ({ attributes, setAttributes, updateObj, device, hasInput = true }) => {
  const { styles, isShowDemoError = false } = attributes;
  const { error } = styles;

  const [pickedGroup, setGroup] = useState('text');
  const group = hasInput ? pickedGroup : 'text';

  return <PanelBody title={__('Error Styles', 'b-blocks')} className='bPlPanelBody' initialOpen={false}>
    <ToggleControl label={__('Show the error in the editor', 'b-blocks')} help={__('Preview only: the page shows errors when a visitor sends the form.', 'b-blocks')} checked={isShowDemoError} onChange={(val) => setAttributes({ isShowDemoError: val })} />
    
        {hasInput && <ToggleGroupControl __next40pxDefaultSize __nextHasNoMarginBottom isBlock value={group} onChange={(val) => { setGroup(val) }} className='bPlMT10 bPlMB10' >
          <ToggleGroupControlOption label={__('Error Text', 'b-blocks')} value='text' />
          <ToggleGroupControlOption label={__('Error Input', 'b-blocks')} value='input' />
        </ToggleGroupControl>}
    
    {
      group === 'text' && <>
        <ColorControl label={__('Color', 'b-blocks')} value={error.text.color} onChange={val => updateObj('styles', val, 'error', 'text', 'color')} defaultColor='#f5222d' />
        <Background label={__('Background', 'b-blocks')} value={error.text.bg} onChange={val => updateObj('styles', val, 'error', 'text','bg')} isImage={false} />
        <Typography label={__('Typography', 'b-blocks')} value={error.text.typo} onChange={val => updateObj('styles', val, 'error', 'text','typo')} />
      </>
    }

    <BoxControl className='bPlMT10' label={<Flex>{__('Margin', 'b-blocks')} <Device /></Flex>} values={error[group][device].margin} onChange={val => updateObj('styles', val, 'error', group, device, 'margin')} />
    <BoxControl className='bPlMT10' label={<Flex>{__('Padding', 'b-blocks')} <Device /></Flex>} values={error[group][device].padding} onChange={val => updateObj('styles', val, 'error', group, device, 'padding')} />
    <BorderBoxControl className='bPlMT10' label={<Flex>{__('Border', 'b-blocks')} <Device /></Flex>} value={error[group][device].border} onChange={val => updateObj('styles', val, 'error', group, device, 'border')} defaultValue={{}} />
    <BoxControl className='bPlMT10' label={<Flex>{__('Border Radius', 'b-blocks')} <Device /></Flex>} values={error[group][device].radius} onChange={val => updateObj('styles', val, 'error', group, device, 'radius')} />

    </PanelBody>
};

export default ErrorStyles;