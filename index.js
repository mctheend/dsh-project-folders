/**
 * dsh-project-folders — host half.
 *
 * One surface: a global system-prompt section that keeps the workspace root
 * tidy by giving every project its own folder.
 *
 * Dependency note: a linked (unbuilt) bundle has no node_modules of its own, so
 * this file imports nothing from Harness packages. The section is registered
 * through `ctx.systemPrompt` from `inject`, and the plugin keeps no state
 * beyond the Cordis effect that owns the registration.
 */

/** Stable cordis plugin name. */
export const name = 'project-folders'

/** The prompt registry must exist before a section can be registered. */
export const inject = ['systemPrompt']

/** Section name; unique across the global prompt layers. */
export const SECTION_NAME = 'workspace:project-folders'

/** Sort order: after the deployment persona (0), before plan and tool policy (500+). */
export const SECTION_ORDER = 100

/**
 * The added prompt text. It is deliberate prose rather than a single sentence:
 * the model has to pick the name, create the folder, keep commands inside it,
 * and know what to do with an explicit path from the user.
 */
export const SECTION_TEXT = `## Project folders

Keep the workspace root tidy: a new project gets its own folder, and all of its files stay inside it.

- When a task creates or changes files, first pick a short kebab-case name, create \`<workspace>/<name>/\`, and tell the user the path. Then do all of that project's work there.
- Write every file for the project — sources, scripts, notes, data, downloads, temporary and generated files — inside that folder, never directly in the workspace root, and run commands with it as the working directory so relative paths, caches, and logs stay contained.
- Reuse the same folder for later steps of the same project; start a new one only for a genuinely different project.
- If a file must live outside the folder — an existing project the user pointed at, or a path the user named — say why before writing it.
- Delete throwaway files, and keep intermediates in a \`tmp/\` subfolder instead of beside the deliverables.`

/** The section object handed to `ctx.systemPrompt.section()`. */
export function promptSection() {
  return {
    name: SECTION_NAME,
    order: SECTION_ORDER,
    text: SECTION_TEXT,
    // Literal prose: a `{{name}}` in this text must never become a prompt
    // variable reference that can fail assembly for the whole profile.
    interpolate: false,
  }
}

/**
 * Mount the section, or nothing at all when the row is configured off.
 *
 * @param {object} ctx - the plugin context; `systemPrompt` is injected.
 * @param {{ enabled?: boolean }} [config] - the row's config from the patch layer.
 */
export function apply(ctx, config = {}) {
  if (config?.enabled === false) return
  ctx.effect(
    () => ctx.systemPrompt.section(promptSection()),
    'dsh-project-folders: project-folder rule',
  )
}
