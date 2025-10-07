// Frontend/src/components/common/Layout/Layout.jsx
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import styles from './Layout.module.css';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.layout}>
      <Header onMenuClick={toggleSidebar} />
      <div className={styles.layoutContent}>
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
        <main className={`${styles.mainContent} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
          <Outlet /> {/* Esto renderiza las rutas hijas */}
        </main>
      </div>
    </div>
  );
};

export default Layout;