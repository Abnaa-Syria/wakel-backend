const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');

class SettingsService {
  async listAll() {
    return prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
  }

  async getByKey(key) {
    const setting = await prisma.systemSetting.findUnique({ where: { key } });
    if (!setting) throw new NotFoundError('Setting not found');
    return setting;
  }

  async getByGroup(group) {
    return prisma.systemSetting.findMany({
      where: { group },
      orderBy: { key: 'asc' },
    });
  }

  async upsert(key, { value, group, description }) {
    return prisma.systemSetting.upsert({
      where: { key },
      create: { key, value, group: group || null, description: description || null },
      update: { value, group: group || undefined, description: description || undefined },
    });
  }

  async bulkUpsert(settings) {
    const results = [];
    for (const { key, value, group, description } of settings) {
      const setting = await this.upsert(key, { value, group, description });
      results.push(setting);
    }
    return results;
  }

  async deleteSetting(key) {
    const setting = await prisma.systemSetting.findUnique({ where: { key } });
    if (!setting) throw new NotFoundError('Setting not found');
    await prisma.systemSetting.delete({ where: { key } });
    return setting;
  }
}

module.exports = new SettingsService();

