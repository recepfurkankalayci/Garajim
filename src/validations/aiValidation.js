const { z } = require('zod');

const historyTextSchema = z.string().trim().min(1).max(2000);
const historyRoleSchema = z.enum(['user', 'model']);

const historyItemSchema = z
  .union([
    z.object({
      role: historyRoleSchema,
      text: historyTextSchema,
    }),
    z.object({
      role: historyRoleSchema,
      content: historyTextSchema,
    }),
  ])
  .transform(({ role, text, content }) => ({
    role,
    text: text ?? content,
  }));

const aiChatSchema = z.object({
  message: z
    .string({ required_error: 'Mesaj alanı zorunludur.' })
    .trim()
    .min(1, 'Mesaj boş olamaz.')
    .max(1000, 'Mesaj en fazla 1000 karakter olabilir.'),
  history: z.array(historyItemSchema).max(20).optional().default([]),
});

module.exports = { aiChatSchema };