// Run from NFTDelegation_Console after `npm i web3`: node --test
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { execFile } = require('node:child_process')

const PLACEHOLDER = 'https://mainnet.infura.io/v3/<API KEY>'
const WALLET = '0x' + '1'.repeat(40)
const ALL = '0x' + '8'.repeat(40)

// Runs a copy of the script against a local server and records its eth_call data.
async function run(collection) {
  const calls = []
  const server = http.createServer((req, res) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      const answer = ({ id, method, params }) => {
        let result = '0x1' // eth_chainId
        if (method === 'net_version') result = '1'
        if (method === 'eth_call') {
          calls.push(params[0].data || params[0].input)
          // Empty arrays: reads as one empty list or as four.
          result = '0x' + [128, 160, 192, 224, 0, 0, 0, 0]
            .map((n) => n.toString(16).padStart(64, '0')).join('')
        }
        return { jsonrpc: '2.0', id, result }
      }
      const request = JSON.parse(body)
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(Array.isArray(request) ? request.map(answer) : answer(request)))
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const copy = path.join(__dirname, `console-copy-${process.pid}.js`)
  try {
    const source = fs.readFileSync(path.join(__dirname, 'NFTDelegation.js'), 'utf8')
    assert.ok(source.includes(PLACEHOLDER), 'RPC placeholder not found')
    fs.writeFileSync(copy, source.replace(PLACEHOLDER, `http://127.0.0.1:${server.address().port}`))
    const output = await new Promise((resolve) => {
      const args = [copy, 'retrieveDelegationAddresses', WALLET, collection, '2']
      execFile(process.execPath, args, { timeout: 20000 }, (error, stdout, stderr) =>
        resolve(stdout + stderr))
    })
    const error = output.split('\n').find((line) => /Error/.test(line))
    assert.ok(calls.length > 0, `no eth_call reached the server: ${error || output}`)
    // calldata: 0x, 4-byte selector, then 32-byte words (wallet, collection, use case)
    return '0x' + calls[0].slice(10 + 64 + 24, 10 + 128)
  } finally {
    fs.rmSync(copy, { force: true })
    server.closeAllConnections()
    server.close()
  }
}

test('the script reaches the RPC server', async () => {
  await run('any')
})

test('the collection argument is the requested collection', async () => {
  for (const digit of ['2', '3']) {
    const collection = '0x' + digit.repeat(40)
    assert.strictEqual(await run(collection), collection)
  }
})

test('control: "any" sends the all-collections address', async () => {
  assert.strictEqual(await run('any'), ALL)
})
