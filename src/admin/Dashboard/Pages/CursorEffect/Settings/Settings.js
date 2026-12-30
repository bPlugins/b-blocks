import { useEffect, useState } from "react";

import { Button, SelectControl, TabPanel } from "@wordpress/components";
import { __ } from "@wordpress/i18n";

import CursorEffect from "./ClickEffect/CursorEffect";
import CursorShape from "./General/CursorShape";
import { cursorSourceOptions } from "../../../../../customCursor/utils/options";
import { useWPAjax } from "../../../../../../../bpl-tools/hooks";
import { shapeAndEffectOptions } from "../utils/options";

const Settings = ({ info }) => {
  const { nonce } = info;
  const [bBlocksCursor, setBBlocksCursor] = useState(null);

  // fetch token from bplugins server using ajax
  const { data, isLoading, saveData } = useWPAjax('bBlocks_cursor_data_settings', { nonce }); //authorize

  useEffect(() => {
    if (!isLoading && data && !bBlocksCursor) {
      setBBlocksCursor(data);
    }
  }, [isLoading])


  const saveInformation = () => {
    saveData({ bBlocksCustomCursor: JSON.stringify(bBlocksCursor), save: true });
  }

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("bBlocksCursorPlayground", {
      detail: {
        data: bBlocksCursor
      }
    }));
  }, [JSON.stringify(bBlocksCursor)]);

  return (
    <div className='custom-cursor-settings-container'>
      <h3 className='custom-cursor-title'>{__('Settings', 'b-blocks')}</h3>
      <div className='custom-cursor-settings'>
        <TabPanel className="bPlTabPanel" activeClass='activeTab' tabs={shapeAndEffectOptions}>
          {tab => <>

            {tab.name == "shape" && <>

              <SelectControl className="bPlMT10" label={__("Select Cursor Source", 'b-blocks')} labelPosition="edge" options={cursorSourceOptions()} value={bBlocksCursor?.source} onChange={value => setBBlocksCursor({ ...bBlocksCursor, source: value })} />

              {bBlocksCursor?.source === "shape" && <CursorShape {...{ bBlocksCursor, setBBlocksCursor }} />}

            </>}

            {tab.name == "effect" && <CursorEffect {...{ bBlocksCursor, setBBlocksCursor }} />}

          </>}
        </TabPanel>

        <Button onClick={() => saveInformation()} className={`custom-cursor-dashboard-button ${isLoading ? "btnSaving" : ""}`} variant="primary">{isLoading ? __('Saving...', 'b-blocks') : __('Save', 'b-blocks')}</Button>

      </div>
    </div>
  );
};

export default Settings;