import ButtonContent from './ButtonContent';
import EmailOptionSettings from './EmailOptionSettings';
import FormOptions from "./FormOptions";
import FormOptionSettings from './FormOptionSettings';
import MessageOptions from "./MessageOptions";
import SignOut from './SignOut';
import LeadSettings from './LeadSettings';
import { leadFormTypes } from '../../../../../input-field/utils/options';
import TermsConditionSettings from './TermsConditionSettings';
import AuthSecurity from './AuthSecurity';
import AccountOptions from './AccountOptions';
const General = (props) => {
    const { attributes } = props;
    const { form } = attributes;
    const { formType } = form;
    return <>
        {/* <HelpPanel slug="b-blocks" docsLink="https://bplugins.com/docs/content-slider-block/guides/general" /> */}
        <FormOptions {...props} />

        {/* The other panels once a form type is chosen. */}
        {formType && <>

        <ButtonContent {...props} />

        {!leadFormTypes.includes(formType) && <FormOptionSettings {...props} />}

        {['login', 'register'].includes(formType) && <AuthSecurity {...props} />}

        {['login', 'register'].includes(formType) && <AccountOptions {...props} />}

        {leadFormTypes.includes(formType) && <LeadSettings {...props} />}

        {formType === 'register'  && <EmailOptionSettings {...props} />}

        {formType === 'register' && <TermsConditionSettings {...props} />}
        
        <MessageOptions {...props} />

        {!leadFormTypes.includes(formType) && <SignOut {...props} />}
        </>}
   
    </>
}
export default General;

// className = 'bPlPanelBody' 