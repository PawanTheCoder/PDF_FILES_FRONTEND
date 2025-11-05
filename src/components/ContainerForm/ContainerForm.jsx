import { useState } from 'react';
import styles from './ContainerForm.module.css';

const ContainerForm = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, description });
    setName('');
    setDescription('');
  };

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Create New Container</h2>
      
      <div className={styles.formGroup}>
        <label className={styles.label} htmlFor="name">Name:</label>
        <input
          id="name"
          type="text"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label} htmlFor="description">Description:</label>
        <textarea
          id="description"
          className={styles.input}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <button type="submit" className={`${styles.button} ${styles.primary}`}>
        Create Container
      </button>
    </form>
  );
};

export default ContainerForm;