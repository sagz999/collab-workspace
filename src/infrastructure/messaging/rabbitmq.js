const amqp = require('amqplib');
const logger = require('../../utils/logger');

let connection;
let channel;

async function initRabbitMQ() {
  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertQueue('jobs', { durable: true });
    await channel.assertExchange('events', 'topic', { durable: true });

    logger.info('RabbitMQ connected successfully');
  } catch (error) {
    logger.error('RabbitMQ connection error:', error);
    throw error;
  }
}

function getChannel() {
  if (!channel) {
    throw new Error('RabbitMQ not initialized. Call initRabbitMQ first.');
  }
  return channel;
}

module.exports = { initRabbitMQ, getChannel };