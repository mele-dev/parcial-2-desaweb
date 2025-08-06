import { FastifyInstance, FastifyPluginOptions } from 'fastify'
import fp from 'fastify-plugin'

// the use of fastify-plugin is required to be able
// to export the decorators to the outer scope

export default fp(async function (fastify: FastifyInstance, _opts: FastifyPluginOptions) {
  fastify.decorate('someSupport', function (): string {
    return 'hugs'
  })
}) 