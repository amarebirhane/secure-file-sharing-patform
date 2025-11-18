// notifications.gateway.ts
import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';

import { ConnectedSocket, MessageBody } from '@nestjs/websockets';

@WebSocketGateway({ cors: true })
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('joinUser')
  handleJoin(@MessageBody() data: { userId: string }) {
    this.server.to(data.userId).emit('connected');
  }

  sendNotification(userId: string, message: string, type: 'info' | 'warning') {
    this.server.to(userId).emit('notification', { message, type });
    // Also emit unread count update
    this.server.to(userId).emit('unreadNotifications', 1); // Increment logic in prod
  }

  // Example: Call from files service on share/access
  // this.notificationsGateway.sendNotification(user.email, 'File shared', 'info');
  @SubscribeMessage('joinPresence')
  handlePresence(@MessageBody() data: { userId: string }, @ConnectedSocket() client: any) {
    client.join(`presence_${data.userId}`);
    this.server.emit('userOnline', { userId: data.userId, online: true });
  }

  @SubscribeMessage('fileUpdate')
  handleFileUpdate(@MessageBody() update: Partial<FileNode>) {
    this.server.emit('fileUpdated', update); // Broadcast to room
  }

  // Send based on prefs
  async sendNotification(userId: number, message: string, type: 'info' | 'warning') {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (user.notificationPrefs.inApp) {
      this.server.to(`user_${userId}`).emit('notification', { message, type });
    }
    if (user.notificationPrefs.email) {
      // Send email via Mailer
    }
  }
}