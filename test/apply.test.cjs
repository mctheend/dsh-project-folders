// Stub-context test for dsh-project-folders. Run with a Node/Electron runtime:
//   node test/apply.test.cjs
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

/** Load the plugin's ESM entry from this package. */
async function load() {
  return import(pathToFileURL(path.join(__dirname, '..', 'index.js')).href)
}

/** A context that records one `systemPrompt.section()` call per effect. */
function fakeContext() {
  const sections = []
  const labels = []
  const ctx = {
    systemPrompt: {
      section(section) {
        sections.push(section)
        return () => { sections.pop() }
      },
    },
    effect(callback, label) {
      labels.push(label)
      return callback()
    },
  }
  return { ctx, sections, labels }
}

async function main() {
  const plugin = await load()

  assert.equal(plugin.name, 'project-folders')
  assert.deepEqual(plugin.inject, ['systemPrompt'])

  const on = fakeContext()
  plugin.apply(on.ctx, {})
  assert.equal(on.sections.length, 1, 'enabled plugin registers exactly one section')
  assert.equal(on.labels.length, 1, 'the section is owned by one Cordis effect')

  const section = on.sections[0]
  assert.equal(section.name, 'workspace:project-folders')
  assert.equal(section.order, 100)
  assert.equal(section.interpolate, false, 'literal prose must never be interpolated')
  assert.equal(typeof section.text, 'string')

  for (const phrase of ['Project folders', 'kebab-case', 'workspace root', 'tmp/']) {
    assert.ok(section.text.includes(phrase), `section text mentions ${phrase}`)
  }
  assert.ok(section.text.length > 400 && section.text.length < 2000, 'section stays short')
  assert.equal(section.text.includes('{{'), false, 'no prompt-variable syntax in the default text')

  const off = fakeContext()
  plugin.apply(off.ctx, { enabled: false })
  assert.equal(off.sections.length, 0, 'enabled: false registers nothing')
  assert.equal(off.labels.length, 0, 'enabled: false installs no effect')

  console.log(`ok — ${section.text.split(/\s+/).length} words, ${section.text.length} chars`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
