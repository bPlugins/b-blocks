import { __ } from '@wordpress/i18n';
import {
    FaFacebook,
    InstagramIcon,
    OpenAiIcon
} from './icons';

export const apiKeyData = [
    {
        name: 'openAi', label: 'Open Ai', model: '', tokenLabel: __('Set Max Tokens', 'b-blocks'), tokenDes: __("<p>Content will be generated based on the Token Limits you have set. For more information on Token Limits, you can check out this <a target='_blank' rel='noreferrer' href='https://platform.openai.com/settings/organization/limits'>link.</a></p>", 'b-blocks'), icon: <OpenAiIcon className="cartIcon" />, inputLabel: __('Api Key', 'b-blocks'), infoEl: __("<p>Enter your Api Key. get it from <a target='_blank' rel='noreferrer' href='https://platform.openai.com/account/api-keys'>Open Ai Platform</a></p><p><strong>Note:</strong> You need to add credits to your account after getting the API key.</p>", 'b-blocks')
    },
    { name: 'facebook', label: 'Facebook', icon: <FaFacebook className="cartIcon" />, inputLabel: __('App ID', 'b-blocks'), infoEl: __("<p>Enter your App ID. get it from <a target='_blank' rel='noreferrer' href='https://developers.facebook.com/apps'>Facebook Platform</a></p>", 'b-blocks') },
    {
        name: 'giphy', label: 'GIPHY', icon: <svg className='cartIcon' viewBox='0 0 24 24' width='28' height='28' aria-hidden='true'><rect width='24' height='24' rx='5' fill='#121212' /><text x='12' y='15.5' textAnchor='middle' fontSize='8' fontWeight='700' fontFamily='Arial, sans-serif' fill='#fff'>GIF</text></svg>, inputLabel: __('API Key', 'b-blocks'), infoEl: __("<p>Lets the GIF block search GIPHY. On the <a target='_blank' rel='noreferrer' href='https://developers.giphy.com/dashboard/'>GIPHY Developers dashboard</a> create an app, choose <strong>API</strong>, then copy its <strong>API Key</strong>.</p><p><strong>Used by:</strong> the GIF block in the editor. The editor's browser sends this key to GIPHY with each search, so anyone who can edit posts can see it. GIFs already added keep showing without a key.</p>", 'b-blocks')
    },
    {
        name: 'instagram', label: 'Instagram', icon: <InstagramIcon className="cartIcon" />, inputLabel: __('Access Token', 'b-blocks'), infoEl: __("<p>Enter a long-lived Instagram access token. Create one from the <a target='_blank' rel='noreferrer' href='https://developers.facebook.com/apps'>Meta for Developers</a> console, under Instagram &rsaquo; API setup.</p><p><strong>Used by:</strong> The Instagram Feed block. The token is kept on your server and every request to Instagram is made from PHP, so it is never exposed on a published page.</p><p><strong>Note:</strong> Long-lived tokens expire after 60 days unless refreshed. Saving a new token here clears the cached feed straight away.</p>", 'b-blocks')
    },
    // Form block (Contact, Newsletter, Custom): spam protection and email list.
    {
        name: 'turnstile', label: 'Cloudflare Turnstile', icon: <svg className='cartIcon' viewBox='0 0 24 24' width='28' height='28' aria-hidden='true'><rect width='24' height='24' rx='5' fill='#F48120' /><path d='M7.5 12.5l3 3 6-7' fill='none' stroke='#fff' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' /></svg>, inputLabel: __('Site Key', 'b-blocks'), fields: [
            { name: 'secret', label: __('Secret Key', 'b-blocks'), secret: true }
        ], infoEl: __("<p>Protects Form blocks from spam with a privacy-friendly check. In the <a target='_blank' rel='noreferrer' href='https://dash.cloudflare.com/?to=/:account/turnstile'>Cloudflare dashboard</a> add a Turnstile widget for this domain, then copy its <strong>Site Key</strong> and <strong>Secret Key</strong>.</p><p><strong>Use it:</strong> in a form, open Spam Protection and choose Cloudflare Turnstile. The secret is kept on the server and never shown again after saving.</p>", 'b-blocks')
    },
    {
        name: 'recaptcha', label: 'Google reCAPTCHA v3', icon: <svg className='cartIcon' viewBox='0 0 24 24' width='28' height='28' aria-hidden='true'><rect width='24' height='24' rx='5' fill='#1A73E8' /><path d='M12 5.5a6.5 6.5 0 1 0 6.3 8.1' fill='none' stroke='#fff' strokeWidth='2' strokeLinecap='round' /><path d='M18.5 6.5v4h-4' fill='none' stroke='#fff' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' /></svg>, inputLabel: __('Site Key', 'b-blocks'), fields: [
            { name: 'secret', label: __('Secret Key', 'b-blocks'), secret: true }
        ], infoEl: __("<p>Protects Form blocks from spam without a visible challenge. In the <a target='_blank' rel='noreferrer' href='https://www.google.com/recaptcha/admin/create'>reCAPTCHA admin console</a> create a <strong>score-based (v3)</strong> key for this domain, then copy the <strong>Site Key</strong> and <strong>Secret Key</strong>.</p><p><strong>Use it:</strong> in a form, open Spam Protection and choose reCAPTCHA v3. Submissions scoring below 0.5 are refused. Google shows its badge on pages with such a form.</p>", 'b-blocks')
    },
    {
        name: 'recaptchaV2', label: 'Google reCAPTCHA v2', icon: <svg className='cartIcon' viewBox='0 0 24 24' width='28' height='28' aria-hidden='true'><rect width='24' height='24' rx='5' fill='#1A73E8' /><rect x='5.5' y='5.5' width='13' height='13' rx='2' fill='#fff' /><path d='M8.5 12.2l2.4 2.4 4.6-5.2' fill='none' stroke='#1A73E8' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' /></svg>, inputLabel: __('Site Key', 'b-blocks'), fields: [
            { name: 'secret', label: __('Secret Key', 'b-blocks'), secret: true }
        ], infoEl: __("<p>Protects Form blocks with Google's \"I'm not a robot\" checkbox. In the <a target='_blank' rel='noreferrer' href='https://www.google.com/recaptcha/admin/create'>reCAPTCHA admin console</a> create a <strong>Challenge (v2) → \"I'm not a robot\" Checkbox</strong> key, add this site's domain (and <code>localhost</code> for a local site), then copy the <strong>Site Key</strong> and <strong>Secret Key</strong>.</p><p><strong>Use it:</strong> in a form, open Spam Protection (or Security on Login and Register forms) and choose reCAPTCHA v2. A v3 key does not work here: the checkbox then shows \"Invalid key type\".</p>", 'b-blocks')
    },
    {
        name: 'mailchimp', label: 'Mailchimp', icon: <svg className='cartIcon' viewBox='0 0 24 24' width='28' height='28' aria-hidden='true'><rect width='24' height='24' rx='5' fill='#FFE01B' /><path d='M6 16V8l6 5 6-5v8' fill='none' stroke='#241C15' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' /></svg>, inputLabel: __('API Key', 'b-blocks'), infoEl: __("<p>Adds people who send a Form block to a Mailchimp audience. Create a key in Mailchimp under <a target='_blank' rel='noreferrer' href='https://us1.admin.mailchimp.com/account/api/'>Account &rsaquo; Extras &rsaquo; API keys</a>; it ends with <code>-us</code> and a number.</p><p><strong>Use it:</strong> anyone who can edit a form can open Email List in it, choose Mailchimp and pick an audience. Double opt-in is on by default. By default, a form with a consent box adds only people who tick it; the person who edits the form can turn this off.</p>", 'b-blocks')
    }
]

export const openAiModel = [
    { value: 'gpt-4.1-mini', label: __('GPT-4.1 Mini (Recommended)', 'b-blocks')},
    { value: 'gpt-4.1', label:'GPT-4.1'},
    { value: 'gpt-4o-mini', label:'GPT-4o Mini'},
    { value: 'gpt-4o', label:'GPT-4o'},
    { value: 'gpt-5-nano', label:'GPT-5 Nano'},
    { value: 'gpt-5-mini', label:'GPT-5 Mini'},
    { value: 'gpt-5', label:'GPT-5'},
    { value: 'gpt-5.5', label:'GPT-5.5'},
]