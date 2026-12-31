const fs = require('node:fs')
const { NFTdelegation } = require('./NFTdelegationABI')

const registry = new Set(
  fs.readFileSync('../test/snapshots/registry.txt', 'utf8').split(/\r?\n/).map((line) => line.split(' ')[0]),
)
const extra = NFTdelegation.filter((entry) => entry.type === 'function')
  .map((entry) => `${entry.name}(${entry.inputs.map((input) => input.type).join(',')})`)
  .filter((signature) => !registry.has(signature))
console.log(extra.sort().join('\n'))
