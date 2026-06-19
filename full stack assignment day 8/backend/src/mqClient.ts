import * as net from 'net';
import { EventEmitter } from 'events';

export interface MQMessage {
  content: Buffer;
  fields?: {
    routingKey?: string;
    exchange?: string;
  };
}

export class MQChannel extends EventEmitter {
  private socket: net.Socket;
  private consumers: Map<string, (msg: MQMessage) => void> = new Map();

  constructor(socket: net.Socket) {
    super();
    this.socket = socket;

    // Listen for messages from the broker
    let buffer = '';
    this.socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      
      let boundary = buffer.indexOf('\n');
      while (boundary !== -1) {
        const line = buffer.substring(0, boundary).trim();
        buffer = buffer.substring(boundary + 1);
        
        if (line) {
          try {
            const response = JSON.parse(line);
            this.handleBrokerResponse(response);
          } catch (err) {
            console.error('[MQ Client] Error parsing broker response:', err);
          }
        }
        boundary = buffer.indexOf('\n');
      }
    });
  }

  private handleBrokerResponse(res: any) {
    if (res.type === 'MESSAGE') {
      const { queue, content } = res;
      const callback = this.consumers.get(queue);
      if (callback) {
        const mockMsg: MQMessage = {
          content: Buffer.from(typeof content === 'string' ? content : JSON.stringify(content)),
          fields: {
            routingKey: '', // populated if needed
          }
        };
        callback(mockMsg);
      }
    } else if (res.type === 'ERROR') {
      console.error('[MQ Client] Broker error:', res.message);
      this.emit('error', new Error(res.message));
    }
  }

  async assertExchange(exchange: string, type: string): Promise<void> {
    // CinePass MQ automatically handles exchanges on publish/bind
    console.log(`[MQ Client] Assert exchange "${exchange}" of type "${type}"`);
  }

  async assertQueue(queue: string): Promise<{ queue: string }> {
    console.log(`[MQ Client] Assert queue "${queue}"`);
    return { queue };
  }

  async bindQueue(queue: string, exchange: string, routingKey: string): Promise<void> {
    console.log(`[MQ Client] Bind queue "${queue}" to exchange "${exchange}" with key "${routingKey}"`);
    return new Promise((resolve, reject) => {
      const payload = {
        type: 'BIND',
        exchange,
        queue,
        routingKey
      };
      
      this.socket.write(JSON.stringify(payload) + '\n', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async publish(exchange: string, routingKey: string, content: Buffer): Promise<boolean> {
    let parsedContent: any;
    try {
      parsedContent = JSON.parse(content.toString('utf8'));
    } catch {
      parsedContent = content.toString('utf8');
    }

    const payload = {
      type: 'PUBLISH',
      exchange,
      routingKey,
      content: parsedContent
    };

    return new Promise((resolve) => {
      this.socket.write(JSON.stringify(payload) + '\n', (err) => {
        if (err) {
          console.error('[MQ Client] Publish failed:', err);
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });
  }

  async consume(queue: string, callback: (msg: MQMessage) => void): Promise<void> {
    console.log(`[MQ Client] Consume queue "${queue}"`);
    this.consumers.set(queue, callback);
    
    const payload = {
      type: 'SUBSCRIBE',
      queue
    };

    return new Promise((resolve, reject) => {
      this.socket.write(JSON.stringify(payload) + '\n', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

export class MQConnection extends EventEmitter {
  private socket: net.Socket;
  private channel: MQChannel | null = null;

  constructor(socket: net.Socket) {
    super();
    this.socket = socket;
    
    this.socket.on('close', () => {
      this.emit('close');
    });

    this.socket.on('error', (err) => {
      this.emit('error', err);
    });
  }

  async createChannel(): Promise<MQChannel> {
    if (!this.channel) {
      this.channel = new MQChannel(this.socket);
    }
    return this.channel;
  }

  async close(): Promise<void> {
    return new Promise((resolve) => {
      this.socket.end(() => {
        resolve();
      });
    });
  }
}

export const MQClient = {
  async connect(url: string): Promise<MQConnection> {
    return new Promise((resolve, reject) => {
      // Parse amqp://host:port or default to localhost:5672
      let host = 'localhost';
      let port = 5672;

      try {
        const cleanUrl = url.replace('amqp://', '');
        const parts = cleanUrl.split(':');
        if (parts[0]) host = parts[0];
        if (parts[1]) port = parseInt(parts[1], 10);
      } catch (err) {
        // use defaults
      }

      console.log(`[MQ Client] Connecting to broker at ${host}:${port}...`);
      const socket = new net.Socket();
      
      socket.connect(port, host, () => {
        console.log('[MQ Client] Connected to CinePass MQ broker successfully.');
        resolve(new MQConnection(socket));
      });

      socket.on('error', (err) => {
        reject(new Error(`Failed to connect to MQ broker: ${err.message}`));
      });
    });
  }
};
