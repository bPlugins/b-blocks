import { Button, PanelBody, SelectControl, TabPanel, TextControl } from "@wordpress/components";
import { __, sprintf } from "@wordpress/i18n";
import { useSelect } from "@wordpress/data";

import { Label, TinyEditor } from "../../../../../../../bpl-tools/Components";
import { tabController } from "../../../../../../../bpl-tools/utils/functions";

// Register form emails. They are sent after a registration by includes/blocks/form/RegisterMail.php.
// Nothing here writes an attribute on its own: opening the form never changes the saved block.
const EmailOptionSettings = ({ attributes, updateObj }) => {
    const { emailOptions, formId } = attributes;

    // Administrators as suggestions for the admin recipient, and the address used when it is empty.
    const { admins, siteEmail } = useSelect((select) => ({
        admins: (select('core').getEntityRecords('root', 'user', { roles: 'administrator', context: 'edit', per_page: 20 }) || []).filter((user) => user.email),
        siteEmail: select('core').getEntityRecord('root', 'site')?.email || ''
    }), []);

    const tagsOf = {
        user: ['username', 'email', 'first_name', 'last_name', 'display_name', 'site_name', 'site_url', 'login_url', 'reset_password_url', 'verify_url'],
        admin: ['username', 'email', 'first_name', 'last_name', 'display_name', 'user_url', 'site_name', 'site_url', 'login_url', 'user_edit_url', 'approve_url']
    };


    return <PanelBody className="bPlPanelBody" title={__("Email Options", "b-blocks")} initialOpen={false} >
        <TabPanel className="bPlTabPanel small" activeClass="activeTab" tabs={[{ title: __("User", "b-blocks"), name: "user" }, { title: __("Admin", "b-blocks"), name: "admin" }]} onSelect={tabController}>
            {tab => {
                const mail = emailOptions?.[tab.name] || {};
                const isCustom = "custom" === mail.type;
                return <>
                    <Label>{__("Email Template Type", "b-blocks")}</Label>
                    <SelectControl options={[{ label: __("WordPress Default", "b-blocks"), value: "default" }, { label: __("Custom", "b-blocks"), value: "custom" }]} value={mail.type || "default"} onChange={(value) => updateObj('emailOptions', value, tab.name, 'type')} />

                    {!isCustom && <p className="bPlMT5"><small>{"user" === tab.name
                        ? __("A short welcome to the new user with the username and links to log in and to set a new password. The password is never sent.", "b-blocks")
                        : __("The WordPress new user notification with the username and email of the new user.", "b-blocks")}</small></p>}

                    {"admin" === tab.name && <>
                        <TextControl className="bPlMT10" label={__("Send to", "b-blocks")} value={emailOptions?.admin?.email || ""} placeholder={siteEmail || __("Site admin email", "b-blocks")} list={`bBlocksAdmins-${formId}`} onChange={(value) => updateObj('emailOptions', value, 'admin', 'email')} help={siteEmail
                            ? sprintf(
                                /* translators: %s: the site admin email address. */
                                __("Separate several addresses with commas. Empty sends to the site admin email (%s).", "b-blocks"), siteEmail)
                            : __("Separate several addresses with commas. Empty sends to the site admin email.", "b-blocks")} />
                        <datalist id={`bBlocksAdmins-${formId}`}>{admins.map((user) => <option key={user.id} value={user.email}>{user.name}</option>)}</datalist>
                    </>}

                    {isCustom && <>
                        <TextControl label={__("Email Subject", "b-blocks")} value={mail.mail?.subject ?? ""} onChange={(value) => updateObj('emailOptions', value, tab.name, 'mail', 'subject')} />

                        <Label>{__("Email Message", "b-blocks")}</Label>
                        <TinyEditor value={mail.mail?.message ?? ""} onChange={(value) => updateObj('emailOptions', value, tab.name, 'mail', 'message')} />
                        <p className="bPlMT5 bPlMB5"><small>{__("Click a tag to add it to the message. Extra fields of the form can be used by their name, for example [company]. [password] is never sent: it shows (the password you chose).", "b-blocks")}</small></p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                            {tagsOf[tab.name].filter((tag) => !['verify_url', 'approve_url'].includes(tag)).map((tag) => <Button key={tag} size="small" variant="secondary" onClick={() => updateObj('emailOptions', `${mail.mail?.message ?? ""}[${tag}]`, tab.name, 'mail', 'message')}>{`[${tag}]`}</Button>)}
                        </div>
                        <SelectControl className='bPlMT10' label={__("Email Content Type", "b-blocks")} labelPosition='edge' options={[{ label: __("HTML", "b-blocks"), value: "html" }, { label: __("Plain text", "b-blocks"), value: "plain" },]} value={String(mail.messageType || "html").toLowerCase()} onChange={(value) => updateObj('emailOptions', value, tab.name, 'messageType')} />
                        <p className="bPlMT5"><small>{__("Sent from the sender set in bBlocks, Settings, Forms, or the WordPress default sender.", "b-blocks")}</small></p>
                    </>}
                </>;
            }}
        </TabPanel>

    </PanelBody>
};

export default EmailOptionSettings;
