// The components import their own stylesheets from @subfloor/core (decision 0006). TypeScript checks
// side-effect imports, so it needs to know these modules exist; they have no exports. Only for this
// package's own type check: the published types do not mention the stylesheets.
declare module '@subfloor/core/styles/*.css'
