import React, { useState } from 'react';
import axios from 'axios';
import { Brain, Play, CheckCircle } from 'lucide-react';

const ModelSelection = ({ filename, testSize, onTrainingComplete }) => {
    const [selectedModel, setSelectedModel] = useState('LogisticRegression');
    const [targetColumn, setTargetColumn] = useState('');
    const [columns, setColumns] = useState([]); // To select target
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hyperparameters, setHyperparameters] = useState({ C: 1.0 }); // Default for Logistic

    React.useEffect(() => {
        // Ideally pass columns from parent to avoid re-fetch, but for MVP fetch from preview
        const fetchCols = async () => {
            try {
                // We can use the preview endpoint to get columns
                const res = await axios.get(`http://localhost:8000/dataset/${filename}/preview`);
                if (res.data && res.data.length > 0) {
                    setColumns(Object.keys(res.data[0]));
                    // Default target to last column usually
                    const cols = Object.keys(res.data[0]);
                    setTargetColumn(cols[cols.length - 1]);
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchCols();
    }, [filename]);

    const handleTrain = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post('http://localhost:8000/train', {
                filename,
                target_column: targetColumn,
                model_type: selectedModel,
                hyperparameters: hyperparameters
            });
            onTrainingComplete(response.data);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || "Training failed.");
        } finally {
            setLoading(false);
        }
    };

    const models = [
        {
            id: 'LogisticRegression',
            name: 'Logistic Regression',
            description: 'Best for binary classification. Estimates the probability of an event occurring.',
            useCase: 'Spam detection, Disease diagnosis',
        },
        {
            id: 'DecisionTree',
            name: 'Decision Tree',
            description: 'Tree-like model of decisions. Easy to interpret and handle non-linear data.',
            useCase: 'Customer churn, Credit scoring',
        }
    ];

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                Model Selection
            </h2>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Column (label to predict)</label>
                    <select
                        value={targetColumn}
                        onChange={(e) => setTargetColumn(e.target.value)}
                        className="w-full border-gray-300 border p-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        {columns.map(col => (
                            <option key={col} value={col}>{col}</option>
                        ))}
                    </select>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    {models.map((model) => (
                        <div
                            key={model.id}
                            onClick={() => {
                                setSelectedModel(model.id);
                                // Reset params on model switch
                                if (model.id === 'LogisticRegression') {
                                    setHyperparameters({ C: 1.0 });
                                } else {
                                    setHyperparameters({ max_depth: 3, min_samples_split: 2 });
                                }
                            }}
                            className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md
                ${selectedModel === model.id ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-gray-300'}`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-gray-900">{model.name}</h3>
                                {selectedModel === model.id && <CheckCircle className="w-5 h-5 text-blue-600" />}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{model.description}</p>
                            <span className="text-xs font-semibold text-blue-800 bg-blue-100 px-2 py-1 rounded">
                                Best for: {model.useCase}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Hyperparameter Tuning Section */}
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        ⚙️ Hyperparameter Tuning (Experimentation)
                    </h3>

                    {selectedModel === 'LogisticRegression' && (
                        <div>
                            <div className="flex justify-between mb-1">
                                <label className="text-sm text-gray-700">Regularization Strength (C)</label>
                                <span className="text-xs font-mono text-gray-600">{hyperparameters.C}</span>
                            </div>
                            <input
                                type="range"
                                min="0.01"
                                max="10"
                                step="0.1"
                                value={hyperparameters.C || 1.0}