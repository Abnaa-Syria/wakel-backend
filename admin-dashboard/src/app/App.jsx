import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../routes/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ClientsPage from '../pages/clients/ClientsPage';
import LawyersPage from '../pages/lawyers/LawyersPage';
import LawyerDetailsPage from '../pages/lawyers/LawyerDetailsPage';
import RequestsPage from '../pages/requests/RequestsPage';
import RequestApplicationsPage from '../pages/request-applications/RequestApplicationsPage';
import ReviewsPage from '../pages/reviews/ReviewsPage';
import PlansPage from '../pages/plans/PlansPage';
import SubscriptionsPage from '../pages/subscriptions/SubscriptionsPage';
import FaqsPage from '../pages/faqs/FaqsPage';
import TaxonomiesPage from '../pages/taxonomies/TaxonomiesPage';
import NotificationsPage from '../pages/notifications/NotificationsPage';
import AdminLogsPage from '../pages/admin-logs/AdminLogsPage';
import SettingsPage from '../pages/settings/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="lawyers" element={<LawyersPage />} />
        <Route path="lawyers/:id" element={<LawyerDetailsPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="request-applications" element={<RequestApplicationsPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="faqs" element={<FaqsPage />} />
        <Route path="taxonomies" element={<TaxonomiesPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="admin-logs" element={<AdminLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

