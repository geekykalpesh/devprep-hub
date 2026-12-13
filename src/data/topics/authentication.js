import { authPart1HashingSessions } from "./authentication/part1-authn-hashing-sessions.js";
import { authPart2JwtOauthRbac } from "./authentication/part2-jwt-oauth-rbac.js";

export const authenticationTopics = [
  ...authPart1HashingSessions,
  ...authPart2JwtOauthRbac,
];
