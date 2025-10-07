// Frontend/src/pages/dashboard/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout/Layout';
import { Card } from '../../components/common/UI/Card';
import { Button } from '../../components/common/UI/Button';
import { LineChart, BarChart, PieChart } from '../../components/charts/ChartComponents';
import styles from './dashboard.module.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    pacientes: 0,
    citasHoy: 0,
    ingresos: 0,
    usuarios: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  // Datos de ejemplo para las gráficas
  const chartData = {
    pacientes: {
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      datasets: [
        {
          label: 'Nuevos Pacientes',
          data: [12, 19, 8, 15, 22, 18, 25],
          borderColor: '#3498db',
          backgroundColor: 'rgba(52, 152, 219, 0.1)',
        }
      ]
    },
    ingresos: {
      labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Ingresos Mensuales',
          data: [12000, 19000, 15000, 22000, 18000, 25000],
          backgroundColor: 'rgba(46, 204, 113, 0.6)',
        }
      ]
    },
    citas: {
      labels: ['Consulta', 'Control', 'Urgencia', 'Examen'],
      datasets: [
        {
          label: 'Tipos de Cita',
          data: [45, 30, 15, 10],
          backgroundColor: [
            '#3498db',
            '#e74c3c',
            '#f39c12',
            '#9b59b6'
          ],
        }
      ]
    }
  };

  useEffect(() => {
    // Simular carga de datos
    const loadData = async () => {
      try {
        // Aquí irían las llamadas a tu API
        setTimeout(() => {
          setStats({
            pacientes: 1542,
            citasHoy: 23,
            ingresos: 12500,
            usuarios: 48
          });

          setRecentActivity([
            { id: 1, type: 'cita', message: 'Nueva cita agendada - Dr. García', time: 'Hace 5 min' },
            { id: 2, type: 'paciente', message: 'Paciente María López registrado', time: 'Hace 15 min' },
            { id: 3, type: 'consulta', message: 'Consulta completada - Juan Pérez', time: 'Hace 30 min' },
            { id: 4, type: 'pago', message: 'Pago procesado - $350.00', time: 'Hace 1 hora' }
          ]);

          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p>Cargando dashboard...</p>
        </div>

    );
  }

return (
  <div className={styles.dashboard}>
    {/* Grid de Estadísticas */}
    <div className={styles.statsGrid}>
      <Card className={styles.statCard}>
        <div className={styles.statContent}>
          <div className={styles.statIcon}>👥</div>
          <div className={styles.statInfo}>
            <h3>Pacientes</h3>
            <p className={styles.statNumber}>{stats.pacientes.toLocaleString()}</p>
            <span className={styles.statLabel}>Total registrados</span>
          </div>
        </div>
        <div className={styles.statTrend}>
          <span className={styles.trendPositive}>+12%</span>
        </div>
      </Card>

      <Card className={styles.statCard}>
        <div className={styles.statContent}>
          <div className={styles.statIcon}>📅</div>
          <div className={styles.statInfo}>
            <h3>Citas Hoy</h3>
            <p className={styles.statNumber}>{stats.citasHoy}</p>
            <span className={styles.statLabel}>Programadas para hoy</span>
          </div>
        </div>
        <div className={styles.statTrend}>
          <span className={styles.trendNeutral}>0%</span>
        </div>
      </Card>

      <Card className={styles.statCard}>
        <div className={styles.statContent}>
          <div className={styles.statIcon}>💰</div>
          <div className={styles.statInfo}>
            <h3>Ingresos</h3>
            <p className={styles.statNumber}>${stats.ingresos.toLocaleString()}</p>
            <span className={styles.statLabel}>Este mes</span>
          </div>
        </div>
        <div className={styles.statTrend}>
          <span className={styles.trendPositive}>+8%</span>
        </div>
      </Card>

      <Card className={styles.statCard}>
        <div className={styles.statContent}>
          <div className={styles.statIcon}>👤</div>
          <div className={styles.statInfo}>
            <h3>Usuarios</h3>
            <p className={styles.statNumber}>{stats.usuarios}</p>
            <span className={styles.statLabel}>Activos en el sistema</span>
          </div>
        </div>
        <div className={styles.statTrend}>
          <span className={styles.trendPositive}>+2</span>
        </div>
      </Card>
    </div>

    {/* Contenido Principal */}
    <div className={styles.mainContent}>
      {/* Gráficas y Actividad */}
      <div className={styles.chartsSection}>
        <Card className={styles.chartCard}>
          <h3>Evolución de Pacientes</h3>
          <div className={styles.chartContainer}>
            <LineChart data={chartData.pacientes} />
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <h3>Ingresos Mensuales</h3>
          <div className={styles.chartContainer}>
            <BarChart data={chartData.ingresos} />
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <h3>Distribución de Citas</h3>
          <div className={styles.chartContainer}>
            <PieChart data={chartData.citas} />
          </div>
        </Card>
      </div>

      {/* Actividad Reciente y Acciones Rápidas */}
      <div className={styles.bottomSection}>
        <Card className={styles.activityCard}>
          <div className={styles.cardHeader}>
            <h3>Actividad Reciente</h3>
            <Button variant="text" size="small">
              Ver todo
            </Button>
          </div>
          <div className={styles.activityList}>
            {recentActivity.map(activity => (
              <div key={activity.id} className={styles.activityItem}>
                <div className={styles.activityIcon}>
                  {activity.type === 'cita' && '📅'}
                  {activity.type === 'paciente' && '👥'}
                  {activity.type === 'consulta' && '❤️'}
                  {activity.type === 'pago' && '💰'}
                </div>
                <div className={styles.activityContent}>
                  <p className={styles.activityMessage}>{activity.message}</p>
                  <span className={styles.activityTime}>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.quickActionsCard}>
          <h3>Acciones Rápidas</h3>
          <div className={styles.quickActions}>
            <Button 
              variant="primary" 
              className={styles.actionButton}
              onClick={() => console.log('Nuevo Paciente')}
            >
              <span className={styles.actionIcon}>👥</span>
              Nuevo Paciente
            </Button>
            
            <Button 
              variant="primary" 
              className={styles.actionButton}
              onClick={() => console.log('Agendar Cita')}
            >
              <span className={styles.actionIcon}>📅</span>
              Agendar Cita
            </Button>
            
            <Button 
              variant="primary" 
              className={styles.actionButton}
              onClick={() => console.log('Nueva Consulta')}
            >
              <span className={styles.actionIcon}>❤️</span>
              Nueva Consulta
            </Button>
            
            <Button 
              variant="primary" 
              className={styles.actionButton}
              onClick={() => console.log('Generar Reporte')}
            >
              <span className={styles.actionIcon}>📊</span>
              Generar Reporte
            </Button>
          </div>
        </Card>
      </div>
    </div>
  </div>
);
};

export default Dashboard;