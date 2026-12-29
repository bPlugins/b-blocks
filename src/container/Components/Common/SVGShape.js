import SafeSVG from '../../../utils/SafeSVG';
import { Abstract, AsymmetricCurve, AsymmetricTriangle, OceanWave } from '../../utils/icons';

const SVGShape = ({ data, isBackend = false }) => {
	const { isUpload, uploadSvg, type } = data || {};

	return isUpload ? <SafeSVG src={uploadSvg?.url} isOwn={isBackend ? undefined : uploadSvg?.isOwn} /> : <>{(() => {
		switch (type) {
			case 'ocean-wave':
				return <OceanWave />;
			case 'asymmetric-triangle':
				return <AsymmetricTriangle />;
			case 'abstract-paintbrush':
				return <Abstract />;
			case 'asymmetric-curve':
				return <AsymmetricCurve />;
			case 'none':
			default:
				return null;
		}
	})()}</>
}
export default SVGShape;