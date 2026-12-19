import { GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLNonNull, GraphQLObjectType, GraphQLString } from 'graphql'
import type { IGraphQLContext } from './graphql.context.js'
import { listOf, toDate, toId } from './graphql.helpers.js'

export const UserType = new GraphQLObjectType({
    name: 'User',
    fields: {
        id: { type: new GraphQLNonNull(GraphQLID), resolve: toId('_id') },
        firstName: { type: GraphQLString },
        lastName: { type: GraphQLString },
        email: { type: GraphQLString },
        bio: { type: GraphQLString },
        profilePicture: { type: GraphQLString },
        privacy: { type: GraphQLString },
        followersCount: { type: GraphQLInt },
        followingCount: { type: GraphQLInt },
    },
})

export const PostType = new GraphQLObjectType({
    name: 'Post',
    fields: {
        id: { type: new GraphQLNonNull(GraphQLID), resolve: toId('_id') },
        content: { type: new GraphQLNonNull(GraphQLString) },
        isEdited: { type: GraphQLBoolean },
        createdAt: { type: GraphQLString, resolve: toDate('createdAt') },
        updatedAt: { type: GraphQLString, resolve: toDate('updatedAt') },
        author: {
            type: UserType,
            resolve: (post, _args, context: IGraphQLContext) => context.getUser(String(post.userId)),
        },
    },
})

export const CommentType = new GraphQLObjectType({
    name: 'Comment',
    fields: {
        id: { type: new GraphQLNonNull(GraphQLID), resolve: toId('_id') },
        postId: { type: new GraphQLNonNull(GraphQLID), resolve: toId('postId') },
        parentId: { type: GraphQLID, resolve: toId('parentId') },
        content: { type: new GraphQLNonNull(GraphQLString) },
        isEdited: { type: GraphQLBoolean },
        createdAt: { type: GraphQLString, resolve: toDate('createdAt') },
        updatedAt: { type: GraphQLString, resolve: toDate('updatedAt') },
        author: {
            type: UserType,
            resolve: (comment, _args, context: IGraphQLContext) => context.getUser(String(comment.userId)),
        },
    },
})

export const NotificationType = new GraphQLObjectType({
    name: 'Notification',
    fields: {
        id: { type: new GraphQLNonNull(GraphQLID), resolve: toId('_id') },
        type: { type: GraphQLString },
        isRead: { type: GraphQLBoolean },
        postId: { type: GraphQLID, resolve: toId('postId') },
        targetId: { type: GraphQLID, resolve: toId('targetId') },
        createdAt: { type: GraphQLString, resolve: toDate('createdAt') },
        sender: {
            type: UserType,
            resolve: (notification, _args, context: IGraphQLContext) =>
                context.getUser(String(notification.senderId?._id ?? notification.senderId)),
        },
    },
})

const pageFields = {
    total: { type: GraphQLInt },
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
}

export const PostsPageType = new GraphQLObjectType({
    name: 'PostsPage',
    fields: { posts: { type: listOf(PostType) }, ...pageFields },
})

export const CommentsPageType = new GraphQLObjectType({
    name: 'CommentsPage',
    fields: { comments: { type: listOf(CommentType) }, ...pageFields },
})

export const RepliesPageType = new GraphQLObjectType({
    name: 'RepliesPage',
    fields: { replies: { type: listOf(CommentType) }, ...pageFields },
})

export const NotificationsPageType = new GraphQLObjectType({
    name: 'NotificationsPage',
    fields: {
        notifications: { type: listOf(NotificationType) },
        unreadCount: { type: GraphQLInt },
        ...pageFields,
    },
})
