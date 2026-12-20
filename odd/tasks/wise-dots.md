# wise dots — fork-local rebrand of gentle-dot

Repo: gentle-dot/ (branch local/integration; origin wiseconnex/gentle-dot, upstream Gentleman-Programming/gentle-dot).

## Specs

S1. Rebrand the product to **wise dots**: Tauri `productName` and display strings (window/tray/menu titles, UI title/header/aria, daemon/protocol user strings, assistant identity, white-label rewrites, docs) read "wise dots". Tauri `identifier` moves to the wise family (`com.wiseconnex.wisedots`) and identifier-derived labels follow (secure-store service, DPAPI/WebView folder literals, macOS local signing identity, computer blocklist entry).

S2. Packages and workspace filters renamed: `@gentle-dot/ui` → `@wise-dots/ui`, `@gentle-dot/daemon` → `@wise-dots/daemon`, `@gentle-dot/protocol` → `@wise-dots/protocol`, `@gentle-dot/desktop` → `@wise-dots/desktop`; root name `wise-dots`; daemon bin `wise-dots`; Cargo crate `wise-dots` / lib `wise_dots_lib`; workspace filters, packaging scripts, compose service, deb/Arch/desktop-entry/hyprland names follow, with pnpm-lock refreshed.

S3. Brand identity: neon rose → wise flow gold 4-petal isotipo (source: gentle-shell/branding/assets/icon.svg) and wise flow palette/gradient (`#e2c187`, `#8f6f3f`, `#b89c6b`, `#6d5529`) across UI CSS tokens, the glyph component, favicon, desktop/tray icons and README banner; rose-neon brand assets and generators removed.

S4. Kept unchanged for compatibility (documented, not renamed): `GENTLE_DOT_*` env vars, runtime data dir `~/.gentle-dot`, default port 4317, crypto/domain constants, internal IPC/localStorage keys, CI workflow filenames.

S5. Docs: README and docs/*.md describe wise dots (no Gentleman Programming / rose branding), keeping the fork's origin/upstream links.

S6. `wise-flow/scripts/gentle-fork-update` updates the gentle-dot fork too (fetch upstream → merge into local/integration when upstream is ahead → push origin; dirty worktree or conflict aborts that fork cleanly, other forks keep running). `wise-flow/FORK-CUSTOMIZATIONS.md` and `wise-flow/README.md` list the wise dots layer and updated backlog.

S7. User's original request, verbatim: "Lee AGENTS.md, README.md y docs/HANDOFF-2026-12-19.md y continúa con los pendientes (empezando por wise dots)."

S8. Backlog item, verbatim: "- **wise dots (gentle-dot → fork)**: renombre fork-local a **wise dots** — `productName`/identifier de Tauri, packages, rosa neón → isotipo 4 pétalos dorado + colores/gradiente de marca, docs/README. Agregar a `gentle-fork-update`."

S9. Checks: `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm test` green in gentle-dot; `cargo check` when toolchain/deps allow (else reported unavailable); fork-update script verified in a scratch clone with local bare remotes (never pushing the real fork).

## Tasks

- T1 (S2): package/workspace/Tauri identifier/Cargo crate/packaging rename + lockfile. — commit 22209ba
- T2 (S3): brand assets, UI palette + isotipo component, icons/tray/favicon/banner. — commit 22209ba
- T3 (S1): user-facing strings sweep (desktop Rust, UI, daemon, protocol, identity, white-label) + tests. — commit 22209ba
- T4 (S5): docs/README rewrite. — commit dd184df
- T5 (S6): gentle-fork-update integration + FORK-CUSTOMIZATIONS.md + workspace README. — workspace files (not a git repo): scripts/gentle-fork-update, FORK-CUSTOMIZATIONS.md, README.md
- T6 (S9): checks green + commits per work unit. — typecheck/lint/cargo check pass; pnpm test 1148 passed, 3 pre-existing failures (lsof missing, reproduced at HEAD); DOT part verified in scratch (4 cases).

## Log

L1. "Lee AGENTS.md, README.md y docs/HANDOFF-2026-12-19.md y continúa con los pendientes (empezando por wise dots)."
L2. Backlog (README §Pendientes): "- **wise dots (gentle-dot → fork)**: renombre fork-local a **wise dots** — `productName`/identifier de Tauri, packages, rosa neón → isotipo 4 pétalos dorado + colores/gradiente de marca, docs/README. Agregar a `gentle-fork-update`."
L3. Backlog (HANDOFF §Pendientes 1): "1. **wise dots**: renombre fork-local de gentle-dot → "wise dots" (Tauri productName/identifier, packages, rosa→isotipo 4 pétalos dorado, colores, docs) + agregar a gentle-fork-update + branding snapshot."

L4. (2026-12-18) Independent verification (gentle-ai-verify) on 3068908..7243724: S1 PASS, S2 PASS (static), S3 FAIL (missing #6d5529), S4 FAIL (mcp-proxy client name and isolation-probe Engram project renamed; keep-list grep blocked by guard), S5 FAIL (status.rs comment to deleted rose-glyph.svg; design.md DPAPI path mismatch). Fixed in 15aa800 with scripts/package/test/brand-contract.test.ts + mcp-proxy client-name assertion; pnpm typecheck/lint pass, pnpm test 1150 passed / 3 pre-existing lsof failures.
L5. Native review (gentle_review assess + run, risk high, reviewDue true) stopped at preflight: lens_context_budget_exceeded (262 paths / 4152 lines exceed reviewer context budget). No review authority created (mutation not started); continuation offered: split into chained smaller commits and start a new transaction, or disable RDD for this clone. Pending human decision.

L6. (2026-12-18) Re-sliced the local commits into 7 chained review slices (14c3d65..cec9dae, final tree identical to be19a51) and pushed local/integration to origin. Native review per slice: docs slice passive (no review due); packaging/CI slice 4a60c61 approved + acknowledged (lineage review-4b6942d791f45b11, advisory findings R2-001/R2-002/R4-* non-blocking); desktop slice 2155d38 blocked by configuration: review-risk model "opus" is not in provider/id shape (blocker category configuration, actor user; lineage review-22d6c18233f41b5b; not replayed). Remaining slices (UI d241284, protocol/daemon 452bb58, rose deletions 714c971, brand assets 14c3d65) not reviewed yet.

L7. (2026-12-20) Corrections folded into the chained slices (force-pushed, branch tip 752e785): make-icon badge in the mark's 1300-unit canvas, Linux tray states distinct (ring/opacity/amber badge), brand-contract tray/badge test, hyprland rule rename moved into the desktop slice (cargo check --locked --tests at the slice passes), secure-store breaking rename documented. Native recovery registered successor review-518df394a9711497 (scope_changed); its review left one false-positive finding (R3-1: base tree e726676 already names packages/ui @wise-dots/ui, verified with git show). Decision (user): RDD disabled for this clone (gentle-ai review mode disable --scope clone → clone-local off). Remaining slices (UI 1d2f4fb, daemon badfedc, rose deletions 44ef4ee, brand assets e2c07d5) stay covered by the independent S1–S5 verification and the green checks.
