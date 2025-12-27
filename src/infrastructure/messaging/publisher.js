const { getChannel } = require('./rabbitmq');
const logger = require('../../utils/logger');

async function publishEvent(eventType, data) {
  try {
    const channel = getChannel();
    const message = JSON.stringify({ type: eventType, data, timestamp: new Date() });
    
    channel.publish('events', eventType, Buffer.from(message), {
      persistent: true
    });

    logger.debug(`Event published: ${eventType}`);
  } catch (error) {
    logger.error('Error publishing event:', error);
  }
}

async function enqueueJob(job) {
  try {
    const channel = getChannel();
    channel.sendToQueue('jobs', Buffer.from(JSON.stringify(job)), {
      persistent: true
    });

    logger.info(`Job queued: ${job.id}`);
  } catch (error) {
    logger.error('Error queuing job:', error);
    throw error;
  }
}

module.exports = { publishEvent, enqueueJob };