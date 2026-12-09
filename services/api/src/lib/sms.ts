import { config } from './config.js';
import { logger } from './logger.js';
import { AppError } from './errors.js';

// SMS sender interface; implementation chosen by SMS_PROVIDER. Real Indian SMS
// (msg91/twilio) needs DLT template registration and is wired up later; dev and
// demos use the console sender or the fixed-OTP test numbers.
export interface SmsSender {
  send(phone: string, message: string): Promise<void>;
}

const consoleSender: SmsSender = {
  async send(phone, message) {
    // The OTP only ever appears here, in console mode (never elsewhere).
    logger.info({ phone, sms: message }, 'SMS (console)');
  },
};

const notConfigured = (name: string): SmsSender => ({
  async send() {
    throw new AppError(502, 'SMS_PROVIDER_ERROR', `${name} SMS provider is not configured yet`);
  },
});

export function getSmsSender(): SmsSender {
  switch (config.SMS_PROVIDER) {
    case 'msg91':
      return notConfigured('msg91');
    case 'twilio':
      return notConfigured('twilio');
    default:
      return consoleSender;
  }
}
