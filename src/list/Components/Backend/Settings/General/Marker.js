import { Flex, PanelBody, SelectControl, TextControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n';

import { Label } from '../../../../../../../bpl-tools/Components';

import { markerOptions } from '../../../../utils/options'

const Marker = (props) => {
  const { attributes, updateObj } = props;
  const { marker } = attributes;
  const { markerType} = marker;
  return <PanelBody className='bPlPanelBody' title={__('Marker', 'b-blocks')} initialOpen={false}>
    <Flex align='center'>
      <Label className='flex1 bPlMT0'>{__('Marker Type', 'b-blocks')}</Label>
      <SelectControl className='flex1' options={markerOptions} value={markerType} onChange={(val)=>updateObj('marker', val, 'markerType')} />
    </Flex>

   {markerType==='emoji' && <TextControl label={__('Emoji', 'b-blocks')} value={marker.emoji} onChange={(val) => updateObj('marker', val, 'emoji')} />}
	</PanelBody>
}
export default Marker