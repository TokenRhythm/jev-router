import { classify, safeError } from './shared.mjs'
async function main() {
let task=''
try {
  process.stdin.setEncoding('utf8')
  for await (const chunk of process.stdin) {
    if (task.length+chunk.length>8192) throw Error('Input too long')
    task+=chunk
  }
  const result = await classify(task,process.argv.length>2?process.argv.slice(2):undefined)
  console.log(JSON.stringify(result))
} catch(err) {
  console.error(safeError(err))
  process.exitCode=1
}
}
void main()
