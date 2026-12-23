import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  { ignores: ["app/.well-known/workflow/**", "realtime/.wrangler/**"] },
];

export default eslintConfig;
