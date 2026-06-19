import * as net from 'net';

const PORT = 5672;

interface Binding {
  exchange: string;
  queue: string;
  routingKey: string;
}

interface Queue {
  name: string;
  messages: any[];
  consumers: net.Socket[];
}

interface Exchange {
  name: string;
  type: string;
}

const queues = new Map<string, Queue>();
const exchanges = new Map<string, Exchange>();
const bindings: Binding[] = [];

// Helper to match routing key using RabbitMQ topic wildcards
// * matches exactly one word (delimited by dots)
// # matches zero or more words
function matchesRoutingKey(pattern: string, key: string): boolean {
  if (pattern === key) return true;
  const regexPattern = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '[^.]+')
    .replace(/#/g, '.*');
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(key);
}

const server = net.createServer((socket) => {
  const clientName = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`[CinePass MQ] Client connected: ${clientName}`);
  
  let buffer = '';

  socket.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    
    let boundary = buffer.indexOf('\n');
    while (boundary !== -1) {
      const line = buffer.substring(0, boundary).trim();
      buffer = buffer.substring(boundary + 1);
      
      if (line) {
        try {
          const command = JSON.parse(line);
          handleCommand(socket, command);
        } catch (err) {
          console.error(`[CinePass MQ] Error parsing message from ${clientName}:`, err);
          socket.write(JSON.stringify({ type: 'ERROR', message: 'Invalid JSON command' }) + '\n');
        }
      }
      boundary = buffer.indexOf('\n');
    }
  });

  socket.on('close', () => {
    console.log(`[CinePass MQ] Client disconnected: ${clientName}`);
    // Clean up socket from all queues
    for (const [qName, queue] of queues.entries()) {
      const index = queue.consumers.indexOf(socket);
      if (index !== -1) {
        queue.consumers.splice(index, 1);
        console.log(`[CinePass MQ] Removed client from queue: ${qName}`);
      }
    }
  });

  socket.on('error', (err) => {
    console.error(`[CinePass MQ] Socket error on ${clientName}:`, err.message);
  });
});

function handleCommand(socket: net.Socket, cmd: any) {
  const { type } = cmd;

  switch (type) {
    case 'SUBSCRIBE': {
      const { queue: qName } = cmd;
      if (!qName) {
        return socket.write(JSON.stringify({ type: 'ERROR', message: 'Queue name required for SUBSCRIBE' }) + '\n');
      }

      console.log(`[CinePass MQ] Client subscribing to queue: ${qName}`);
      let queue = queues.get(qName);
      if (!queue) {
        queue = { name: qName, messages: [], consumers: [] };
        queues.set(qName, queue);
      }

      if (!queue.consumers.includes(socket)) {
        queue.consumers.push(socket);
      }

      // Flush any buffered messages in the queue to this new subscriber
      while (queue.messages.length > 0 && queue.consumers.includes(socket)) {
        const msg = queue.messages.shift();
        socket.write(JSON.stringify({ type: 'MESSAGE', queue: qName, content: msg }) + '\n');
      }
      break;
    }

    case 'BIND': {
      const { exchange: exName, queue: qName, routingKey } = cmd;
      if (!exName || !qName || !routingKey) {
        return socket.write(JSON.stringify({ type: 'ERROR', message: 'exchange, queue, and routingKey are required for BIND' }) + '\n');
      }

      console.log(`[CinePass MQ] Binding queue "${qName}" to exchange "${exName}" with key "${routingKey}"`);
      
      // Ensure queue exists
      if (!queues.has(qName)) {
        queues.set(qName, { name: qName, messages: [], consumers: [] });
      }

      // Ensure exchange exists
      if (!exchanges.has(exName)) {
        exchanges.set(exName, { name: exName, type: 'topic' });
      }

      // Check if binding already exists
      const exists = bindings.some(b => b.exchange === exName && b.queue === qName && b.routingKey === routingKey);
      if (!exists) {
        bindings.push({ exchange: exName, queue: qName, routingKey });
      }

      socket.write(JSON.stringify({ type: 'BIND_OK' }) + '\n');
      break;
    }

    case 'PUBLISH': {
      const { exchange: exName, routingKey, content } = cmd;
      if (!exName || !routingKey || content === undefined) {
        return socket.write(JSON.stringify({ type: 'ERROR', message: 'exchange, routingKey, and content are required for PUBLISH' }) + '\n');
      }

      console.log(`[CinePass MQ] Publishing to exchange "${exName}" with routing key "${routingKey}"`);

      // Find all queues that are bound to this exchange and match the routing key
      const matchingQueues = bindings
        .filter(b => b.exchange === exName && matchesRoutingKey(b.routingKey, routingKey))
        .map(b => b.queue);

      // Remove duplicates
      const uniqueQueues = Array.from(new Set(matchingQueues));

      if (uniqueQueues.length === 0) {
        console.log(`[CinePass MQ] No matching queues bound for exchange "${exName}" with key "${routingKey}"`);
      }

      for (const qName of uniqueQueues) {
        const queue = queues.get(qName);
        if (queue) {
          if (queue.consumers.length > 0) {
            // Push to one of the active consumers (round-robin / simple dispatch)
            // For simple notification broadcast, we route to the active consumer
            const consumer = queue.consumers[0]; // Simple implementation: dispatch to first consumer
            consumer.write(JSON.stringify({ type: 'MESSAGE', queue: qName, content }) + '\n');
            console.log(`[CinePass MQ] Delivered message to consumer on queue: ${qName}`);
          } else {
            // Buffer the message
            queue.messages.push(content);
            console.log(`[CinePass MQ] No active consumers on queue "${qName}". Message buffered. (Buffer size: ${queue.messages.length})`);
          }
        }
      }
      break;
    }

    default:
      socket.write(JSON.stringify({ type: 'ERROR', message: `Unknown command type: ${type}` }) + '\n');
  }
}

server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🚀 CinePass MQ Broker listening on TCP port ${PORT}`);
  console.log(`==================================================`);
});
