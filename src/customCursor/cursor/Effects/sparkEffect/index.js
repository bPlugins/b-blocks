import Starburst from "./Starburst/Starburst";

const SparkEffect = ({ effect }) => {
  switch (effect?.type) {
    case "starburst":
      return <Starburst {...effect?.starburst} />;
  }
}


export default SparkEffect;