import { redisPart1CachingRatelimit } from "./redis-realtime/part1-redis-caching-ratelimit.js";
import { redisPart2QueuesWebsocketsSse } from "./redis-realtime/part2-queues-websockets-sse.js";

export const redisRealtimeTopics = [
  ...redisPart1CachingRatelimit,
  ...redisPart2QueuesWebsocketsSse,
];
