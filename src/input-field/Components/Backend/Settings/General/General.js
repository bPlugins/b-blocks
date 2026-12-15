import Settings from './Settings';
import FieldSettings from './FieldSettings';
import ValidationMessage from './ValidationMessage';
import PasswordOptions from './PasswordOptions';
import TypeOptions from './TypeOptions';
import FieldOptions from './FieldOptions';
import ConditionsPanel from './ConditionsPanel';

const General = (props) => {
	const { attributes } = props;
	const { inputField } = attributes;
	return <>
		<FieldSettings {...props} />
		<TypeOptions {...props} />
		<FieldOptions {...props} />
		<ConditionsPanel {...props} />
		<Settings {...props} />
		<ValidationMessage {...props} />
		{inputField.type === 'password' && <PasswordOptions {...props} />}
	</>
}
export default General;