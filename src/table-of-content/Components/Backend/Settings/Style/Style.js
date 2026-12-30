import DefaultHeaderStyle from "./DefaultHeaderStyle";

const Style = ({ attributes, setAttributes }) => "default" === attributes.theme && <DefaultHeaderStyle attributes={attributes} setAttributes={setAttributes} />;

export default Style;
