import { isSet } from '../../../../utils/common';
import './style.scss';
const Explosion = ({ size = 100, color = '#ffb347', duration = 1.5, delay = 0.05 }) => {
  const styles = {
    ...(isSet(duration) && { "--b-blocks-explosion-transition-duration": duration + 's' }),
    ...(isSet(size) && { "--b-blocks-explosion-size": size + 'px' }),
    ...(isSet(color) && { "--b-blocks-explosion-color": color })
  };
  return (
    <div style={styles} className="b-blocks-spark-explosion-container spark-explosion-container">
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          className="b-blocks-explosion-particle explosion-particle"
          style={{
            transform: `rotate(${i * 24}deg)`,
            animationDelay: `${i * delay}s`,
          }}
        />
      ))}
    </div>
  );
};

export default Explosion;