import React, { useContext } from 'react';
import { AuthContext } from '@/src/contexts/AuthContext';
import CustomerHome from '@/src/screens/customer/CustomerDashboard';
import ProviderHome from '@/src/screens/provider/ProviderDashboard';
import AdminHome from '@/src/screens/admin/AdminDashboard';

export default function HomeTab() {
  const { userInfo } = useContext(AuthContext);
  const role = userInfo?.role ?? 'Customer';

  if (role === 'Admin') return <AdminHome />;
  if (role === 'ServiceProvider') return <ProviderHome />;
  return <CustomerHome />;
}
