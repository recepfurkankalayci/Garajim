const prisma = require('../database');

exports.create = async (data) => {
  return await prisma.cars.create({ data });
};

exports.findAll = async (userId) => {
  return await prisma.cars.findMany({
    where: { userID: userId }
  });
};

exports.delete = async (id) => {
  return await prisma.cars.delete({ where: { id } });
};

exports.update = async (id, data) => {
  return await prisma.cars.update({
    where: { id },
    data,
  });
};

exports.findById = async (id) => {
  return await prisma.cars.findUnique({ where: { id } });
};

exports.findByPlate = async (id,license_plate) => {
  return await prisma.cars.findFirst({ where: {
    userID: Number(id),
    license_plate: license_plate,
  }, });
};

exports.findByFilters = async (filters) => {
  return await prisma.cars.findMany({ where: filters });
};