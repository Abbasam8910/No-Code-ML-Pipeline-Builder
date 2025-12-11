import React, { useState } from 'react';
import axios from 'axios';
import { Split, PieChart, ArrowRight } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DataSplit = ({ filename, onSplitComplete }) => {
    const [testSize, setTestSize] = useState(0.2);
    const [splitData, setSplitData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSplit = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post('http://localhost:8000/split', {
                filename,
                test_size: parseFloat(testSize)
            });
            setSplitData(response.data);
            // Wait for user confirmation to proceed? Or proceed automatically?
            // Let's show stats then user clicks "Next"
        } catch (err) {
            console.error(err);
            setError("Failed to configure split.");
        } finally {
            setLoading(false);
        }
    };

    const dataForChart = splitData ? [
        { name: 'Training Set', value: splitData.train_size },
        { name: 'Testing Set', value: splitData.test_size },
    ] : [];

    const COLORS = ['#3b82f6', '#10b981']; // Blue, Green

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Split className="w-5 h-5 text-blue-600" />
                Train-Test Split
            </h2>

            <div className="space-y-8">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-4">
                        Test Size Ratio: {(testSize * 100).toFixed(0)}%
                    </label>
                    <input
                        type="range"
                        min="0.1"
                        max="0.4"
                        step="0.1"
                        value={testSize}
                        onChange={(e) => {
                            setTestSize(e.target.value);
                            if (splitData) setSplitData(null); // Reset preview on change
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>10%</span>
                        <span>20%</span>
                        <span>30%</span>
                        <span>40%</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-4 bg-blue-50 p-3 rounded border border-blue-100">
                        <span className="font-semibold text-blue-800">Why split?</span> We keep a portion of data aside (Test Set) to evaluate the model's performance on unseen data.
                    </p>
                </div>

                {!splitData && (
                    <button
                        onClick={handleSplit}
                        disabled={loading}
                        className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? 'Calculating...' : 'Preview Split'}
                    </button>
                )}

                {splitData && (
                    <div className="animate-fadeIn">
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <RePieChart>
                                    <Pie
                                        data={dataForChart}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {dataForChart.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </RePieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-4 text-center">
                            <div className="bg-blue-50 p-3 rounded">
                                <span className="block text-xs text-blue-800 uppercase font-bold">Training Samples</span>
                                <span className="text-xl font-bold text-gray-800">{splitData.train_size}</span>
                            </div>
                            <div className="bg-green-50 p-3 rounded">
                                <span className="block text-xs text-green-800 uppercase font-bold">Testing Samples</span>
                                <span className="text-xl font-bold text-gray-800">{splitData.test_size}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => onSplitComplete(testSize)}
                            className="w-full mt-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center justify-center gap-2"
                        >
                            Confirm & Next <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataSplit;
