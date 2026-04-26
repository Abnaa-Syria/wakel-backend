const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const swaggerSpec = require('./docs/swagger');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const { generalLimiter } = require('./middlewares/rateLimiter');
const logger = require('./config/logger');

// Import route modules
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/users.routes');
const clientRoutes = require('./modules/clients/clients.routes');
const lawyerRoutes = require('./modules/lawyers/lawyers.routes');
const lawyerOnboardingRoutes = require('./modules/lawyer-onboarding/lawyerOnboarding.routes');
const lawyerProfileRoutes = require('./modules/lawyer-profiles/lawyerProfiles.routes');
const lawyerDocumentRoutes = require('./modules/lawyer-documents/lawyerDocuments.routes');
const lawyerEducationRoutes = require('./modules/lawyer-education/lawyerEducation.routes');
const lawyerExperienceRoutes = require('./modules/lawyer-experience/lawyerExperience.routes');
const lawyerCertificateRoutes = require('./modules/lawyer-certificates/lawyerCertificates.routes');
const lawyerMediaRoutes = require('./modules/lawyer-media/lawyerMedia.routes');
const countryRoutes = require('./modules/countries/countries.routes');
const languageRoutes = require('./modules/languages/languages.routes');
const governorateRoutes = require('./modules/governorates/governorates.routes');
const areaRoutes = require('./modules/areas/areas.routes');
const specializationRoutes = require('./modules/specializations/specializations.routes');
const searchRoutes = require('./modules/search/search.routes');
const requestRoutes = require('./modules/requests/requests.routes');
const requestApplicationRoutes = require('./modules/request-applications/requestApplications.routes');
const conversationRoutes = require('./modules/conversations/conversations.routes');
const messageRoutes = require('./modules/messages/messages.routes');
const notificationRoutes = require('./modules/notifications/notifications.routes');
const reviewRoutes = require('./modules/reviews/reviews.routes');
const planRoutes = require('./modules/plans/plans.routes');
const subscriptionRoutes = require('./modules/subscriptions/subscriptions.routes');
const faqRoutes = require('./modules/faqs/faqs.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const dashboardStatsRoutes = require('./modules/dashboard-stats/dashboardStats.routes');
const adminLogRoutes = require('./modules/admin-action-logs/adminActionLogs.routes');
const uploadRoutes = require('./modules/uploads/uploads.routes');
const settingsRoutes = require('./modules/settings/settings.routes');
const paymentRoutes = require('./modules/payments/payments.routes');
const requestAttachmentRoutes = require('./modules/request-attachments/requestAttachments.routes');

const app = express();

// ============================
// GLOBAL MIDDLEWARE
// ============================

// Security headers
app.use(helmet());

// CORS
app.use(cors({
  origin: [config.cors.adminDashboardUrl, config.cors.clientAppUrl],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'],
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// HTTP logging
if (config.env !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) },
  }));
}

// Rate limiting
app.use(generalLimiter);

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// ============================
// SWAGGER DOCS
// ============================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Wakel Platform API Docs',
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ============================
// API ROUTES
// ============================
const apiPrefix = `/api/${config.apiVersion}`;

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/clients`, clientRoutes);
app.use(`${apiPrefix}/lawyers`, lawyerRoutes);
app.use(`${apiPrefix}/lawyer-onboarding`, lawyerOnboardingRoutes);
app.use(`${apiPrefix}/lawyer-profiles`, lawyerProfileRoutes);
app.use(`${apiPrefix}/lawyer-documents`, lawyerDocumentRoutes);
app.use(`${apiPrefix}/lawyer-education`, lawyerEducationRoutes);
app.use(`${apiPrefix}/lawyer-experience`, lawyerExperienceRoutes);
app.use(`${apiPrefix}/lawyer-certificates`, lawyerCertificateRoutes);
app.use(`${apiPrefix}/lawyer-media`, lawyerMediaRoutes);
app.use(`${apiPrefix}/countries`, countryRoutes);
app.use(`${apiPrefix}/languages`, languageRoutes);
app.use(`${apiPrefix}/governorates`, governorateRoutes);
app.use(`${apiPrefix}/areas`, areaRoutes);
app.use(`${apiPrefix}/specializations`, specializationRoutes);
app.use(`${apiPrefix}/search`, searchRoutes);
app.use(`${apiPrefix}/requests`, requestRoutes);
app.use(`${apiPrefix}/request-applications`, requestApplicationRoutes);
app.use(`${apiPrefix}/conversations`, conversationRoutes);
app.use(`${apiPrefix}/messages`, messageRoutes);
app.use(`${apiPrefix}/notifications`, notificationRoutes);
app.use(`${apiPrefix}/reviews`, reviewRoutes);
app.use(`${apiPrefix}/plans`, planRoutes);
app.use(`${apiPrefix}/subscriptions`, subscriptionRoutes);
app.use(`${apiPrefix}/faqs`, faqRoutes);
app.use(`${apiPrefix}/admin`, adminRoutes);
app.use(`${apiPrefix}/dashboard-stats`, dashboardStatsRoutes);
app.use(`${apiPrefix}/admin-logs`, adminLogRoutes);
app.use(`${apiPrefix}/uploads`, uploadRoutes);
app.use(`${apiPrefix}/settings`, settingsRoutes);
app.use(`${apiPrefix}/payments`, paymentRoutes);
app.use(`${apiPrefix}/request-attachments`, requestAttachmentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================
// ERROR HANDLING
// ============================
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

