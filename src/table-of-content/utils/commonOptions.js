import { __ } from "@wordpress/i18n";

import { AngleDown, AnglesDown, CaretDown, ChevronDown, CircleChevronDown, SquareCaretDown, SquareCaretStrokeDown } from "./icons";

export const bullets = [
    {
        label: __("Circle", "b-blocks"),
        value: "fa-solid fa-circle",
        icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512z" /></svg>
    },
    {
        label: __("Dot Circle", "b-blocks"),
        value: "fa-solid fa-circle-dot",
        icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zm0-352a96 96 0 1 1 0 192 96 96 0 1 1 0-192z" /></svg>
    },
    {
        label: __("Square", "b-blocks"),
        value: "fa-solid fa-square-full",
        icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M0 0H512V512H0V0z" /></svg>
    },
    {
        label: __("Circle", "b-blocks"),
        value: "fa-regular fa-circle",
        icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M464 256A208 208 0 1 0 48 256a208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z" /></svg>
    },
    {
        label: __("Dot Circle", "b-blocks"),
        value: "fa-regular fa-circle-dot",
        icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M464 256A208 208 0 1 0 48 256a208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256zm256-96a96 96 0 1 1 0 192 96 96 0 1 1 0-192z" /></svg>
    },
];

export const expandIcons = [
    {
        label: __("Chevron Down", "b-blocks"),
        value: "fa-solid fa-chevron-down",
        icon: <ChevronDown />
    },
    {
        label: __("Circle Chevron Down", "b-blocks"),
        value: "fa-solid fa-circle-chevron-down",
        icon: <CircleChevronDown />
    },
    {
        label: __("Angle Down", "b-blocks"),
        value: "fa-solid fa-angle-down",
        icon: <AngleDown />
    },
    {
        label: __("Angle Double Down", "b-blocks"),
        value: "fa-solid fa-angles-down",
        icon: <AnglesDown />
    },
    {
        label: __("Caret Down", "b-blocks"),
        value: "fa-solid fa-caret-down",
        icon: <CaretDown />
    },
    {
        label: __("Square Caret Down", "b-blocks"),
        value: "fa-solid fa-square-caret-down",
        icon: <SquareCaretDown />
    },
    {
        label: __("Square Caret Down", "b-blocks"),
        value: "fa-regular fa-square-caret-down",
        icon: <SquareCaretStrokeDown />
    },
]

export const collapseIcons = [
    {
        label: __("Chevron Up", "b-blocks"),
        value: "fa-solid fa-chevron-up",
        icon: <ChevronDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Circle Chevron Up", "b-blocks"),
        value: "fa-solid fa-circle-chevron-up",
        icon: <CircleChevronDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Angle Up", "b-blocks"),
        value: "fa-solid fa-angle-up",
        icon: <AngleDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Angle Double Up", "b-blocks"),
        value: "fa-solid fa-angles-up",
        icon: <AnglesDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Caret Up", "b-blocks"),
        value: "fa-solid fa-caret-up",
        icon: <CaretDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Square Caret Up", "b-blocks"),
        value: "fa-solid fa-square-caret-up",
        icon: <SquareCaretDown className="bblocks-tbcn-rotate180deg" />
    },
    {
        label: __("Square Caret Up", "b-blocks"),
        value: "fa-regular fa-square-caret-up",
        icon: <SquareCaretStrokeDown className="bblocks-tbcn-rotate180deg" />
    },
];