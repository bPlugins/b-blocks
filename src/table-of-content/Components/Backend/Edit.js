import { useBlockProps } from '@wordpress/block-editor';
import { generateCSS } from '../../../../../bpl-tools/Advanced/generateCSS';
import SmoothScroll from '../Common/SmoothScroll';
import { useHeadingDetect } from '../hooks/useHeadingDetect';
import Settings from './Settings/Settings';
import TableContents from './TableContents/TableContents';

const Edit = props => {
    const { attributes, setAttributes, clientId } = props;
    const { minimize } = attributes;
    const { advanced } = attributes;
    const { headingContent, headingTags } = useHeadingDetect();

    const id = `block-${clientId}`;

    return  <>
            <Settings {...{ attributes, setAttributes }} />

            <div {...useBlockProps()} >
                <style dangerouslySetInnerHTML={{ __html: `${generateCSS(id, advanced, false)}` }} ></style>
                <div>   
                <SmoothScroll />
                <TableContents key={minimize.toggle + headingContent + headingTags + advanced?.animation?.type} setAttributes={setAttributes} attributes={attributes} id={id} />
                </div>
            </div>
        </> 
}
export default Edit;