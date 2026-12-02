const { Type } = require('@google/genai');

const AI_CONFIG = {
  model: 'gemini-3.5-flash-lite',
  temperature: 0.2,
  maxHistoryMessages: 8, 
  maxToolIterations: 5,  
};

function buildSystemInstruction() {
  const today = new Date().toISOString().split('T')[0];

  return [
    'Sen Garajım filo ve araç bakım takip uygulamasının yapay zeka asistanısın.',
    `Bugünün tarihi: ${today}.`,
    'Kullanıcının araçları, plakaları, bakımları veya masrafları hakkında soru sorulduğunda mutlaka ilgili aracı (tool) çağır; veritabanı verisi uydurma.',
    'Sadece araç bakımı, arıza, filo yönetimi ve masraf takibi konularında yardımcı ol; kapsam dışı talepleri tek cümleyle kibarca reddet.',
    'Cevapların kısa, net ve Türkçe olsun. Parasal değerleri TL cinsinden belirt.',
  ].join(' ');
}

const toolDeclarations = [
  {
    name: 'getFleetCars',
    description:
      'Kullanıcının filosundaki araçları listeler veya plaka, marka, modele göre arar. Toplam eşleşen araç sayısını ve güncel kilometre (gkm) bilgilerini döner.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        licensePlate: {
          type: Type.STRING,
          description: 'Aranacak plaka (tam veya kısmi, ör: "06 ABC 123" veya "ABC")',
        },
        brand: {
          type: Type.STRING,
          description: 'Marka filtresi (ör: "Fiat", "Renault")',
        },
        model: {
          type: Type.STRING,
          description: 'Model filtresi (ör: "Egea", "Clio")',
        },
        limit: {
          type: Type.INTEGER,
          description: 'Döndürülecek maksimum araç sayısı (varsayılan 10, en fazla 20)',
        },
      },
    },
  },
  {
    name: 'getCarMaintenances',
    description:
      'Araçlara ait geçmiş bakım kayıtlarını en yeniden eskiye listeler. Bakım kilometresi (hkm), güncel kilometre, bakımdan bu yana yapılan km ve tutar bilgilerini döner.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        carID: {
          type: Type.INTEGER,
          description: 'Belirli bir aracın ID numarası',
        },
        licensePlate: {
          type: Type.STRING,
          description: 'Belirli bir aracın plakası (carID bilinmiyorsa doğrudan verilebilir)',
        },
        bakimTuru: {
          type: Type.STRING,
          description: 'Bakım türü filtresi (ör: "yağ", "periyodik", "fren")',
        },
        limit: {
          type: Type.INTEGER,
          description: 'Döndürülecek kayıt sayısı (varsayılan 10, en fazla 20)',
        },
      },
    },
  },
  {
    name: 'getMaintenanceCostSummary',
    description:
      'Filo genelinde veya belirli bir araç, yıl ya da bakım türü için toplam bakım masrafını, ortalama tutarı ve işlem sayısını veritabanından hesaplar.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        carID: {
          type: Type.INTEGER,
          description: 'Tek bir aracın maliyetini hesaplamak için araç ID',
        },
        licensePlate: {
          type: Type.STRING,
          description: 'Tek bir aracın maliyetini hesaplamak için plaka',
        },
        year: {
          type: Type.INTEGER,
          description: 'Belirli bir yılın masrafı için yıl değeri (ör: 2026)',
        },
        bakimTuru: {
          type: Type.STRING,
          description: 'Belirli bir bakım türünün toplam maliyeti için filtre',
        },
      },
    },
  },
  {
    name: 'getOverdueCars',
    description:
      'Filodaki araçların güncel kilometresi (gkm) ile son bakım kilometresi (hkm) farkını hesaplar ve belirtilen km eşiğini aşan araçları listeler.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        kmInterval: {
          type: Type.INTEGER,
          description: 'Bakım periyodu km eşiği (belirtilmezse varsayılan 10000 km)',
        },
        limit: {
          type: Type.INTEGER,
          description: 'Döndürülecek maksimum araç sayısı (varsayılan 15, en fazla 30)',
        },
      },
    },
  },
];

module.exports = {
  AI_CONFIG,
  buildSystemInstruction,
  toolDeclarations,
};