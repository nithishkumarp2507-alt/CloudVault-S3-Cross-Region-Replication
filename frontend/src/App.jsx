
import { useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch files from S3 through Node.js
  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();

      setFiles(data);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load files when application starts
  useEffect(() => {
    fetchFiles();
  }, []);

  // Upload selected file
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch(
        `${API}/api/files/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage("File uploaded successfully!");

      setSelectedFile(null);

      document.getElementById("fileInput").value = "";

      await fetchFiles();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  // Open file using a temporary URL
  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      window.open(result.url, "_blank", "noopener,noreferrer");

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Display replication status
  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={15} /> Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={15} /> Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={15} /> Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={15} /> Checking
      </span>
    );
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="app">

      <header className="header">
        <div className="brand">
          <Cloud size={30} />
          <div>
            <h2>CloudVault</h2>
            <p>S3 Cross Region Replication</p>
          </div>
        </div>

        <div className="region">
          <span>Source: Mumbai</span>
          <span>Destination: US East</span>
        </div>
      </header>

      <main className="container">

        <section className="welcome">
          <div>
            <h1>My File Storage</h1>
            <p>
              Upload files and watch AWS automatically
              replicate them across regions.
            </p>
          </div>

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </section>

        <section className="upload-card">

          <Upload size={35} />

          <h2>Upload your file</h2>

          <p>
            Select a file to store it in Amazon S3 Mumbai.
          </p>

          <input
            id="fileInput"
            type="file"
            onChange={(e) =>
              setSelectedFile(e.target.files[0] || null)
            }
          />

          {selectedFile && (
            <p className="selected">
              Selected: {selectedFile.name}
            </p>
          )}

          <button
            className="upload-button"
            onClick={handleUpload}
            disabled={uploading || !selectedFile}
          >
            <Upload size={18} />
            {uploading ? "Uploading..." : "Upload File"}
          </button>

        </section>

        {message && (
          <div className="message">
            {message}
          </div>
        )}

        <section className="files-section">

          <div className="section-heading">
            <div>
              <h2>Stored Files</h2>
              <p>{files.length} files in Mumbai</p>
            </div>
          </div>

          {loading ? (
            <p>Loading files...</p>
          ) : files.length === 0 ? (
            <div className="empty">
              <FileText size={40} />
              <p>No files uploaded yet.</p>
            </div>
          ) : (

            <div className="table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>File</th>
                    <th>Size</th>
                    <th>Replication</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {files.map((file) => (
                    <tr key={file.key}>

                      <td>
                        <div className="file-name">
                          <FileText size={20} />
                          <span>{file.key}</span>
                        </div>
                      </td>

                      <td>
                        {formatSize(file.size)}
                      </td>

                      <td>
                        {getStatus(file.replicationStatus)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

            </div>

          )}

        </section>

        <footer>
          Powered by Amazon S3 Cross-Region Replication
        </footer>

      </main>
    </div>
  );
}

export default App;
