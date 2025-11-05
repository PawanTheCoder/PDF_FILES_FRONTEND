import React, { useState } from 'react';
import { containerAPI } from '../services/api';
import styles from './ContainerForm.module.css';

const ContainerForm = ({ onContainerCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setLoading(true);
    try {
      const response = await containerAPI.create(formData);
      onContainerCreated(response.data);
      setFormData({ name: '', description: '' });
    } catch (error) {
      console.error('Error creating container:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className={styles.formContainer}>
      <h2 className={styles.title}>Create New Container</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label className={styles.label}>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={styles.input}
            placeholder="Enter container name"
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>Description:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={styles.textarea}
            rows="3"
            placeholder="Enter container description (optional)"
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          className={styles.submitButton}
        >
          {loading ? 'Creating...' : 'Create Container'}
        </button>
      </form>
    </div>
  );
};

export default ContainerForm;