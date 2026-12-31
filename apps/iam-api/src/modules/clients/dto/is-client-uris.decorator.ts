import { applyDecorators } from '@nestjs/common';
import { ArrayMaxSize, ArrayUnique, IsArray, IsString, MaxLength, registerDecorator } from 'class-validator';
import { CLIENT_URI_MAX_COUNT, CLIENT_URI_MAX_LENGTH } from '../clients.constants';

const LOOPBACK_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** An absolute `https` URL (`http` on the local machine only), without wildcard, fragment or credentials. */
export function isClientUri(value: unknown): boolean {
  if (typeof value !== 'string' || /[\s*#\\]/.test(value) || !URL.canParse(value)) return false;
  const { protocol, hostname, username, password } = new URL(value);
  if (username || password) return false;
  return protocol === 'https:' || (protocol === 'http:' && LOOPBACK_HOSTS.includes(hostname));
}

const IsClientUri = (): PropertyDecorator => (target, propertyKey) =>
  registerDecorator({
    name: 'isClientUri',
    target: target.constructor,
    propertyName: propertyKey as string,
    options: { each: true },
    validator: { validate: isClientUri },
  });

export const IsClientUris = () =>
  applyDecorators(
    IsArray(),
    ArrayMaxSize(CLIENT_URI_MAX_COUNT),
    ArrayUnique(),
    IsString({ each: true }),
    MaxLength(CLIENT_URI_MAX_LENGTH, { each: true }),
    IsClientUri(),
  );
