import { createRoot } from "react-dom/client";

import Style from "./Components/Common/Style";
import Facebook from "./Components/Frontend/Facebook";
import "./style.scss";

document.addEventListener("DOMContentLoaded", () => {
    const fbEmbedEls = document.querySelectorAll(".wp-block-b-blocks-facebook-embed[data-attributes]");
    fbEmbedEls.forEach((fbEmbedEl) => {
        try {
            const attributes = JSON.parse(fbEmbedEl.dataset.attributes);
            const facebookKey = fbEmbedEl.dataset.facebookkey;
            if (!facebookKey || !attributes?.facebook?.url?.[attributes?.facebook?.type || 'post']) return;
            createRoot(fbEmbedEl).render(
                <>
                    <Style attributes={attributes} id={fbEmbedEl.id} />

                    <Facebook attributes={attributes} facebookKey={facebookKey} />
                </>
            );
        
            fbEmbedEl?.removeAttribute("data-attributes");
            fbEmbedEl?.removeAttribute("data-facebookkey");
        } catch (error) {
            // Settings that can't be read stop only this block, not the ones after it.
            // eslint-disable-next-line no-console
            console.error(error);
        }
    });
});
