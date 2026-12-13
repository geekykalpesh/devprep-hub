import { expressPart1RoutingMiddleware } from "./express/part1-routing-middleware.js";
import { expressPart2ErrorsSecurityArch } from "./express/part2-errors-security-arch.js";

export const expressTopics = [
  ...expressPart1RoutingMiddleware,
  ...expressPart2ErrorsSecurityArch,
];
