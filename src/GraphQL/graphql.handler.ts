import { createHandler } from 'graphql-http/lib/use/express'
import { buildContext } from './graphql.context.js'
import { schema } from './graphql.schema.js'

export const graphqlHandler = createHandler({
    schema,
    context: (req) => buildContext(req.raw.headers.authorization),
})
