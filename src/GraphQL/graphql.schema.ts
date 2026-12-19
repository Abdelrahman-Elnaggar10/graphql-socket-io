import { GraphQLSchema } from 'graphql'
import { mutationType } from './graphql.mutations.js'
import { queryType } from './graphql.queries.js'

export const schema = new GraphQLSchema({ query: queryType, mutation: mutationType })
