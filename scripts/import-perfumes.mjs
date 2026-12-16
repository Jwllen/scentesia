import { createClient } from '@supabase/supabase-js'
import { createReadStream } from 'fs'
import { parse } from 'csv-parse'
import { config } from 'dotenv'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: resolve(__dirname, '../.env.local') })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

function parseNotes(notesStr) {
  if (!notesStr || notesStr === 'unknown' || notesStr.trim() === '') return []
  return notesStr.split(',').map(n => n.trim().toLowerCase()).filter(Boolean)
}

function parseAccords(row) {
  const accords = []
  for (let i = 1; i <= 5; i++) {
    const accord = row[`mainaccord${i}`]
    if (accord && accord.trim() && accord.trim() !== 'unknown') {
      accords.push(accord.trim().toLowerCase())
    }
  }
  return accords
}

function parseRating(ratingStr) {
  if (!ratingStr) return null
  return parseFloat(ratingStr.replace(',', '.'))
}

// Path to a fragrance dataset CSV (semicolon-separated), passed as the first
// argument or as PERFUMES_CSV. The dataset itself is not part of this repository.
const CSV_PATH = process.argv[2] || process.env.PERFUMES_CSV
if (!CSV_PATH) {
  console.error('Usage: node scripts/import-perfumes.mjs <path-to-dataset.csv>')
  process.exit(1)
}
const BATCH_SIZE = 200

async function importData() {
  console.log('Starting fragrance dataset import...')

  const records = []

  await new Promise((resolve, reject) => {
    createReadStream(CSV_PATH)
      .pipe(parse({ delimiter: ';', columns: true, skip_empty_lines: true }))
      .on('data', (row) => {
        records.push({
          name: (row.Perfume || '').trim(),
          brand: (row.Brand || '').trim(),
          country: (row.Country || '').trim() || null,
          gender: (row.Gender || '').trim() || null,
          rating: parseRating(row['Rating Value']),
          votes: parseInt(row['Rating Count']) || null,
          year: parseInt(row.Year) || null,
          top_notes: parseNotes(row.Top),
          heart_notes: parseNotes(row.Middle),
          base_notes: parseNotes(row.Base),
          accords: parseAccords(row),
          url: (row.url || '').trim() || null,
        })
      })
      .on('end', resolve)
      .on('error', reject)
  })

  console.log(`Parsed ${records.length} perfumes. Uploading in batches...`)

  let inserted = 0
  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE)
    const { error } = await supabase.from('perfumes').insert(batch)
    if (error) {
      console.error(`Batch ${i}-${i + BATCH_SIZE} failed:`, error.message)
    } else {
      inserted += batch.length
      process.stdout.write(`\rUploaded ${inserted}/${records.length} perfumes...`)
    }
  }

  console.log(`\n✅ Import complete! ${inserted} perfumes uploaded to Supabase.`)

  // Quick verification
  const { count } = await supabase.from('perfumes').select('*', { count: 'exact', head: true })
  console.log(`📊 Total in DB: ${count}`)
}

importData().catch(console.error)
