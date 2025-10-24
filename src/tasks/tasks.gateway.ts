import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class TasksGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private sockets = new Map<string, Socket>();

  handleConnection(socket: Socket) {
    console.log('Client connected:', socket.id);
    this.sockets.set(socket.id, socket);
  }

  handleDisconnect(socket: Socket) {
    console.log('Client disconnected:', socket.id);
    this.sockets.delete(socket.id);
  }

  notifyAll(event: string, data: any) {
    this.server.emit(event, data);
  }

  notifyClient(socketId: string, event: string, data: any) {
    console.log('zugvar');
    const socket = this.sockets.get(socketId);
    if (socket) {
      socket.emit(event, data);
    }
  }

  @SubscribeMessage('joinRoom')
  joinRoom(@ConnectedSocket() socket: Socket, payload: { room: string }) {
    socket.join(payload.room);
  }
}
