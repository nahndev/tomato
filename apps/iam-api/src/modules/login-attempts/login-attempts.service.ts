import { Injectable } from '@nestjs/common';
import { TooManyRequestsException } from '../../common';
import { LOGIN_ATTEMPT_WINDOW_MS, MAX_ATTEMPTS_PER_EMAIL, MAX_ATTEMPTS_PER_IP } from './login-attempts.constants';
import { LoginAttemptsRepository } from './login-attempts.repository';

const getEmailKey = (email: string) => `email:${email}`;
const getIpKey = (ip: string) => `ip:${ip}`;

@Injectable()
export class LoginAttemptsService {
  constructor(private readonly repository: LoginAttemptsRepository) {}

  /** Counts before the password check, so parallel guesses cannot pass the limit. */
  async start(email: string, ip: string): Promise<void> {
    const ipCount = await this.repository.increment(getIpKey(ip), LOGIN_ATTEMPT_WINDOW_MS);
    if (ipCount > MAX_ATTEMPTS_PER_IP) throw new TooManyRequestsException();
    const emailCount = await this.repository.increment(getEmailKey(email), LOGIN_ATTEMPT_WINDOW_MS);
    if (emailCount > MAX_ATTEMPTS_PER_EMAIL) throw new TooManyRequestsException();
  }

  async succeed(email: string, ip: string): Promise<void> {
    await Promise.all([this.repository.delete(getEmailKey(email)), this.repository.decrement(getIpKey(ip))]);
  }
}
