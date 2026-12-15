import ButtonStyles from "./ButtonStyles";
import FormStyle from "./FormStyle";
import MessageStyles from "./MessageStyles";
import TermsConditionStyles from "./TermsConditionStyles";

const Style = (props) => {
    const { attributes } = props;
    const { termsConditions, form } = attributes;
    // Styles once a form type is chosen.
    if (!form?.formType) return null;
    return <>
        <FormStyle {...props} />
        <ButtonStyles {...props} />
        {(termsConditions.show && form.formType === 'register') && <TermsConditionStyles {...props} />}
        <MessageStyles {...props} />
    </>
};
export default Style;
