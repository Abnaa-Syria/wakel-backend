const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Wakel Platform API',
    version: '1.0.0',
    description: 'Full REST API documentation for the Wakel Legal Services Marketplace Platform.',
    contact: {
      name: 'Wakel Platform Team',
    },
  },
  servers: [
    {
      url: `http://localhost:${config.port}/api/${config.apiVersion}`,
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token',
      },
    },
    schemas: {
      // Standard success response
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operation completed successfully' },
          data: { type: 'object' },
        },
      },
      // Standard error response
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'An error occurred' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      // Pagination meta
      PaginationMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          pageSize: { type: 'integer', example: 20 },
          totalItems: { type: 'integer', example: 100 },
          totalPages: { type: 'integer', example: 5 },
          hasNextPage: { type: 'boolean', example: true },
          hasPreviousPage: { type: 'boolean', example: false },
        },
      },
    },
    parameters: {
      PageParam: {
        in: 'query',
        name: 'page',
        schema: { type: 'integer', minimum: 1, default: 1 },
        description: 'Page number',
      },
      PageSizeParam: {
        in: 'query',
        name: 'pageSize',
        schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
        description: 'Number of items per page',
      },
      SortByParam: {
        in: 'query',
        name: 'sortBy',
        schema: { type: 'string' },
        description: 'Field to sort by',
      },
      SortOrderParam: {
        in: 'query',
        name: 'sortOrder',
        schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
        description: 'Sort order',
      },
      SearchParam: {
        in: 'query',
        name: 'search',
        schema: { type: 'string' },
        description: 'Search keyword',
      },
    },
  },
  tags: [
    { name: 'Auth', description: 'Authentication & authorization endpoints' },
    { name: 'Users', description: 'User management' },
    { name: 'Clients', description: 'Client profile management' },
    { name: 'Lawyers', description: 'Lawyer profile management' },
    { name: 'Lawyer Onboarding', description: 'Lawyer onboarding flow' },
    { name: 'Lawyer Documents', description: 'Lawyer document management' },
    { name: 'Lawyer Education', description: 'Lawyer education records' },
    { name: 'Lawyer Experience', description: 'Lawyer experience records' },
    { name: 'Lawyer Certificates', description: 'Lawyer certificates' },
    { name: 'Lawyer Media', description: 'Lawyer media (images, videos)' },
    { name: 'Search', description: 'Lawyer search and discovery' },
    { name: 'Requests', description: 'Legal request management' },
    { name: 'Request Applications', description: 'Lawyer proposals/applications' },
    { name: 'Conversations', description: 'Messaging conversations' },
    { name: 'Messages', description: 'Chat messages' },
    { name: 'Reviews', description: 'Lawyer reviews and ratings' },
    { name: 'Notifications', description: 'User notifications' },
    { name: 'Plans', description: 'Subscription plans' },
    { name: 'Subscriptions', description: 'Lawyer subscriptions' },
    { name: 'Countries', description: 'Country taxonomy' },
    { name: 'Languages', description: 'Language taxonomy' },
    { name: 'Governorates', description: 'Governorate taxonomy' },
    { name: 'Areas', description: 'Area taxonomy' },
    { name: 'Specializations', description: 'Legal specialization taxonomy' },
    { name: 'FAQs', description: 'Frequently asked questions' },
    { name: 'Admin', description: 'Super admin operations' },
    { name: 'Dashboard Stats', description: 'Admin dashboard statistics' },
    { name: 'Admin Logs', description: 'Admin action logs' },
    { name: 'Uploads', description: 'File upload endpoints' },
    { name: 'Settings', description: 'System settings' },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    './src/modules/**/*.routes.js',
    './src/modules/**/*.swagger.js',
    './src/docs/schemas/*.js',
  ],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

