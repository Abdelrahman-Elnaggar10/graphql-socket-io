import { GraphQLID, GraphQLNonNull, GraphQLObjectType } from 'graphql'
import commentService from '../Modules/Comment/comment.service.js'
import notificationService from '../Modules/Notification/notification.service.js'
import { paginationDto } from '../Modules/Post/post.dto.js'
import postService from '../Modules/Post/post.service.js'
import userService from '../Modules/User/user.service.js'
import { paginationArgs, resolver } from './graphql.helpers.js'
import type { PaginationArgs } from './graphql.helpers.js'
import {
    CommentsPageType,
    CommentType,
    NotificationsPageType,
    PostsPageType,
    PostType,
    RepliesPageType,
    UserType,
} from './graphql.types.js'

export const queryType = new GraphQLObjectType({
    name: 'Query',
    fields: {
        me: {
            type: UserType,
            resolve: resolver((_args, user) => userService.getMyProfile(user)),
        },
        feed: {
            type: PostsPageType,
            args: paginationArgs,
            resolve: resolver((args: PaginationArgs, user) => postService.getFeed(user, paginationDto(args))),
        },
        userPosts: {
            type: PostsPageType,
            args: { userId: { type: new GraphQLNonNull(GraphQLID) }, ...paginationArgs },
            resolve: resolver((args: PaginationArgs & { userId: string }, user) =>
                postService.getUserPosts(user, args.userId, paginationDto(args))
            ),
        },
        post: {
            type: PostType,
            args: { id: { type: new GraphQLNonNull(GraphQLID) } },
            resolve: resolver((args: { id: string }, user) => postService.getPost(user, args.id)),
        },
        comments: {
            type: CommentsPageType,
            args: { postId: { type: new GraphQLNonNull(GraphQLID) }, ...paginationArgs },
            resolve: resolver((args: PaginationArgs & { postId: string }, user) =>
                commentService.getPostComments(user, args.postId, paginationDto(args))
            ),
        },
        comment: {
            type: CommentType,
            args: { postId: { type: new GraphQLNonNull(GraphQLID) }, id: { type: new GraphQLNonNull(GraphQLID) } },
            resolve: resolver((args: { postId: string; id: string }, user) =>
                commentService.getComment(user, args.postId, args.id)
            ),
        },
        replies: {
            type: RepliesPageType,
            args: {
                postId: { type: new GraphQLNonNull(GraphQLID) },
                commentId: { type: new GraphQLNonNull(GraphQLID) },
                ...paginationArgs,
            },
            resolve: resolver((args: PaginationArgs & { postId: string; commentId: string }, user) =>
                commentService.getReplies(user, args.postId, args.commentId, paginationDto(args))
            ),
        },
        notifications: {
            type: NotificationsPageType,
            args: paginationArgs,
            resolve: resolver((args: PaginationArgs, user) =>
                notificationService.getMyNotifications(user, paginationDto(args))
            ),
        },
    },
})
