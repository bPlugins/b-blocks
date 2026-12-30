import { isSet } from '../../../../utils/common';
import './style.scss';
import oldClass from '../../../../../utils/oldClass';
const Starburst = ({ duration = 1, size = 60, color = '#ff9a8b' }) => {


  const styles = {
    ...(isSet(size) && { "--b-blocks-starburst-size": size + 'px' }),
    ...(isSet(duration) && { "--b-blocks-starburst-transition-duration": duration + 's' }),
    ...(isSet(color) && { "--b-blocks-starburst-color": color })
  };
  return <div style={styles} className={`b-blocks-spark-starburst-container${oldClass('spark-starburst-container')}`}>
    {[...Array(8)].map((_, i) => (
      <div
        key={i}
        className={`b-blocks-starburst-line${oldClass('starburst-line')}`}
        style={{ transform: `rotate(${i * 45}deg)` }}
      />
    ))}
  </div>
};

export default Starburst;