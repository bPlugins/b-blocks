import { useEffect, useState } from 'react';
import { compose } from '@wordpress/compose';
import { withDispatch, withSelect, useSelect } from '@wordpress/data';
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { registerPlugin } from '@wordpress/plugins';
// const { registerPlugin } = wp.plugins;
import { Flex, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { debounce } from '../../../bpl-tools/utils/functions';

import OptionSettings from './settings/OptionSettings';
import { pluginIcon } from './utils/icons';

import './editor.scss';
import { Button } from '@wordpress/components';
// const customEvent = new CustomEvent('dataFetched2');
const Settings = props => {
  const { postMeta, setPostMeta } = props;

  const [isSaving, setIsSaving] = useState(false);

  const isSavingPost = useSelect((select) => select('core/editor').isSavingPost(), []);
  const isPublishingPost = useSelect((select) => select('core/editor').isPublishingPost(), []);


  const [csbAvScrData, setCsbAvScrData] = useState(JSON.parse(postMeta?.bBlocksCursorData || '{}'));

  useEffect(() => {
    debounce(() => {
      if (csbAvScrData) {
        // setPostMeta({ bBlocksCursorData: JSON.stringify(csbAvScrData) });
        document.dispatchEvent(new CustomEvent('bBlocksCursorCustomEventOnCursor', {
          detail: {
            data: csbAvScrData
          }
        }));
      }
    }, 600)();
  }, [csbAvScrData]);


  useEffect(() => {
    setIsSaving(isSavingPost || isPublishingPost);
  }, [isSavingPost, isPublishingPost]);



  const handlePublish = async () => {
    setIsSaving(true);
    setPostMeta({ bBlocksCursorData: JSON.stringify(csbAvScrData) });
   await wp.data.dispatch('core/editor').savePost();
  };

  return <>
    <div>
      <PluginSidebarMoreMenuItem target='b-blocks-custom-cursor'>bBlocks</PluginSidebarMoreMenuItem>
      <PluginSidebar name='b-blocks-custom-cursor' title={__('bBlocks - Cursor and Click effect settings.', 'b-blocks')}>
        <PanelBody className='bPlPanelBody' title={__('Cursor', 'b-blocks')} initialOpen={true}>
          <OptionSettings {...{ csbAvScrData, setCsbAvScrData }} />

          <Flex className='mt-5' justify='end' width='100%'><Button className='settings-custom-cursor-button' type='button' variant='primary' onClick={handlePublish} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</Button></Flex>
        </PanelBody>
      </PluginSidebar>
    </div>
  </>
};

const EnhancedSettings = compose([
  withSelect((select) => {
    return {
      postMeta: select('core/editor').getEditedPostAttribute('meta'),
      postType: select('core/editor').getCurrentPostType(),
    };
  }),
  withDispatch((dispatch) => {
    return {
      setPostMeta: (newMeta) => {
        dispatch('core/editor').editPost({ meta: newMeta });
      }
    };
  })
])(Settings);

registerPlugin('b-blocks-custom-cursor', {
  icon: pluginIcon,
  render: EnhancedSettings,
});
export default EnhancedSettings;