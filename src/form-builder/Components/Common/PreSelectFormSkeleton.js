import { __ } from '@wordpress/i18n';
const PreSelectFormSkeleton = ({ handleReplaceForm }) => {

  return <div className='b-blocks-b-form-preselectFormSkeleton-wrapper'>
    <div className="b-blocks-b-form-skeleton-wrapper">
      <div onClick={() => handleReplaceForm('register')}>
        <div className="b-blocks-b-form-skeleton">
          <div className="b-blocks-b-form-skeleton-field"></div>
          <div className="b-blocks-b-form-skeleton-field"></div>
          <div className="b-blocks-b-form-skeleton-field"></div>
          <div className="b-blocks-b-form-skeleton-button-wrapper">
            <div></div>
            <div></div>
          </div>
        </div>
        <p className="b-blocks-b-form-skeleton-form-title">{__('Register Form', 'b-blocks')}</p>
      </div>
      <div onClick={() => handleReplaceForm('login')}>
        <div className="b-blocks-b-form-skeleton">
          <div className="b-blocks-b-form-skeleton-field"></div>
          <div className="b-blocks-b-form-skeleton-field"></div>
          <div className="b-blocks-b-form-skeleton-button-wrapper">
            <div></div>
          </div>
        </div>
        <p className="b-blocks-b-form-skeleton-form-title">{__('Login Form', 'b-blocks')}</p>
      </div>
      <div onClick={() => handleReplaceForm('contact')}>
        <div className="b-blocks-b-form-skeleton">
          <div className="b-blocks-b-form-skeleton-row">
            <div className="b-blocks-b-form-skeleton-field"></div>
            <div className="b-blocks-b-form-skeleton-field"></div>
          </div>
          <div className="b-blocks-b-form-skeleton-field b-blocks-b-form-skeleton-textarea"></div>
          <div className="b-blocks-b-form-skeleton-button-wrapper">
            <div></div>
          </div>
        </div>
        <p className="b-blocks-b-form-skeleton-form-title">{__('Contact Form', 'b-blocks')}</p>
      </div>
      <div onClick={() => handleReplaceForm('newsletter')}>
        <div className="b-blocks-b-form-skeleton">
          <div className="b-blocks-b-form-skeleton-row">
            <div className="b-blocks-b-form-skeleton-field"></div>
            <div className="b-blocks-b-form-skeleton-field"></div>
          </div>
          <div className="b-blocks-b-form-skeleton-check"></div>
          <div className="b-blocks-b-form-skeleton-button-wrapper">
            <div></div>
          </div>
        </div>
        <p className="b-blocks-b-form-skeleton-form-title">{__('Newsletter Form', 'b-blocks')}</p>
      </div>
      <div onClick={() => handleReplaceForm('custom')}>
        <div className="b-blocks-b-form-skeleton is-custom">
          <div className="b-blocks-b-form-skeleton-add">+</div>
          <div className="b-blocks-b-form-skeleton-button-wrapper">
            <div></div>
          </div>
        </div>
        <p className="b-blocks-b-form-skeleton-form-title">{__('Custom Form', 'b-blocks')}</p>
      </div>
    </div>
    <div>
    </div>
  </div>
};

export default PreSelectFormSkeleton;