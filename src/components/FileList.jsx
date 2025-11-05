import React, { useState, useEffect } from 'react';
import { fileAPI } from '../services/api';
import styles from './FileList.module.css';
import buttonStyles from './buttons.module.css';

const FileList = ({ containerId }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (containerId) {
      loadFiles();
    } else {
      setFiles([]);
    }
  }, [containerId]);

  const loadFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fileAPI.getByContainer(containerId);
      setFiles(response.data || []);
    } catch (error) {
      console.error('Error loading files:', error);
      setError('Failed to load files');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const response = await fileAPI.download(fileId);

      // For blob responses, response.data is already a Blob
      const blob = response.data instanceof Blob
        ? response.data
        : new Blob([response.data], { type: 'application/pdf' });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to download file';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleView = async (fileId, fileName) => {
    try {
      const response = await fileAPI.download(fileId);

      // For blob responses, response.data is already a Blob
      const blob = response.data instanceof Blob
        ? response.data
        : new Blob([response.data], { type: 'application/pdf' });

      const url = window.URL.createObjectURL(blob);
      const newWindow = window.open(url, '_blank');

      // Clean up the URL when the window is closed
      if (newWindow) {
        newWindow.addEventListener('beforeunload', () => {
          window.URL.revokeObjectURL(url);
        });
        // Also set a timeout to clean up if window doesn't fire beforeunload
        setTimeout(() => {
          if (newWindow.closed) {
            window.URL.revokeObjectURL(url);
          }
        }, 1000);
      } else {
        // If popup was blocked, fallback to opening in same tab
        window.location.href = url;
      }
    } catch (error) {
      console.error('Error viewing file:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to view file';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleDelete = async (fileId) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await fileAPI.delete(fileId);
        loadFiles();
      } catch (error) {
        console.error('Error deleting file:', error);
        alert('Failed to delete file');
      }
    }
  };

  if (!containerId) {
    return <div className={styles.selectContainer}>Please select a container to view files</div>;
  }

  // filter files client-side using search
  const filteredFiles = files.filter(f => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (f.fileName || '').toLowerCase().includes(q);
  });

  if (loading) return <div className={styles.loading}>Loading files...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.fileList}>
      <h3 className={styles.heading}>PDF Files</h3>

      <div className={styles.searchWrapper}>
        <input
          type="search"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.search}
        />
      </div>

      {filteredFiles.length === 0 ? (
        <p className={styles.noFiles}>No files in this container. Upload some PDF files!</p>
      ) : (
        <div className={styles.filesGrid}>
          {filteredFiles.map(file => (
            <div key={file.id} className={styles.fileCard}>
              <h4>{file.fileName}</h4>
              <p>Size: {(file.fileSize / 1024 / 1024).toFixed(2)} MB</p>
              <p>Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}</p>
              <div className={styles.fileActions}>
                <button
                  onClick={() => handleView(file.id, file.fileName)}
                  className={`${buttonStyles.btn} ${buttonStyles.btnSuccess}`}
                  title="View PDF in new tab"
                >
                  View
                </button>
                <button
                  onClick={() => handleDownload(file.id, file.fileName)}
                  className={`${buttonStyles.btn} ${buttonStyles.btnPrimary}`}
                  title="Download PDF file"
                >
                  Download
                </button>
                <button
                  onClick={() => handleDelete(file.id)}
                  className={`${buttonStyles.btn} ${buttonStyles.btnDanger}`}
                  title="Delete PDF file"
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

export default FileList;