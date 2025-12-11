import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, BarChart2, ArrowRight } from 'lucide-react';

const Preprocessing = ({ filename, onPreprocessingComplete }) => {
    const [columns, setColumns] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [method, setMethod] = useState('StandardScaler');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Fetch columns for the dataset
        const fetchMetadata = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/dataset/${filename}/preview`);
                // We actually need metadata, not preview. My bad. 
                // But preview has columns in keys.
                // Actually best endpoint for metadata is /upload response, but we can't get it here easily without prop.
                // Let's assume we can get column list from preview or add metadata endpoint.
                // Wait, I didn't create a GET /metadata endpoint. I returned it in upload.
                // I should add a way to get metadata or just infer from preview (first row keys).

                if (response.data && response.data.length > 0) {
                    const cols = Object.keys(response.data[0]);
                    // Filter numeric columns ideally, but for now allow all and let backend handle or error
                    setColumns(cols);
                }
            } catch (err) {
                console.error("Failed to fetch metadata", err);
                setError("Could not load dataset details.");
            }
        };

        if (filename) {
            fetchMetadata();
        }
    }, [filename]);

    const handleColumnToggle = (col) => {
        setSelectedColumns(prev =>
            prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
        );
    };

    const handleApply = async () => {
        if (selectedColumns.length === 0) {
            setError("Please select at least one column.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await axios.post('http://localhost:8000/preprocess', {
                filename,
                columns: selectedColumns,
                method
            });

            setStats(response.data);
            onPreprocessingComplete();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || "Preprocessing failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-600" />
                Preprocessing Configuration
            </h2>

            <div className="space-y-6">
                {/* Column Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Columns to Scale</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto border p-2 rounded bg-gray-50">
                        {columns.map(col => (
                            <label key={col} className="flex items-center space-x-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedColumns.includes(col)}
                                    onChange={() => handleColumnToggle(col)}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700 truncate" title={col}>{col}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Method Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Scaling Method</label>
                    <div className="flex gap-4">
                        {['StandardScaler', 'MinMaxScaler'].map(m => (
                            <label key={m} className={`flex-1 border p-3 rounded-lg cursor-pointer transition-colors flex items-center justify-between
                 ${method === m ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-300 hover:border-gray-400'}`}>
                                <div>
                                    <span className="block font-medium text-gray-900">{m}</span>
                                    <span className="text-xs text-gray-500">
                                        ({m === 'StandardScaler' ? 'Zero mean, Unit variance' : 'Range [0, 1]'})
                                    </span>
                                </div>
                                <input
                                    type="radio"
                                    name="method"
                                    value={m}
                                    checked={method === m}
                                    onChange={(e) => setMethod(e.target.value)}
                                    className="text-blue-600 focus:ring-blue-500"
                                />
                            </label>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="text-red-600 bg-red-50 p-3 rounded text-sm">{error}</div>
                )}

                <button
                    onClick={handleApply}
                    disabled={loading || columns.length === 0}
                    className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? 'Processing...' : 'Apply Transformation'}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                </button>

                {/* Stats View */}
                {stats && (
                    <div className="mt-6 border-t pt-4">
                        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                            <BarChart2 className="w-4 h-4" />
                            Transformation Statistics (First Selected Column)
                        </h3>
                        {/* Show stats for first selected column for brevity */}
                        {selectedColumns.length > 0 && stats.stats_before[selectedColumns[0]] && (
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="bg-orange-50 p-3 rounded border border-orange-100">
                                    <span className="block text-orange-800 font-bold mb-1">Before</span>
                                    <div className="space-y-1 text-gray-600">
                                        <div className="flex justify-between"><span>Mean:</span> <span>{stats.stats_before[selectedColumns[0]].mean?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Std:</span> <span>{stats.stats_before[selectedColumns[0]].std?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Min:</span> <span>{stats.stats_before[selectedColumns[0]].min?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Max:</span> <span>{stats.stats_before[selectedColumns[0]].max?.toFixed(2)}</span></div>
                                    </div>
                                </div>
                                <div className="bg-green-50 p-3 rounded border border-green-100">
                                    <span className="block text-green-800 font-bold mb-1">After</span>
                                    <div className="space-y-1 text-gray-600">
                                        <div className="flex justify-between"><span>Mean:</span> <span>{stats.stats_after[selectedColumns[0]].mean?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Std:</span> <span>{stats.stats_after[selectedColumns[0]].std?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Min:</span> <span>{stats.stats_after[selectedColumns[0]].min?.toFixed(2)}</span></div>
                                        <div className="flex justify-between"><span>Max:</span> <span>{stats.stats_after[selectedColumns[0]].max?.toFixed(2)}</span></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Preprocessing;
