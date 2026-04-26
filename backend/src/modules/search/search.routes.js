const router = require('express').Router();
const c = require('./search.controller');

/**
 * @swagger
 * /search/lawyers:
 *   get:
 *     summary: Search for lawyers (Public)
 *     tags: [Search]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: lawyerName
 *         schema: { type: string }
 *         description: Search by lawyer name
 *       - in: query
 *         name: specializationId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: governorateId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: areaId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: minRating
 *         schema: { type: number }
 *       - in: query
 *         name: minExperience
 *         schema: { type: integer }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [highestRated, mostExperienced, newest, lowestPrice, highestPrice] }
 *     responses:
 *       200:
 *         description: Search results
 */
router.get('/lawyers', c.searchLawyers);

/**
 * @swagger
 * /search/filter-options:
 *   get:
 *     summary: Get search filter options (specializations, governorates, areas)
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Filter options
 */
router.get('/filter-options', c.getFilterOptions);

module.exports = router;

