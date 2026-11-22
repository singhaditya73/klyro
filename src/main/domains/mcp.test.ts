import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const userData = mkdtempSync(join(tmpdir(), 'klyro-mcp-'))

vi.mock('electron', () => ({
  app: { getPath: () => userData, on: () => undefined, getVersion: () => '0.9.35' }
}))

const { integrationsDomain } = await import('./integrations')
const { mcp } = await import('./mcp')
const fixture = fileURLToPath(new URL('./__fixtures__/mcp-fake-server.mjs', import.meta.url))

let serverId = ''

beforeEach(() => {
  const added = integrationsDomain.addServer({
    name: 'Fake MCP',
    command: 'node',
    args: [fixture]
  })
  serverId = added.config.id
})

describe('MCP runtime client', () => {
  it('connects to stdio server and discovers tools', async () => {
    const described = await mcp.describe(serverId)
    expect(described.tools).toHaveLength(1)
    expect(described.tools[0]).toMatchObject({
      name: 'echo',
      description: expect.stringContaining('Echoes')
    })
  }, 30000)

  it('runs tool calls over stdio and returns response', async () => {
    const called = await mcp.call(serverId, 'echo', { hello: 'world' })
    expect(called.ok).toBe(true)
    expect(called.text).toContain('echo:{"hello":"world"}')
  }, 30000)

  it('formats tool specs and executes via routed name', async () => {
    const specs = await mcp.toolSpecs()
    expect(specs.length).toBeGreaterThan(0)
    const echoSpec = specs.find((s) => s.toolName === 'echo')
    expect(echoSpec).toBeDefined()

    const result = await mcp.invokeByName(echoSpec!.name, JSON.stringify({ query: 'klyro' }))
    expect(result.ok).toBe(true)
    expect(result.detail).toContain('echo:{"query":"klyro"}')
  }, 30000)

  it('reports failure when command does not exist', async () => {
    const dead = integrationsDomain.addServer({
      name: 'Dead',
      command: 'nonexistent-binary-klyro-12345'
    })
    const res = await mcp.testServer(dead.config.id)
    expect(res.ok).toBe(false)
    expect(res.error).toBeDefined()
  }, 30000)
})
