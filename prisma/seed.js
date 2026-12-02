require('dotenv').config();
const bcrypt = require('bcryptjs'); 

const prisma = require('../src/database');

async function main() {
  const hashedPassword = await bcrypt.hash('123456', 10);

  
  const userA = await prisma.user.upsert({
    where: { email: 'filo@test.com' },
    update: {},
    create: {
      email: 'filo@test.com',
      name: 'Test Filo Yöneticisi',
      password: hashedPassword,
      telephone: '05550000001',
    },
  });

  
  const userB = await prisma.user.upsert({
    where: { email: 'diger@test.com' },
    update: {},
    create: {
      email: 'diger@test.com',
      name: 'Diğer Kullanıcı',
      password: hashedPassword,
      telephone: '05550000002',
    },
  });

  const car1 = await prisma.cars.upsert({
    where: { license_plate: '06 GARAJ 01' },
    update: { gkm: 125000, userID: userA.id },
    create: {
      license_plate: '06 GARAJ 01',
      brand: 'Fiat',
      model: 'Egea',
      year: 2022,
      gkm: 125000,
      userID: userA.id,
    },
  });


  const car2 = await prisma.cars.upsert({
    where: { license_plate: '06 GARAJ 02' },
    update: { gkm: 42000, userID: userA.id },
    create: {
      license_plate: '06 GARAJ 02',
      brand: 'Renault',
      model: 'Clio',
      year: 2023,
      gkm: 42000,
      userID: userA.id,
    },
  });


  const carB = await prisma.cars.upsert({
    where: { license_plate: '34 TEST 999' },
    update: { gkm: 80000, userID: userB.id },
    create: {
      license_plate: '34 TEST 999',
      brand: 'Ford',
      model: 'Focus',
      year: 2021,
      gkm: 80000,
      userID: userB.id,
    },
  });


  await prisma.care.deleteMany({
    where: { carID: { in: [car1.id, car2.id, carB.id] } },
  });

  await prisma.care.createMany({
    data: [
      {
        carID: car1.id,
        header: '110 Bin Periyodik Bakım',
        bakimTuru: 'Periyodik Yağ Bakımı',
        hkm: 110000,
        cost: 6500,
        transaction_date: new Date('2026-04-10'),
      },
      {
        carID: car1.id,
        header: 'Ön Balata Değişimi',
        bakimTuru: 'Fren Bakımı',
        hkm: 115000,
        cost: 3500,
        transaction_date: new Date('2026-06-20'),
      },
      {
        carID: car2.id,
        header: '40 Bin Bakımı',
        bakimTuru: 'Periyodik Yağ Bakımı',
        hkm: 40000,
        cost: 5000,
        transaction_date: new Date('2026-10-15'),
      },
      {
        carID: carB.id,
        header: 'Gizli Kullanıcı Bakımı',
        bakimTuru: 'Triger Değişimi',
        hkm: 75000,
        cost: 18000,
        transaction_date: new Date('2026-09-01'),
      },
    ],
  });

  console.log('Seed tamamlandı. Kullanıcı A ID:', userA.id, '| Kullanıcı B ID:', userB.id);
}

main()
  .catch((err) => {
    console.error('Seed hatası:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });