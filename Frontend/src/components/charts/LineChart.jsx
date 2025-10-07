// Frontend/src/components/common/charts/LineChart.jsx
import React from 'react';
import styles from './charts.module.css';

export const LineChart = ({ data, className = '' }) => {
  return (
    <div className={`${styles.chartContainer} ${className}`}>
      <div className={styles.chartPlaceholder}>
        <span className={styles.placeholderIcon}>📈</span>
        <p>Gráfica de Línea</p>
        <small>Datos: {JSON.stringify(data.datasets[0].data)}</small>
      </div>
    </div>
  );
};

export const BarChart = ({ data, className = '' }) => {
  return (
    <div className={`${styles.chartContainer} ${className}`}>
      <div className={styles.chartPlaceholder}>
        <span className={styles.placeholderIcon}>📊</span>
        <p>Gráfica de Barras</p>
        <small>Datos: {JSON.stringify(data.datasets[0].data)}</small>
      </div>
    </div>
  );
};

export const PieChart = ({ data, className = '' }) => {
  return (
    <div className={`${styles.chartContainer} ${className}`}>
      <div className={styles.chartPlaceholder}>
        <span className={styles.placeholderIcon}>🥧</span>
        <p>Gráfica Circular</p>
        <small>Datos: {JSON.stringify(data.datasets[0].data)}</small>
      </div>
    </div>
  );
};