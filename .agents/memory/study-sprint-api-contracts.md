---
name: Study Sprint API contracts
description: Non-obvious codegen constraints for the revision app's OpenAPI and generated workspace types.
---

When an OpenAPI operation combines path parameters with query parameters, this workspace's Orval output can create a Zod/type export collision for the generated `*Params` name. Prefer separate path-based operations for distinct modes when the endpoint needs both a path identity and a mode selector.

**Why:** The generated Zod barrel and generated TypeScript type barrel both derive names from operation IDs, and the collision only appears during the workspace library typecheck after codegen.

**How to apply:** Re-run codegen after spec changes, and use `dom.iterable` in the API client library when generated request helpers call `Headers.entries()`.