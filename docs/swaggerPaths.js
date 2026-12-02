module.exports = {
  '/araclar/listele': {
    get: {
      summary: 'Tüm araçları listeler',
      tags: ['Araçlar'],
      responses: {
        200: {
          description: 'Araç listesi döndü',
        },
        401: {
          description: 'Token eksik veya geçersiz',
        },
      },
    },
  },

  '/araclar/filtrele': {
    get: {
      summary: 'Araç filtreleme işlemi',
      tags: ['Araçlar'],
      responses: {
        200: {
          description: 'Filtrelenmiş araç listesi',
        },
        400: {
          description: 'Geçersiz filtre parametresi',
        },
      },
    },
  },

  '/araclar/ekle': {
    post: {
      summary: 'Yeni araç ekler',
      tags: ['Araçlar'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                marka: { type: 'string' },
                model: { type: 'string' },
                yil: { type: 'integer' },
                yakitTürü: {type: 'FuelType'}
              },
              required: ['marka', 'model'],
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Araç başarıyla eklendi',
        },
        400: {
          description: 'İstek verisi hatalı',
        },
      },
    },
  },

  '/araclar/{id}': {
    get: {
      summary: 'Tek araç getirir',
      tags: ['Araçlar'],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      responses: {
        200: {
          description: 'Araç bulundu',
        },
        404: {
          description: 'Araç bulunamadı',
        },
      },
    },

    put: {
      summary: 'Araç günceller',
      tags: ['Araçlar'],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      responses: {
        200: {
          description: 'Araç güncellendi',
        },
        404: {
          description: 'Araç bulunamadı',
        },
      },
    },

    delete: {
      summary: 'Araç siler',
      tags: ['Araçlar'],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      responses: {
        200: {
          description: 'Araç silindi',
        },
        404: {
          description: 'Araç bulunamadı',
        },
      },
    },
  },

  '/ai/chat': {
    post: {
      summary: 'Yapay zeka asistanıyla sohbet eder',
      tags: ['Yapay Zeka'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['message'],
              properties: {
                message: {
                  type: 'string',
                  minLength: 1,
                  maxLength: 1000,
                },
                history: {
                  type: 'array',
                  maxItems: 20,
                  default: [],
                  items: {
                    type: 'object',
                    required: ['role', 'text'],
                    properties: {
                      role: {
                        type: 'string',
                        enum: ['user', 'model'],
                      },
                      text: {
                        type: 'string',
                        minLength: 1,
                        maxLength: 2000,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Asistan yanıtı',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['success', 'cevap', 'kullanilanAraclar', 'toplamToken'],
                properties: {
                  success: { type: 'boolean', example: true },
                  cevap: { type: 'string' },
                  kullanilanAraclar: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  toplamToken: { type: 'integer' },
                },
              },
            },
          },
        },
        400: {
          description: 'İstek gövdesi doğrulamadan geçemedi',
        },
        401: {
          description: 'Bearer token eksik veya geçersiz',
        },
        429: {
          description: 'İstek hız sınırına ulaştı',
        },
        500: {
          description: 'AI servisi veya veritabanı hatası',
        },
      },
    },
  },
};