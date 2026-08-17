const nodemailer = require('nodemailer');
const logger = require('./logger');

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  EMAIL_FROM,
  APP_BASE_URL
} = process.env;

const emailConfigured = SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS && EMAIL_FROM;

const transporter = emailConfigured ? nodemailer.createTransport({
  host: SMTP_HOST,
  port: parseInt(SMTP_PORT, 10),
  secure: parseInt(SMTP_PORT, 10) === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS
  }
}) : null;

class MailService {
  static async sendMail(options) {
    if (!transporter) {
      logger.warn('SMTP no configurado: no se envió correo electrónico.');
      return null;
    }

    try {
      const info = await transporter.sendMail(options);
      logger.info('Correo enviado', { messageId: info.messageId, to: options.to });
      return info;
    } catch (error) {
      logger.error('Error enviando correo electrónico:', error);
      throw error;
    }
  }

  static async sendVerificationEmail(user, token) {
    const verificationUrl = `${APP_BASE_URL || 'http://localhost:3000'}/api/auth/verify-email/${token}`;
    const mailOptions = {
      from: EMAIL_FROM || 'no-reply@example.com',
      to: user.email,
      subject: 'Verifica tu correo electrónico',
      html: `
        <p>Hola ${user.name},</p>
        <p>Gracias por registrarte. Haz clic en el siguiente enlace para verificar tu correo electrónico:</p>
        <p><a href="${verificationUrl}">Verificar correo</a></p>
        <p>Si no solicitaste esto, ignora este mensaje.</p>
      `
    };

    return await this.sendMail(mailOptions);
  }
}

module.exports = MailService;
