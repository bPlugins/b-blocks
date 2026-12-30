import { __ } from "@wordpress/i18n";

export const htmlTags = [
    { label: "H1", value: "h1" },
    { label: "H2", value: "h2" },
    { label: "H3", value: "h3" },
    { label: "H4", value: "h4" },
    { label: "H5", value: "h5" },
    { label: "H6", value: "h6" },
    { label: "div", value: "div" },
];

export const markups = [
    { label: __('Numbers', 'b-blocks'), value: "decimal" },
    { label: __('Bullets', 'b-blocks'), value: "disc" },
];

export const generalStyleTabs = [
    { name: "general", title: __("General", "b-blocks") },
    { name: "style", title: __("Style", "b-blocks") },
    { name: "advanced", title: __("Advanced", "b-blocks") }
];
