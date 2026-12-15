import { useRef } from "react";
import "./CursorEffect.scss";
import { useClickPosition } from "../../hooks/useClickPosition";
import { useAnimationResetOnChange } from "../../hooks/useAnimationResetOnChange";
import ClickSpark from "./sparkEffect/ClickSpark/ClickSpark";
import SparkEffect from "./sparkEffect"
import SparkSimple from "./sparkEffect/SparkSimple/SparkSimple";


const CursorEffects = ({ effect, domEl = document }) => {
  const effectRef = useRef(null);
  const clickPosition = useClickPosition(domEl);
  useAnimationResetOnChange(effectRef, clickPosition, "b-blocks-effect-wrapper");


  return (
    <>
      {effect?.type !== "spark" && <div
        ref={effectRef}
        // className="b-blocks-effect-wrapper"
        style={{
          left: `${clickPosition.x}px`,
          top: `${clickPosition.y}px`,
          pointerEvents: "none"
        }}
      >
        {(() => {
          switch (effect?.type) {
            case "sparkSimple": return <SparkSimple {...effect?.sparkSimple} />;
            case "starburst":
              return <SparkEffect effect={effect} key={effect?.type} />


            default:
              return null;
          }
        })()}
      </div>}

      {effect?.type === "spark" && <ClickSpark {...effect?.spark} domEl={domEl} />}
    </>
  );
};

export default CursorEffects;
