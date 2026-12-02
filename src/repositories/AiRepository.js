const prisma = require('../database');

function toPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

async function getFleetCars(userID, args = {}) {
  const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);
  const where = { userID };

  if (args.licensePlate) {
    where.license_plate = { contains: String(args.licensePlate).trim(), mode: 'insensitive' };
  }
  if (args.brand) {
    where.brand = { contains: String(args.brand).trim(), mode: 'insensitive' };
  }
  if (args.model) {
    where.model = { contains: String(args.model).trim(), mode: 'insensitive' };
  }

  const [totalMatchingCars, cars] = await Promise.all([
    prisma.cars.count({ where }),
    prisma.cars.findMany({
      where,
      take: limit,
      orderBy: { id: 'desc' },
      select: {
        id: true,
        license_plate: true,
        brand: true,
        model: true,
        year: true,
        gkm: true,
        fuelType: true,
      },
    }),
  ]);

  return { totalMatchingCars, returnedCount: cars.length, cars };
}

async function getCarMaintenances(userID, args = {}) {
  const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);
  const carFilter = { userID };

  if (args.licensePlate) {
    carFilter.license_plate = { contains: String(args.licensePlate).trim(), mode: 'insensitive' };
  }

  const where = { car: carFilter };
  const carID = toPositiveInt(args.carID);
  if (carID) where.carID = carID;

  if (args.bakimTuru) {
    where.bakimTuru = { contains: String(args.bakimTuru).trim(), mode: 'insensitive' };
  }

  const records = await prisma.care.findMany({
    where,
    take: limit,
    orderBy: { transaction_date: 'desc' },
    select: {
      id: true,
      header: true,
      bakimTuru: true,
      hkm: true,
      cost: true,
      transaction_date: true,
      car: {
        select: {
          id: true,
          license_plate: true,
          brand: true,
          model: true,
          gkm: true,
        },
      },
    },
  });

  return records.map((r) => ({
    id: r.id,
    license_plate: r.car.license_plate,
    vehicle: `${r.car.brand} ${r.car.model}`,
    header: r.header,
    bakimTuru: r.bakimTuru,
    maintenanceKm: r.hkm,
    currentKm: r.car.gkm,
    kmSinceMaintenance: r.car.gkm - r.hkm,
    cost: r.cost,
    date: r.transaction_date.toISOString().split('T')[0],
  }));
}

async function getMaintenanceCostSummary(userID, args = {}) {
  const carFilter = { userID };

  if (args.licensePlate) {
    carFilter.license_plate = { contains: String(args.licensePlate).trim(), mode: 'insensitive' };
  }

  const where = { car: carFilter };
  const carID = toPositiveInt(args.carID);
  if (carID) where.carID = carID;

  if (args.bakimTuru) {
    where.bakimTuru = { contains: String(args.bakimTuru).trim(), mode: 'insensitive' };
  }

  const year = toPositiveInt(args.year);
  if (year && year >= 1900 && year <= 2100) {
    where.transaction_date = {
      gte: new Date(Date.UTC(year, 0, 1)),
      lt: new Date(Date.UTC(year + 1, 0, 1)),
    };
  }

  const agg = await prisma.care.aggregate({
    where,
    _sum: { cost: true },
    _avg: { cost: true },
    _count: { id: true },
  });

  return {
    totalCost: agg._sum.cost || 0,
    averageCost: Math.round(agg._avg.cost || 0),
    maintenanceCount: agg._count.id,
  };
}

async function getOverdueCars(userID, args = {}) {
  const kmInterval = Math.max(Number(args.kmInterval) || 10000, 1000);
  const limit = Math.min(Math.max(Number(args.limit) || 15, 1), 30);

  const cars = await prisma.cars.findMany({
    where: { userID },
    select: {
      id: true,
      license_plate: true,
      brand: true,
      model: true,
      gkm: true,
      care: {
        orderBy: { hkm: 'desc' },
        take: 1,
        select: { hkm: true, transaction_date: true, bakimTuru: true },
      },
    },
  });

  const overdue = [];
  let noMaintenanceRecordCount = 0;

  for (const car of cars) {
    const lastCare = car.care[0];
    if (!lastCare) {
      noMaintenanceRecordCount++;
      continue;
    }

    const kmSinceLastCare = car.gkm - lastCare.hkm;
    if (kmSinceLastCare >= kmInterval) {
      overdue.push({
        license_plate: car.license_plate,
        vehicle: `${car.brand} ${car.model}`,
        currentKm: car.gkm,
        lastMaintenanceKm: lastCare.hkm,
        kmSinceLastCare,
        lastCareType: lastCare.bakimTuru,
        lastCareDate: lastCare.transaction_date.toISOString().split('T')[0],
      });
    }
  }

  overdue.sort((a, b) => b.kmSinceLastCare - a.kmSinceLastCare);

  return {
    kmIntervalUsed: kmInterval,
    totalOverdueCount: overdue.length,
    carsWithoutAnyMaintenanceRecord: noMaintenanceRecordCount,
    overdueCars: overdue.slice(0, limit),
  };
}

module.exports = {
  getFleetCars,
  getCarMaintenances,
  getMaintenanceCostSummary,
  getOverdueCars,
};