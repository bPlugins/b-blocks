import { __ } from '@wordpress/i18n';
import { TabPanel, ToggleControl } from '@wordpress/components';

import ShapeStyle from '../Style/ShapeStyle';
import ShapeType from './ShapeType';

import { shapeStyleTabs } from '../../utils/options';

const CursorShape = ({ bBlocksCursor, setBBlocksCursor }) => {
  const { enableCursor = true } = bBlocksCursor || {};
  return (
    <>
      <TabPanel className="bPlTabPanel small bPlMT10" activeClass='activeTab' tabs={shapeStyleTabs}>
        {
          tab => <>
            {tab.name == 'type' && <>
              <ToggleControl className="bPlMT10" defaultValue={true} label={__("Enable Default Cursor", 'b-blocks')} checked={enableCursor} onChange={value => setBBlocksCursor({ ...bBlocksCursor, enableCursor: value })} />
              <ShapeType value={bBlocksCursor?.shape || {}} onChange={value => setBBlocksCursor({ ...bBlocksCursor, shape: value })} />
            </>}
            {tab.name == 'style' && <ShapeStyle value={bBlocksCursor?.shape || {}} onChange={value => setBBlocksCursor({ ...bBlocksCursor, shape: value })} />}
          </>
        }
      </TabPanel>
    </>
  );
};

export default CursorShape;