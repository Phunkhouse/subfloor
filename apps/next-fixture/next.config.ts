import type { NextConfig } from 'next'

// Nothing special: the point is that @subfloor/react works in a plain App Router setup.
// `agentRules`: `next dev` (the Strict Mode tests) must not write an AGENTS.md here.
const config: NextConfig = { agentRules: false }

export default config
