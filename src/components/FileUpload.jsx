import React, { useState } from 'react';
import { fileAPI } from '../services/api';
import styles from './FileUpload.module.css';

const FileUpload = ({ containerId, onFileUploaded }) => {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !containerId) return;

    // Check if file is PDF
    if (file.type !== 'application/pdf') {
      alert('Please upload only PDF files');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setUploading(true);
    
    try {
      await fileAPI.upload(containerId, file);
      onFileUploaded();
      setSelectedFile(null);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset file input
    }
  };

  return (
    <div className={styles.fileUpload}>
      <h3 className={styles.heading}>Upload PDF File</h3>
      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileUpload}
        disabled={uploading || !containerId}
        className={`${styles.fileInput} ${(!containerId || uploading) ? styles.disabled : ''}`}
      />
      {selectedFile && (
        <div className={styles.fileInfo}>
          Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
        </div>
      )}
      {uploading && <p className={styles.uploading}>Uploading... Please wait</p>}
    </div>
  );
};

export default FileUpload;