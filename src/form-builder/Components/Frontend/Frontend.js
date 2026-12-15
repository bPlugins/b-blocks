import { useEffect, useRef } from 'react';
import BForm from './BForm';
import LeadForm from './LeadForm';
import AuthFields from './AuthFields';
import { leadFormTypes } from '../../../input-field/utils/constants';

const Frontend = ({ attributes, templateContent, lead = {}, auth = null }) => {
  const wrapperRef = useRef(null);

  // useEffect(() => {
  //   const el = ref.current;
  //   if (!el || !templateContent) return;

  //   el.replaceChildren(templateContent.cloneNode(true));

  //   el.dispatchEvent(new CustomEvent('bblocks:inputField:loaded', {
  //     bubbles: true
  //   }));
  // }, [templateContent]);


  useEffect(() => {
      if (!wrapperRef.current || !templateContent) return;
      if (templateContent.dataset.moved === '1') {

        return;
      }
  
      const slideNodes = Array.from(templateContent.children);
      wrapperRef.current.append(...slideNodes);
      templateContent.dataset.moved = '1';
  
    }, [wrapperRef.current, templateContent]);

  // Contact & Lead forms submit through LeadForm (REST); Login and Register keep BForm.
  if (leadFormTypes.includes(attributes?.form?.formType)) {
    return (
      <LeadForm attributes={attributes} isFrontend={true} lead={lead}>
        <div className="b-blocks-b-form-child-field-wrapper" ref={wrapperRef} />
      </LeadForm>
    );
  }

  // Login & Register: the Security panel inputs (honeypot, time check, captcha) are added inside the
  // form by AuthFields, only when render.php printed data-auth. Without it the output is unchanged.
  return (
    <>
      <BForm attributes={attributes} isFrontend={true}>
        <div className="b-blocks-b-form-child-field-wrapper" ref={wrapperRef} />
      </BForm>
      {auth && <AuthFields auth={auth} formId={attributes?.formId} wrapperRef={wrapperRef} />}
    </>
  );
};

export default Frontend;