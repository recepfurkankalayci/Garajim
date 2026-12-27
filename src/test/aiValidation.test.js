const { aiChatSchema } = require('../validations/aiValidation');

describe('aiChatSchema', () => {
  it('accepts history messages using the text field', () => {
    const result = aiChatSchema.parse({
      message: 'İkinci soru',
      history: [{ role: 'user', text: 'İlk soru' }],
    });

    expect(result.history).toEqual([{ role: 'user', text: 'İlk soru' }]);
  });

  it('normalizes history messages using the content field to text', () => {
    const result = aiChatSchema.parse({
      message: 'İkinci soru',
      history: [
        { role: 'user', content: 'İlk soru' },
        { role: 'model', content: 'İlk yanıt' },
      ],
    });

    expect(result.history).toEqual([
      { role: 'user', text: 'İlk soru' },
      { role: 'model', text: 'İlk yanıt' },
    ]);
  });
});
