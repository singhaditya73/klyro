import { app } from 'electron'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import type {
  MCPPrompt,
  MCPResource,
  MCPServerConfig,
  MCPServerState,
  MCPTool,
  ToolSpec
} from '@shared/types'
import { isExternalHttpUrl } from '../security/origins'
import { logger } from '../logger'
import { audit } from './audit'
import { integrationsDomain } from './integrations'

interface ServerConnection {
  client: Client
  transport: StdioClientTransport
  /** Serialise requests; MCP stdio sessions process a single request at a time. */
  queue: Promise<unknown>
}

const REQUEST_TIMEOUT_MS = 25000
const MAX_TOOLS = 200
const MAX_RESOURCES = 100
const MAX_PROMPTS = 100

function safeCommand(command: string): boolean {
  const trimmed = command.trim()
  if (!trimmed || trimmed.includes('\0')) return false
  if (isExternalHttpUrl(trimmed)) return false
  return true
}

function friendlyError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error)
  if (/timed out|timeout/i.test(message)) {
    return new Error('The MCP server did not answer in time.')
  }
  if (/ENOENT|spawn|not found/i.test(message)) {
    return new Error(`Could not launch the MCP server: ${message}`)
  }
  if (/Connection closed|not connected/i.test(message)) {
    return new Error(`MCP connection closed unexpectedly: ${message}`)
  }
  return new Error(message)
}

function isJsonObjectSchema(schema: unknown): schema is Record<string, unknown> {
  return (
    typeof schema === 'object' &&
    schema !== null &&
    !Array.isArray(schema) &&
    (schema as Record<string, unknown>).type === 'object'
  )
}

class McpDomain {
  private readonly connections = new Map<string, ServerConnection>()
  private readonly cachedStates = new Map<string, { tools: MCPTool[]; resources: MCPResource[]; prompts: MCPPrompt[]; lastSeen: number }>()

  private getServer(id: string): MCPServerConfig | undefined {
    return integrationsDomain.getServer(id)
  }

  async connect(id: string): Promise<Client> {
    const existing = this.connections.get(id)
    if (existing) return existing.client

    const server = this.getServer(id)
    if (!server) throw new Error(`MCP server "${id}" not found in configuration.`)
    if (!safeCommand(server.command)) {
      throw new Error('A plain executable command is required (no URLs, no shell strings).')
    }

    const env = { ...process.env, ...(server.env ?? {}) } as Record<string, string>
    const transport = new StdioClientTransport({
      command: server.command,
      args: server.args ?? [],
      env,
      stderr: 'pipe'
    })

    const appVersion = typeof app?.getVersion === 'function' ? app.getVersion() : '0.9.35'
    const client = new Client(
      { name: 'Klyro', version: appVersion },
      { capabilities: {} }
    )

    try {
      await client.connect(transport)
    } catch (error) {
      try {
        await client.close()
      } catch {
        // Transport may not have started
      }
      throw friendlyError(error)
    }

    const connection: ServerConnection = {
      client,
      transport,
      queue: Promise.resolve()
    }
    this.connections.set(id, connection)

    client.onclose = () => {
      if (this.connections.get(id) === connection) {
        this.connections.delete(id)
      }
    }

    client.onerror = (error: Error) => {
      logger.warn(`MCP client error for [${server.name}]: ${error.message}`)
    }

    return client
  }

  /** Retrieve tools, resources, and prompts published by an MCP server. */
  async describe(id: string): Promise<{ tools: MCPTool[]; resources: MCPResource[]; prompts: MCPPrompt[] }> {
    const client = await this.connect(id)
    const request = { timeout: REQUEST_TIMEOUT_MS }

    let tools: MCPTool[] = []
    try {
      const toolRes = await client.listTools(undefined, request)
      tools = (toolRes.tools ?? []).slice(0, MAX_TOOLS).map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema
      }))
    } catch (error) {
      logger.warn(`Failed to list tools from MCP server ${id}: ${(error as Error).message}`)
    }

    let resources: MCPResource[] = []
    try {
      const resRes = await client.listResources(undefined, request)
      resources = (resRes.resources ?? []).slice(0, MAX_RESOURCES).map((r) => ({
        uri: r.uri,
        name: r.name,
        description: r.description,
        mimeType: r.mimeType
      }))
    } catch {
      // Optional capability
    }

    let prompts: MCPPrompt[] = []
    try {
      const promptRes = await client.listPrompts(undefined, request)
      prompts = (promptRes.prompts ?? []).slice(0, MAX_PROMPTS).map((p) => ({
        name: p.name,
        description: p.description,
        arguments: p.arguments
      }))
    } catch {
      // Optional capability
    }

    this.cachedStates.set(id, { tools, resources, prompts, lastSeen: Date.now() })
    return { tools, resources, prompts }
  }

  /** Test connection and discover tools from an MCP server. */
  async testServer(id: string): Promise<{ ok: boolean; toolsCount: number; tools?: MCPTool[]; error?: string }> {
    try {
      const { tools } = await this.describe(id)
      audit.record('mcp.server-tested', `Successfully connected to MCP server ${id}`, { toolsCount: tools.length })
      return { ok: true, toolsCount: tools.length, tools }
    } catch (error) {
      const message = (error as Error).message
      audit.record('mcp.server-tested-failed', `Failed to connect to MCP server ${id}`, { error: message })
      return { ok: false, toolsCount: 0, error: message }
    }
  }

  /** Call a specific tool on an MCP server. */
  async call(id: string, name: string, args: Record<string, unknown>): Promise<{ ok: boolean; text: string }> {
    const client = await this.connect(id)
    const connection = this.connections.get(id)
    if (!connection) throw new Error('MCP connection is not available.')

    const run = async (): Promise<{ ok: boolean; text: string }> => {
      const res = (await client.callTool({ name, arguments: args }, undefined, { timeout: REQUEST_TIMEOUT_MS })) as {
        isError?: boolean
        content?: Array<Record<string, unknown>>
      }
      const isError = res.isError === true
      const parts = Array.isArray(res.content) ? res.content : []
      const text = parts
        .map((part) => {
          if (part.type === 'text' && typeof part.text === 'string') return part.text
          if (part.type === 'image') return `[Image: ${String(part.mimeType)}]`
          if (part.type === 'resource') return `[Resource: ${String((part.resource as Record<string, unknown>)?.uri)}]`
          return JSON.stringify(part)
        })
        .join('\n')
      return { ok: !isError, text }
    }

    const result = connection.queue.then(run, run)
    connection.queue = result.catch(() => ({ ok: false, text: '' }))
    return result
  }

  /** Return states of all configured servers, with their live or cached tools. */
  async states(): Promise<MCPServerState[]> {
    const configs = integrationsDomain.listServerConfigs()
    return configs.map((config) => {
      let tools: MCPTool[] = []
      let resources: MCPResource[] = []
      let prompts: MCPPrompt[] = []
      let lastError: string | null = null

      const cached = this.cachedStates.get(config.id)
      if (cached) {
        tools = cached.tools
        resources = cached.resources
        prompts = cached.prompts
      }

      return {
        config,
        enabled: config.enabled ?? false,
        tools,
        resources,
        prompts,
        lastError
      }
    })
  }

  private toolName(server: MCPServerConfig, tool: MCPTool): string | null {
    const slug = server.name
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
    const base = slug || 'mcp'
    const raw = `${base}__${tool.name.replace(/[^a-zA-Z0-9_-]/g, '_')}`
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(raw)) return null
    return raw
  }

  /** Tool definitions formatted for LLM function-calling across all enabled MCP servers. */
  async toolSpecs(max = 64): Promise<Array<ToolSpec & { serverId: string; toolName: string }>> {
    const states = await this.states()
    const specs: Array<ToolSpec & { serverId: string; toolName: string }> = []

    for (const state of states) {
      if (!state.enabled) continue
      for (const tool of state.tools) {
        if (specs.length >= max) return specs
        const name = this.toolName(state.config, tool)
        if (!name) continue
        const description = (tool.description ?? tool.name).replace(/\s+/g, ' ').trim().slice(0, 500)
        const parameters = isJsonObjectSchema(tool.inputSchema)
          ? tool.inputSchema
          : { type: 'object', properties: {} }

        specs.push({
          name,
          description,
          parameters,
          serverId: state.config.id,
          toolName: tool.name
        })
      }
    }
    return specs
  }

  /** Execute a routed tool call by its provider-facing name (`server__tool`). */
  async invokeByName(
    name: string,
    argsJson: string
  ): Promise<{ ok: boolean; detail: string; serverId: string; toolName: string }> {
    const states = await this.states()
    for (const state of states) {
      for (const tool of state.tools) {
        const routed = this.toolName(state.config, tool)
        if (routed !== name) continue

        let parsed: unknown
        try {
          parsed = JSON.parse(argsJson.length > 0 ? argsJson : '{}')
        } catch {
          return {
            ok: false,
            detail: 'The tool arguments were not valid JSON.',
            serverId: state.config.id,
            toolName: tool.name
          }
        }
        if (typeof parsed !== 'object' || parsed === null) {
          return {
            ok: false,
            detail: 'Tool arguments must be a JSON object.',
            serverId: state.config.id,
            toolName: tool.name
          }
        }

        try {
          const result = await this.call(state.config.id, tool.name, parsed as Record<string, unknown>)
          return {
            ok: result.ok,
            detail: result.text.slice(0, 20000),
            serverId: state.config.id,
            toolName: tool.name
          }
        } catch (error) {
          return {
            ok: false,
            detail: (error as Error).message.slice(0, 2000),
            serverId: state.config.id,
            toolName: tool.name
          }
        }
      }
    }

    return {
      ok: false,
      detail: `Tool "${name}" is not offered by any currently enabled MCP servers.`,
      serverId: '',
      toolName: name
    }
  }

  kill(id: string): void {
    const connection = this.connections.get(id)
    if (!connection) return
    try {
      void connection.client.close()
    } catch (error) {
      logger.warn('Failed to close MCP client', error)
    }
    this.connections.delete(id)
    this.cachedStates.delete(id)
  }

  shutdown(): void {
    for (const id of [...this.connections.keys()]) {
      this.kill(id)
    }
  }
}

export const mcp = new McpDomain()
