import { afterEach, describe, expect, it } from 'vitest';
import databaseConfig from './database.config.js';

const ENV_KEYS = [
  'DATABASE_PORT',
  'DATABASE_HOST',
  'DATABASE_SYNCHRONIZE',
  'DATABASE_AUTO_LOAD_ENTITIES',
];

describe('databaseConfig', () => {
  afterEach(() => {
    for (const key of ENV_KEYS) delete process.env[key];
  });

  it('turns synchronize off by default', () => {
    expect(databaseConfig().synchronize).toBe(false);
  });

  it('turns synchronize off when it is an empty string', () => {
    process.env.DATABASE_SYNCHRONIZE = '';

    expect(databaseConfig().synchronize).toBe(false);
  });

  it('turns synchronize on only with "true"', () => {
    process.env.DATABASE_SYNCHRONIZE = 'true';
    expect(databaseConfig().synchronize).toBe(true);

    process.env.DATABASE_SYNCHRONIZE = 'TRUE';
    expect(databaseConfig().synchronize).toBe(true);
  });

  it('keeps synchronize off for the string "false"', () => {
    // a plain Boolean("false") would be true, this is the bug we avoid
    process.env.DATABASE_SYNCHRONIZE = 'false';

    expect(databaseConfig().synchronize).toBe(false);
  });

  it('loads entities automatically by default', () => {
    expect(databaseConfig().autoLoad).toBe(true);
  });

  it('can turn off loading entities automatically', () => {
    process.env.DATABASE_AUTO_LOAD_ENTITIES = 'false';

    expect(databaseConfig().autoLoad).toBe(false);
  });

  it('uses port 5432 by default', () => {
    expect(databaseConfig().port).toBe(5432);
  });

  it('reads the port from the environment as a number', () => {
    process.env.DATABASE_PORT = '6543';

    expect(databaseConfig().port).toBe(6543);
  });
});
