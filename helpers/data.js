// Test-data generators — everything is randomly generated per run (faker).

import { faker } from '@faker-js/faker';

/**
 * Random credentials that satisfy demoqa's password policy:
 * at least one upper-case, one lower-case, one digit and one special character,
 * 8+ characters total. The trailing timestamp keeps the username unique across
 * reruns (demoqa rejects duplicate usernames with HTTP 406).
 */
export function generateCredentials() {
  const userName = `${faker.internet.username()}_${Date.now()}`.replace(/[^a-zA-Z0-9_]/g, '');

  const password = [
    faker.string.alpha({ length: 3, casing: 'upper' }),
    faker.string.alpha({ length: 3, casing: 'lower' }),
    faker.string.numeric(2),
    faker.helpers.arrayElement(['!', '@', '#', '$', '%', '&']),
  ].join('');

  return { userName, password };
}
