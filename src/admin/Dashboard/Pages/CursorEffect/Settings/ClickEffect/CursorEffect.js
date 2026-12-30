import { __ } from "@wordpress/i18n";
import { TabPanel} from "@wordpress/components";
import ClickEffectStyles from "./ClickEffectStyles";
import ClickEffectOptions from "./ClickEffectOptions";

const CursorEffect = ({ bBlocksCursor, setBBlocksCursor }) => {

  return (
    <>
      <TabPanel className='bPlTabPanel mini bPlMT10' activeClass='activeTab' tabs={[
        { name: 'effect', title: __('Effect Type', 'b-blocks') },
        { name: 'style', title: __('Effect Style', 'b-blocks') },
      ]}
      >
        {tab => <>
          {tab.name == 'effect' && <ClickEffectOptions value={bBlocksCursor?.effect || {}} onChange={value => setBBlocksCursor({ ...bBlocksCursor, effect: value })} />}
          {tab.name == 'style' && <ClickEffectStyles value={bBlocksCursor?.effect || {}} onChange={value => setBBlocksCursor({ ...bBlocksCursor, effect: value })} />}
        </>}
      </TabPanel>
    </>
  );
};

export default CursorEffect;