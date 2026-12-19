import defaults from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [
  ...defaults,
  ...ts,
  { rules: { "@next/next/no-img-element": "off" } },
];
export default config;
