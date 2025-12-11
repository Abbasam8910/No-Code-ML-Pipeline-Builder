import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { Award, Table, BarChart2 } from 'lucide-react';

const ResultsDashboard = ({ results }) => {
    if (!results) return null;

    const { accuracy, confusion_matrix, classification_report, feature_importance } = results;

    const featureImpData = Object.entries(feature_importance || {})
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // Top 5

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                    <div className="flex items-center gap-3 mb-2">
                        <Award className="w-6 h-6 text-green-600" />
                        <span className="text-gray-500 font-medium">Model Accuracy</span>
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{(accuracy * 100).toFixed(1)}%</p>
                    <p className="text-sm text-green-600 mt-1">Performance on Test Set</p>
                </div>

                {/* Placeholder for other metrics or summary */}
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                    <div className="flex items-center gap-3 mb-2">
                        <Table className="w-6 h-6 text-blue-600" />
                        <span className="text-gray-500 font-medium">Test Samples</span>
                    </div>
                    {/* We don't have total samples here easily unless passed, just show generic or accuracy derived info */}
                    <p className="text-lg font-medium text-gray-800">Evaluated on hold-out data</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Feature Importance */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <BarChart2 className="w-5 h-5 text-gray-700" />
                        Top Feature Importance
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={featureImpData} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={100} />
                                <ReTooltip />
                                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Classification Report */}
                <div className="bg-white p-6 rounded-lg shadow-md overflow-hidden">
                    <h3 className="text-lg font-semibold mb-4">Detailed Performance (Classification Report)</h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left">Class</th>
                                    <th className="px-4 py-2 text-right">Precision</th>
                                    <th className="px-4 py-2 text-right">Recall</th>
                                    <th className="px-4 py-2 text-right">F1-Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(classification_report || {})
                                    .filter(([key]) => key !== 'accuracy') // accuracy is scalar in report sometimes or separate
                                    .map(([key, metrics]) => (
                                        <tr key={key} className="border-t">
                                            <td className="px-4 py-2 font-medium">{key}</td>
                                            {typeof metrics === 'object' ? (
                                                <>
                                                    <td className="px-4 py-2 text-right">{metrics.precision?.toFixed(2)}</td>
                                                    <td className="px-4 py-2 text-right">{metrics.recall?.toFixed(2)}</td>
                                                    <td className="px-4 py-2 text-right">{metrics['f1-score']?.toFixed(2)}</td>
                                                </>
                                            ) : (
                                                <td colSpan="3" className="px-4 py-2 text-right text-gray-500">{metrics}</td>
                                            )}
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultsDashboard;
