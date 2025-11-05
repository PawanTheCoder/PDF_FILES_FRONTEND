import React, { useState, useEffect } from 'react';
import { containerAPI } from '../services/api';
import styles from './ContainerList.module.css';
import buttonStyles from './buttons.module.css';

const ContainerList = ({ onContainerSelect, onRefresh }) => {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadContainers();
  }, [onRefresh]);

  const loadContainers = async () => {
    try {
      setError(null);
      const response = await containerAPI.getAll();
      // Normalize response: backend may return an array, or an object with `content` (paging),
      // or HAL `_embedded` wrapper. Be defensive so `containers.map` won't crash.
      const data = response && response.data ? response.data : [];
      if (Array.isArray(data)) {
        setContainers(data);
      } else if (data.content && Array.isArray(data.content)) {
        setContainers(data.content);
      } else if (data._embedded) {
        // pick the first array inside _embedded (e.g. { _embedded: { containers: [...] } })
        const embeddedArrays = Object.values(data._embedded).find(Array.isArray);
        setContainers(embeddedArrays || []);
      } else {
        console.warn('Unexpected containers response format, setting empty list:', data);
        setContainers([]);
      }
    } catch (error) {
      console.error('Error loading containers:', error);
      setError('Failed to load containers');
      setContainers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this container?')) {
      try {
        await containerAPI.delete(id);
        loadContainers();
      } catch (error) {
        console.error('Error deleting container:', error);
        alert('Failed to delete container');
      }
    }
  };

  // filter client-side
  const filteredContainers = containers.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (c.name || '').toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q);
  });

  if (loading) return <div className={styles.loading}>Loading containers...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.containerList}>
      <h2 className={styles.heading}>Containers</h2>

      <div className={styles.searchWrapper}>
        <input
          type="search"
          placeholder="Search containers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.search}
        />
      </div>

      {filteredContainers.length === 0 ? (
        <p className={styles.noContainers}>No containers found. Create your first container!</p>
      ) : (
        <div className={styles.containersGrid}>
          {filteredContainers.map(container => (
            <div key={container.id} className={styles.containerCard}>
              <h3>{container.name || 'Unnamed Container'}</h3>
              <p>{container.description || 'No description'}</p>
              <p>Files: {container.pdfFiles ? container.pdfFiles.length : 0}</p>
              <div className={styles.containerActions}>
                <button 
                  onClick={() => onContainerSelect(container)}
                  className={`${buttonStyles.btn} ${buttonStyles.btnPrimary}`}
                >
                  Open
                </button>
                <button 
                  onClick={() => handleDelete(container.id)}
                  className={`${buttonStyles.btn} ${buttonStyles.btnDanger}`}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContainerList;