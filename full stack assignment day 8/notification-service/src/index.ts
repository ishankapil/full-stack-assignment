import * as fs from 'fs';
import * as path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { MQClient } from './mqClient';

const WS_PORT = 5001;
const LOG_FILE_PATH = path.join(__dirname, '..', '..', 'notifications.log');

// Store active WebSocket clients
const wsClients = new Set<WebSocket>();

// Setup WebSocket Server
const wss = new WebSocketServer({ port: WS_PORT }, () => {
  console.log(`[Notification Service] WebSocket Server listening on port ${WS_PORT}`);
});

wss.on('connection', (ws) => {
  console.log('[Notification Service] Frontend client connected via WebSocket.');
  wsClients.add(ws);

  // Send history of recent notifications on connection
  sendRecentHistory(ws);

  ws.on('close', () => {
    console.log('[Notification Service] Frontend client disconnected.');
    wsClients.delete(ws);
  });

  ws.on('error', (err) => {
    console.error('[Notification Service] WebSocket error:', err.message);
  });
});

// Helper to log event to file
function logEventToFile(event: any) {
  try {
    const logLine = JSON.stringify(event) + '\n';
    fs.appendFileSync(LOG_FILE_PATH, logLine, 'utf8');
  } catch (err) {
    console.error('[Notification Service] Error writing to log file:', err);
  }
}

// Helper to send recent history to a client
function sendRecentHistory(ws: WebSocket) {
  try {
    if (fs.existsSync(LOG_FILE_PATH)) {
      const content = fs.readFileSync(LOG_FILE_PATH, 'utf8');
      const lines = content.split('\n').filter(l => l.trim() !== '');
      // Get last 15 items
      const recentLines = lines.slice(-15);
      const history = recentLines.map(line => JSON.parse(line));
      
      ws.send(JSON.stringify({
        type: 'HISTORY',
        data: history
      }));
    }
  } catch (err) {
    console.error('[Notification Service] Error reading log history:', err);
  }
}

// Broadcast event to all connected WebSockets
function broadcastEvent(event: any) {
  const payload = JSON.stringify({
    type: 'EVENT',
    data: event
  });
  
  for (const client of wsClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

// Format console log messages beautifully
function formatConsoleMessage(routingKey: string, data: any) {
  const timestamp = new Date().toLocaleTimeString();
  const border = '━'.repeat(60);
  
  console.log(`\n[${timestamp}] 🔔 NEW ASYNC EVENT: ${routingKey.toUpperCase()}`);
  console.log(border);
  
  if (routingKey === 'booking.created') {
    console.log(`🔒 Seats Reserved (Lock Initiated):`);
    console.log(`   • Movie:       ${data.movieTitle}`);
    console.log(`   • Seats:       ${data.seatIds.join(', ')}`);
    console.log(`   • Total Cost:  $${data.totalAmount.toFixed(2)}`);
    console.log(`   • Expires At:  ${new Date(data.expiresAt).toLocaleTimeString()}`);
  } else if (routingKey === 'booking.confirmed') {
    console.log(`🎉 Booking Confirmed (Paid):`);
    console.log(`   • Movie:       ${data.movieTitle}`);
    console.log(`   • Seats:       ${data.seatIds.join(', ')}`);
    console.log(`   • Total Cost:  $${data.totalAmount.toFixed(2)}`);
    console.log(`   • Screen/Time: ${data.screen} @ ${data.time}`);
  } else if (routingKey === 'booking.cancelled') {
    const reasonStr = data.reason === 'EXPIRED' ? '⏳ LOCK EXPIRED (Auto Released)' : '❌ USER CANCELLED';
    console.log(`${data.reason === 'EXPIRED' ? '🔓' : '🛑'} Reservation Cancelled:`);
    console.log(`   • Movie:       ${data.movieTitle}`);
    console.log(`   • Released:    ${data.seatIds.join(', ')}`);
    console.log(`   • Type/Reason: ${reasonStr}`);
  }
  console.log(border + '\n');
}

// Initialize Message Queue Consumer
async function initMQConsumer() {
  try {
    const connection = await MQClient.connect('amqp://localhost:5672');
    const channel = await connection.createChannel();
    
    const exchange = 'booking_exchange';
    const queue = 'notification_queue';
    
    await channel.assertExchange(exchange, 'topic');
    await channel.assertQueue(queue);
    
    // Bind queue to consume all booking events
    await channel.bindQueue(queue, exchange, 'booking.*');
    
    console.log(`[Notification Service] Subscribed to ${exchange} via queue ${queue}`);
    console.log(`[Notification Service] Waiting for events...`);
    
    await channel.consume(queue, (msg) => {
      try {
        const payload = JSON.parse(msg.content.toString('utf8'));
        
        // Extract routingKey (defaulting based on status if needed)
        let routingKey = 'booking.event';
        if (payload.status === 'INITIATED') routingKey = 'booking.created';
        else if (payload.status === 'CONFIRMED') routingKey = 'booking.confirmed';
        else if (payload.status === 'CANCELLED') routingKey = 'booking.cancelled';
        
        // Also check if routingKey was explicitly passed
        if (payload.reason === 'EXPIRED') {
          routingKey = 'booking.cancelled';
        }
        
        // 1. Format console log output
        formatConsoleMessage(routingKey, payload);
        
        // Add routingKey to data object for downstream consumers
        const eventWithKey = { ...payload, routingKey };
        
        // 2. Log event to file
        logEventToFile(eventWithKey);
        
        // 3. Broadcast to all WebSocket clients
        broadcastEvent(eventWithKey);
        
      } catch (err) {
        console.error('[Notification Service] Error processing message content:', err);
      }
    });

    connection.on('close', () => {
      console.warn('[Notification Service] MQ connection closed. Reconnecting in 5s...');
      setTimeout(initMQConsumer, 5000);
    });

    connection.on('error', (err) => {
      console.error('[Notification Service] MQ connection error:', err.message);
    });

  } catch (error: any) {
    console.error('[Notification Service] MQ Initialization failed. Retrying in 5s...', error.message);
    setTimeout(initMQConsumer, 5000);
  }
}

// Start consumer
initMQConsumer();
