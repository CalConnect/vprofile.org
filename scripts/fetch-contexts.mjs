// Fetches the ten vProfile JSON-LD contexts from CalConnect/cc-vprofile and
// writes them verbatim (extensionless) under public/jsonld/profile/<class>,
// so the deployed URL is the IRI: https://vprofile.org/jsonld/profile/<class>.
//
// Source resolution, in order:
//   1. --from <dir>  — a local checkout of cc-vprofile (CI uses its
//      sparse checkout, so the deployed bytes are pinned to that ref)
//   2. $CC_VPROFILE_DIR
//   3. a sibling checkout at ../cc-vprofile
//   4. raw.githubusercontent.com @ main (local development only)
//
// Every file is validated: it must parse as JSON, state its IRIs under
// https://vprofile.org/, and never mention commonprofile.org (the old domain).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const CLASSES = JSON.parse(readFileSync(new URL('../src/data/contexts.json', import.meta.url), 'utf8'))
const OUT_DIR = join(process.cwd(), 'public/jsonld/profile')
const REMOTE_BASE = 'https://raw.githubusercontent.com/CalConnect/cc-vprofile/main/jsonld/profile'

const argFrom = (i => process.argv[i === -1 ? -1 : i + 1])(process.argv.indexOf('--from'))

const sourceDir =
  argFrom ??
  process.env.CC_VPROFILE_DIR ??
  (existsSync(join(process.cwd(), '../cc-vprofile/jsonld/profile'))
    ? join(process.cwd(), '../cc-vprofile/jsonld/profile')
    : undefined)

const fetchContext = async (cls) => {
  if (sourceDir) return readFileSync(join(sourceDir, cls), 'utf8')
  const res = await fetch(`${REMOTE_BASE}/${cls}`)
  if (!res.ok) throw new Error(`${cls}: fetch failed with ${res.status}`)
  return res.text()
}

const validate = (cls, text) => {
  const doc = JSON.parse(text) // throws on malformed JSON
  const iri = `https://vprofile.org/jsonld/profile/${cls}`
  const textHasIri = text.includes(iri) || JSON.stringify(doc).includes('https://vprofile.org/')
  if (!textHasIri) throw new Error(`${cls}: no vprofile.org IRI stated`)
  if (text.includes('commonprofile.org')) throw new Error(`${cls}: mentions the retired commonprofile.org domain`)
}

rmSync(OUT_DIR, { recursive: true, force: true })
mkdirSync(OUT_DIR, { recursive: true })

for (const cls of CLASSES) {
  const text = await fetchContext(cls)
  validate(cls, text)
  writeFileSync(join(OUT_DIR, cls), text)
  console.log(`context: ${cls} (${text.length} bytes)`)
}

if (!sourceDir) {
  console.log('note: fetched from raw.githubusercontent.com @ main — CI pins the bytes via a checkout')
}
console.log(`${CLASSES.length} contexts -> public/jsonld/profile`)
