import { __ } from '@wordpress/i18n';

const NoHeading = () => {
    return <div style={{ padding: '14px' }}>
        <p style={{ margin: '0px' }}>
            {__('No headings were found on this page!', 'b-blocks')}
        </p>
    </div>
};
export default NoHeading;