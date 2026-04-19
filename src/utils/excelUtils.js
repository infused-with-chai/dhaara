import Papa from 'papaparse'

export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    })
  })
}

export function mapCSVToStudents(rows, batches) {
  return rows.map((row) => {
    const batchName = (row['batch_name'] || row['Batch'] || '').trim()
    const batch = batches.find(
      (b) => b.name.toLowerCase() === batchName.toLowerCase()
    )

    return {
      name: (row['name'] || row['Name'] || '').trim(),
      parent_name: (row['parent_name'] || row['Parent Name'] || '').trim() || null,
      phone: (row['phone'] || row['Phone'] || '').trim() || null,
      batch_id: batch?.id || null,
      fees_amount: parseFloat(row['fees_amount'] || row['Fees Amount'] || 0) || 0,
      is_active: true,
    }
  }).filter((s) => s.name)
}
