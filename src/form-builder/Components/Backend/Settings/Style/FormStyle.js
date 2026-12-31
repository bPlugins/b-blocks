import { Flex, PanelBody, RangeControl, SelectControl, __experimentalUnitControl as UnitControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, __experimentalBorderBoxControl as BorderBoxControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { Device , Background, Label, BoxControl, ShadowControl} from '../../../../../../../bpl-tools/Components';
import { CenterAlignIcon, LeftAlignIcon, RightAlignIcon } from '../../../../utils/icons';

const FormStyle = ({ attributes, updateObj,device }) => {
  const { styles } = attributes;
  const { form } = styles;
  return <PanelBody title={__('Form', 'b-blocks')} initialOpen={true} className='bPlPanelBody'>

    <SelectControl label={__('Form Width', 'b-blocks')} labelPosition='edge' options={[{ label: __('Full Width (100%)', 'b-blocks'), value: 'full' }, {label:__('Custom', 'b-blocks'), value:'custom'}]} value={form.width.type} onChange={val => updateObj('styles', val, 'form', 'width', 'type')} />
    {
      form.width.type === 'custom' && <>
        <UnitControl label={<Flex>{__('Width', 'b-blocks')}<Device /></Flex>} labelPosition='edge' value={form.width[device]} onChange={val => updateObj('styles', val, 'form', 'width',device)} isUnitSelectTabbable />
        <Flex align='center'>
          <Label className='flex1'>{__('Alignment', 'b-blocks')}</Label>
          <ToggleGroupControl className='flex1' __next40pxDefaultSize
            __nextHasNoMarginBottom
            isDeselectable value={form.align} onChange={(val) => updateObj('styles', val, 'form', 'align')} >

            <ToggleGroupControlOptionIcon label={__('Left', 'b-blocks')} value="left" icon={<LeftAlignIcon />} />
            <ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value="center" icon={<CenterAlignIcon />} />
            <ToggleGroupControlOptionIcon label={__('Right', 'b-blocks')} value="right" icon={<RightAlignIcon />} />

          </ToggleGroupControl>
        </Flex>
      </>
    }

    <Background label={__('Background', 'b-blocks')} value={form.bg} onChange={val => updateObj('styles', val, 'form', 'bg')} />
    
    <BoxControl label={<Flex>{__('Margin', 'b-blocks')}<Device /></Flex>} values={form[device].margin} onChange={val => updateObj('styles', val, 'form', device, 'margin')} />
    
    <BoxControl label={<Flex>{__('Padding', 'b-blocks')}<Device /></Flex>} values={form[device].padding} onChange={val=>updateObj('styles',val,'form',device,'padding')}/>

    <RangeControl label={<Flex>{__('Field Gap', 'b-blocks')} <Device/></Flex>} value={form[device].fieldGap} onChange={val => updateObj('styles', val, 'form', device, 'fieldGap')} />
    
    <BorderBoxControl label={__('Border', 'b-blocks')} value={form.border} onChange={val => updateObj('styles', val, 'form', 'border')} />
    
    <BoxControl className='bPlMT10' label={<Flex>{__('Border Radius', 'b-blocks')} <Device/></Flex>} values={form[device].radius} onChange={val => updateObj('styles', val, 'form', device, 'radius')} />
    
    <ShadowControl label={__('Shadow', 'b-blocks')} value={form.shadow} onChange={val=>updateObj('styles',val,'form','shadow')} />

    </PanelBody>
};

export default FormStyle;