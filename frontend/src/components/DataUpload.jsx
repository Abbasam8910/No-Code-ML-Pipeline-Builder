import React, { useState } from 'react';
import axios from 'axios';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';

const DataUpload = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [metadata, setMetadata] = useState(null);
    const [preview, setPreview] = useState([]);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError(null);
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file first.");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setError(null);

        try {
            // In production, use env var for base URL or proxy
            const response = await axios.post('http://localhost:8000/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setMetadata(response.data.metadata);
            setPreview(response.data.preview);
            onUploadSuccess(response.data.metadata.filename);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || "Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-600" />
                Upload Dataset
            </h2>

            <div className="flex flex-col gap-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                    <input
                        type="file"
                        accept=".csv, .xlsx"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                        <FileText className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-600 font-medium">Click to upload CSV or Excel</span>
                        <span className="text-xs text-gray-400 mt-1">Max 50MB</span>
                    </label>
                </div>

                {file && (
                    <div className="flex items-center justify-between bg-blue-50 p-3 rounded">
                        <span className="text-sm text-blue-800 font-medium">{file.name}</span>
                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {uploading ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded text-sm">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                {metadata && (
                    <div className="mt-4 animate-fadeIn">
                        <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded text-sm mb-4">
                            <CheckCircle className="w-4 h-4" />
                            Upload Successful!
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="text-xs text-gray-500 uppercase">Rows</span>
                                <p className="text-lg font-bold">{metadata.total_rows}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="text-xs text-gray-500 uppercase">Columns</span>
                                <p className="text-lg font-bold">{metadata.total_columns}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded col-span-2">
                                <span className="text-xs text-gray-500 uppercase">Missing Values</span>
                                <p className="text-sm mt-1">
                                    {Object.values(metadata.missing_values).reduce((a, b) => a + b, 0) > 0
                                        ? Object.entries(metadata.missing_values)
                                            .filter(([_, count]) => count > 0)
                                            .map(([col, count]) => `${col}: ${count}`)
                                            .join(', ')
                                        : 'None'}
                                </p>
                            </div>
                        </div>

                        <h3 className="text-sm font-semibold mb-2 text-gray-700">Data Preview</h3>
                        <div className="overflow-x-auto border rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {metadata.columns.map((col) => (
                                            <th key={col} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {preview.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            {metadata.columns.map((col) => (
                                                <td key={`${idx}-${col}`} className="px-4 py-2 whitespace-nowrap text-gray-700">
                                                    {row[col] !== null ? String(row[col]) : <span className="text-gray-400 italic">NaN</span>}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataUpload;
