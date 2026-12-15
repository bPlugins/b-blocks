import Playground from './Playground/Playground';
import Settings from './Settings/Settings';

import './style.scss';
const CursorEffect = ({ info }) => {

    return <div className='b-blocks-custom-cursor-container'>

        <div className='custom-cursor-content-wrapper'>
            <Settings {...{ info }} />
            <Playground info={info} />
        </div>

    </div>
};

export default CursorEffect;