import { useState } from 'react'
import DataUpload from './components/DataUpload'
import Preprocessing from './components/Preprocessing'
import DataSplit from './components/DataSplit'
import ModelSelection from './components/ModelSelection'
import ResultsDashboard from './components/ResultsDashboard'
import { LayoutDashboard } from 'lucide-react'

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [filename, setFilename] = useState(null);
  const [testSize, setTestSize] = useState(0.2);
  const [results, setResults] = useState(null);

  const handleUploadSuccess = (uploadedFilename) => {
    setFilename(uploadedFilename);
    setCurrentStep(2);
  };

  const handleSplitComplete = (size) => {
    setTestSize(size);
    setCurrentStep(4);
  };

  const handleTrainingComplete = (trainingResults) => {
    setResults(trainingResults);
    setCurrentStep(5);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">No-Code ML Builder</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Progress Steps */}
        <div className="mb-8 flex items-center justify-between max-w-2xl mx-auto">
          {['Upload', 'Preprocess', 'Split', 'Model', 'Results'].map((step, index) => {
            const stepNum = index + 1;
            const isActive = stepNum === currentStep;
            const isCompleted = stepNum < currentStep;

            return (
              <div key={step} className="flex flex-col items-center relative z-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-2 transition-colors
                   ${isActive ? 'bg-blue-600 text-white shadow-lg scale-110' :
                    isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {isCompleted ? '✓' : stepNum}
                </div>
                <span className={`text-xs font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>{step}</span>
                {index < 4 && (
                  <div className={`absolute top-4 left-1/2 w-full h-0.5 -z-10
                     ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}
                     `} style={{ width: 'calc(100% + 2rem)', left: '50%' }} />
                )}
              </div>
            )
          })}
        </div>

        <div className="space-y-6">
          {currentStep === 1 && (
            <DataUpload onUploadSuccess={handleUploadSuccess} />
          )}

          {currentStep === 2 && (
            <Preprocessing
              filename={filename}
              onPreprocessingComplete={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 3 && (
            <DataSplit
              filename={filename}
              onSplitComplete={handleSplitComplete}
            />
          )}

          {currentStep === 4 && (
            <ModelSelection
              filename={filename}
              testSize={testSize}
              onTrainingComplete={handleTrainingComplete}
            />
          )}

          {currentStep === 5 && (
            <ResultsDashboard results={results} />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
