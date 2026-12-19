import http from 'node:http'
import express from 'express'
import type { Request, Response } from 'express'
import envConfig from './config/env.config.js'
import { connectRedis } from './Common/Clients/redis.client.js'
import { NotFoundException } from './Common/Utils/Errors/exceptions.error.js'
import { connectDB } from './DB/db.connection.js'
import { graphqlHandler } from './GraphQL/graphql.handler.js'
import { globalErrorHandler } from './Middlewares/global-error-handler.middleware.js'
import { responseFormatter } from './Middlewares/resposne-formatter.middleware.js'
import authController from './Modules/Auth/auth.controller.js'
import chatController from './Modules/Chat/chat.controller.js'
import commentController from './Modules/Comment/comment.controller.js'
import notificationController from './Modules/Notification/notification.controller.js'
import postController from './Modules/Post/post.controller.js'
import userController from './Modules/User/user.controller.js'
import { initSocket } from './Socket/socket.server.js'

const bootstrap = async () => {
    const app = express()

    app.use(express.json())
    app.use(responseFormatter)

    app.get('/health', (req: Request, res: Response) => {
        res.json({ message: 'Social app is running' })
    })

    app.all('/graphql', graphqlHandler)

    app.use('/api/auth', authController)
    app.use('/api/users', userController)
    app.use('/api/posts/:postId/comments', commentController)
    app.use('/api/posts', postController)
    app.use('/api/notifications', notificationController)
    app.use('/api/chats', chatController)

    app.use((req: Request) => {
        throw new NotFoundException(`Route ${req.method} ${req.originalUrl} not found`, null, 'ROUTE_NOT_FOUND')
    })

    app.use(globalErrorHandler)

    await connectDB()
    await connectRedis()

    const server = http.createServer(app)
    initSocket(server)

    server.listen(envConfig.port, () => {
        console.log(`Server is running on http://localhost:${envConfig.port}`)
    })
}

bootstrap().catch((err) => {
    console.error('Failed to start the app:', err)
    process.exit(1)
})
