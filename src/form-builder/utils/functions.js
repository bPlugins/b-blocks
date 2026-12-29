export const inputType = (val) => {
    if (val === "username") {
        return "text";
    } else if (val === "email") {
        return "email";
    } else if (val === "password") {
        return "password";
    } else if (val === "confirmpassword") {
        return "password";
    } else if (val === "website") {
        return "url";
    } else {
        return "text";
    }
};
export const webUrl = window.location.origin;

export const btnAlign = (value) => {
    if (value === "left") {
        return "start";
    } else if (value === "right") {
        return "end";
    } else if (value === "center") {
        return "center";
    }
};

export const location = window.location.origin + window.location.pathname + "/";

