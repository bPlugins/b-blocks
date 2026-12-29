import { __ } from '@wordpress/i18n';
import { Spinner } from '@wordpress/components';
import { prefix } from '../../utils/data';

const Loading = () => <p className={`${prefix}Loading`}><Spinner /> {__('Loading...', 'b-blocks')}</p>;
export default Loading;