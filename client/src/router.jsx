import { createBrowserRouter } from 'react-router-dom';

// Layouts
import { CustomerLayout, AdminLayout } from './components/layout';

// Auth Guards
import { ProtectedRoute, AdminRoute } from './components/auth';

// Public Pages
import { LoginPage, RegisterPage } from './pages/public';

// Customer Pages
import { HomePage, ProductPage, OrdersPage, OrderTrackingPage } from './pages/customer';

// Admin Pages
import {
  DashboardPage as AdminDashboard,
  ProductsPage as AdminProducts,
  OrdersPage as AdminOrders,
  QueuePage as AdminQueue,
} from './pages/admin';

export const router = createBrowserRouter([
  // Public Routes
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },

  // Customer Routes (Protected)
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <CustomerLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'products/:id',
        element: <ProductPage />,
      },
      {
        path: 'orders',
        element: <OrdersPage />,
      },
      {
        path: 'orders/:id',
        element: <OrderTrackingPage />,
      },
    ],
  },

  // Admin Routes (Protected + Admin Only)
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },
      {
        path: 'products',
        element: <AdminProducts />,
      },
      {
        path: 'orders',
        element: <AdminOrders />,
      },
      {
        path: 'queue',
        element: <AdminQueue />,
      },
    ],
  },
]);
