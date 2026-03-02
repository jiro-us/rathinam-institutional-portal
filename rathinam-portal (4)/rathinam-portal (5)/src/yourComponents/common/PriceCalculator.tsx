import React, { useEffect } from 'react';

interface PriceCalculatorProps {
  makeMyTripAmount: number;
  excessPayAmount: number;
  fareAmount: number;
  onFareAmountChange: (amount: number) => void;
}

const PriceCalculator: React.FC<PriceCalculatorProps> = ({
  makeMyTripAmount,
  excessPayAmount,
  fareAmount,
  onFareAmountChange
}) => {
  // No auto-calculation needed - Make My Trip Amount is independent

  const total = (fareAmount || 0) + (excessPayAmount || 0);

  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4 mt-4">
      <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-3">💰 Price Calculation</h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-300">Fare Amount:</span>
          <span className="font-medium text-gray-800 dark:text-gray-200">{fareAmount || 0}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-300">Excess Pay Amount:</span>
          <span className="font-medium text-gray-800 dark:text-gray-200">{excessPayAmount || 0}</span>
        </div>
        <div className="border-t border-blue-200 dark:border-blue-600 pt-2 mt-2">
          <div className="flex justify-between">
            <span className="font-semibold text-blue-800 dark:text-blue-200">Total Amount:</span>
            <span className="font-bold text-blue-800 dark:text-blue-200">{total}</span>
          </div>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        💡 Make My Trip Amount is tracked separately
      </div>
    </div>
  );
};

export default PriceCalculator;