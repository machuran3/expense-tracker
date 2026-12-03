/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "domain-no-outer-layers",
      comment:
        "Domain entities and rules must not import application, adapters, or infrastructure.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { path: "^src/(application|adapters|infrastructure)" },
    },
    {
      name: "domain-no-external-or-node",
      comment: "Domain must not import external packages or Node.js built-in modules.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { path: "^(node:|node_modules)" },
    },
    {
      name: "application-no-outer-layers",
      comment: "Application use cases and ports must not import adapters or infrastructure.",
      severity: "error",
      from: { path: "^src/application" },
      to: { path: "^src/(adapters|infrastructure)" },
    },
    {
      name: "application-no-external-or-node",
      comment: "Application core must not import external packages or Node.js built-in modules.",
      severity: "error",
      from: { path: "^src/application" },
      to: { path: "^(node:|node_modules)" },
    },
    {
      name: "adapters-no-infrastructure",
      comment: "Interface adapters must not import infrastructure.",
      severity: "error",
      from: { path: "^src/adapters" },
      to: { path: "^src/infrastructure" },
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
