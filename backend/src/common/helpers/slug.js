const slugify = require('slugify');
const prisma = require('../../config/database');

/**
 * Generate a unique profile slug for a lawyer.
 * Appends a numeric suffix if the slug already exists.
 */
async function generateUniqueSlug(baseName) {
  let slug = slugify(baseName, { lower: true, strict: true });

  let existing = await prisma.lawyerProfile.findUnique({
    where: { profileSlug: slug },
  });

  let counter = 1;
  while (existing) {
    slug = `${slugify(baseName, { lower: true, strict: true })}-${counter}`;
    existing = await prisma.lawyerProfile.findUnique({
      where: { profileSlug: slug },
    });
    counter++;
  }

  return slug;
}

module.exports = { generateUniqueSlug };

