import { useDeviceWidth } from "../../../../../bpl-tools/hooks";
import ImageCompareTwo from "../themes/Default/ImageCompareTwo";

export const ImageCompare = ({ attributes, afterLabelEl, beforeLabelEl, captionEl, isBackend = false, backDevice = "desktop" }) => {
	const { beforeImg, afterImg, orientation, styles, label, align } = attributes;
	const { device: frontDevice } = useDeviceWidth();
	const device = isBackend ? backDevice : frontDevice;

	const key = `${beforeImg?.url}-${afterImg?.url}-${JSON.stringify(styles.container.height)}-${align}-${device}`;
	return <ImageCompareTwo key={key} {...{ beforeLabelEl, afterLabelEl, captionEl, beforeImg, afterImg, orientation, label, device }} height={styles.container.height[device]} />
}