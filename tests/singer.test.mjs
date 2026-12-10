import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let server
let sessionRedirect
let QueueService
let ReactionsService
let supabaseService

before(async () => {
  server = await createServer({
    configFile: false,
    envFile: false,
    logLevel: 'silent',
    mode: 'test',
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify('https://singer-test.invalid'),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify('test-key')
    },
    optimizeDeps: { noDiscovery: true, include: [] },
    ssr: { optimizeDeps: { noDiscovery: true, include: [] } },
    server: { middlewareMode: true, watch: null, ws: false }
  })
  const redirects = await server.ssrLoadModule('/src/router/sessionRedirect.ts')
  const queue = await server.ssrLoadModule('/src/services/queueService.ts')
  const reactions = await server.ssrLoadModule('/src/services/reactionsService.ts')
  const supabase = await server.ssrLoadModule('/src/services/supabaseService.ts')
  sessionRedirect = redirects.sessionRedirect
  QueueService = queue.QueueService
  ReactionsService = reactions.ReactionsService
  supabaseService = supabase.supabaseService
})

after(async () => {
  await server?.close()
})

test('el QR conserva el tenant al redirigir de una ruta protegida al login y al inicio', () => {
  const query = { tenant: 'local + terraza' }
  assert.deepEqual(sessionRedirect('anotarse', query, false), { name: 'login', query })
  assert.deepEqual(sessionRedirect('guest-login', query, true), { name: 'home', query })
  assert.equal(sessionRedirect('auth-callback', query, false), undefined)
})

test('el guard acepta el parámetro anterior y descarta un tenant ambiguo', () => {
  assert.deepEqual(sessionRedirect('anotarse', { t: 'local' }, false), {
    name: 'login', query: { tenant: 'local' }
  })
  assert.deepEqual(sessionRedirect('anotarse', { tenant: ['a', 'b'] }, false), {
    name: 'login', query: {}
  })
})

const song = { name: 'Cantante', title: 'Canción', artist: 'Artista' }

test('el servicio compartido por Anotarse y Favoritos bloquea la inserción con la fila cerrada', async t => {
  const queue = new QueueService()
  queue.setTenantId('local')
  const queueOpen = t.mock.method(supabaseService, 'getTenantQueueOpen', async () => false)
  const getClient = t.mock.method(supabaseService, 'getClient', () => {
    assert.fail('La cola cerrada no debe llegar a la inserción')
  })

  await assert.rejects(queue.addSongToQueue(song), /fila está cerrada/)
  assert.deepEqual(queueOpen.mock.calls[0].arguments, ['local'])
  assert.equal(getClient.mock.callCount(), 0)
})

test('la cola abierta inserta el tenant consultado y devuelve la entrada', async t => {
  const queue = new QueueService()
  queue.setTenantId('local')
  t.mock.method(supabaseService, 'getTenantQueueOpen', async tenant => {
    assert.equal(tenant, 'local')
    queue.setTenantId('otro-local')
    return true
  })
  const entry = {
    id: '9dd80285-ec66-4608-ad17-eccdfa3630a0',
    tenant_id: 'local',
    name: 'Cantante',
    title_raw: 'Canción - Artista',
    status: 'waiting'
  }
  t.mock.method(supabaseService, 'getClient', () => ({
    from(table) {
      assert.equal(table, 'queue')
      return {
        insert(rows) {
          const { id, ...expectedInsert } = entry
          assert.deepEqual(rows, [expectedInsert])
          return { select: () => ({ single: async () => ({ data: entry, error: null }) }) }
        }
      }
    }
  }))

  assert.deepEqual(await queue.addSongToQueue(song), entry)
})

for (const [status, expected] of [
  ['ok', null],
  ['error', /rechazó el envío/],
  ['timed out', /no confirmó el envío a tiempo/]
]) {
  for (const [method, value, event] of [
    ['sendReaction', 'love', 'reaction'],
    ['sendComment', 'Bien hecho', 'comment']
  ]) {
    test(`Realtime ${event} procesa la respuesta ${status}`, async t => {
      const service = new ReactionsService()
      const channel = {
        on: () => channel,
        subscribe: callback => callback('SUBSCRIBED'),
        unsubscribe: async () => 'ok',
        send: t.mock.fn(async () => status)
      }
      t.mock.method(supabaseService, 'testConnection', async () => true)
      t.mock.method(supabaseService, 'getClient', () => ({
        channel(name, options) {
          assert.equal(name, 'reactions_local')
          assert.equal(options.config.broadcast.ack, true)
          return channel
        }
      }))

      await service.connect('local')
      try {
        const send = service[method](value, 'Cantante')
        if (expected) await assert.rejects(send, expected)
        else await send
        assert.equal(channel.send.mock.calls[0].arguments[0].event, event)
        assert.equal(service.isChannelConnected(), status === 'ok')
      } finally {
        await service.disconnect()
      }
    })
  }
}
