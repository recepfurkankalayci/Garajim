const { z } = require('zod');

const historyItemSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().trim().min(1).max(2000),
});

const aiChatSchema = z.object({
  message: z
    .string({ required_error: 'Mesaj alanı zorunludur.' })
    .trim()
    .min(1, 'Mesaj boş olamaz.')
    .max(1000, 'Mesaj en fazla 1000 karakter olabilir.'),
  history: z.array(historyItemSchema).max(20).optional().default([]),
});

module.exports = { aiChatSchema };