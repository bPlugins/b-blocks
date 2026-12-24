import { useState } from 'react';
import { PanelBody , __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ColorControl, Typography } from '../../../../../../../bpl-tools/Components';

const TabsTitleStyle = ({ attributes, updateObj }) => {
  const [active, setActive] = useState('normal');
  const [normal, setNormal] = useState('normal');
  
  const { styles } = attributes;

  const { tabTitle } = styles;
  

  return <PanelBody className='bPlPanelBody' title={__('Tabs Title', 'b-blocks')} initialOpen={false}>

    <Typography label={__('Typography', 'b-blocks')} value={tabTitle.typography} onChange={val => updateObj('styles', val, 'tabTitle', 'typography')} />

    <ToggleGroupControl className='flex1 bPlMT10' __next40pxDefaultSize __nextHasNoMarginBottom isBlock value={active} onChange={(val) => {
      setActive(val)
      setNormal('normal')
    }}>
                <ToggleGroupControlOption label='Default' value='normal' />
                <ToggleGroupControlOption label='Active' value='active' />
          </ToggleGroupControl>
      
          <ToggleGroupControl  className='flex1 bPlMT10' __next40pxDefaultSize __nextHasNoMarginBottom isBlock value={normal} onChange={(val) => setNormal(val)}>
                <ToggleGroupControlOption label='Normal' value='normal' />
                <ToggleGroupControlOption label='Hover' value='hover' />
    </ToggleGroupControl>
    
    <ColorControl label={__('Color', 'b-blocks')} value={tabTitle[active][normal].color} onChange={val=>updateObj('styles',val,'tabTitle',active,normal,'color')} />
    
    </PanelBody>
};

export default TabsTitleStyle;