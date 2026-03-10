import React, { useState } from 'react';
import { Shop } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import { CpuChipIcon } from '../icons/Icons';
import { GoogleGenAI } from "@google/genai";

interface PredictionsProps {
    shops: Shop[];
}

interface Forecast {
    itemName: string;
    predictedDemand: string;
    insight: string;
}

const Predictions: React.FC<PredictionsProps> = ({ shops }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [forecasts, setForecasts] = useState<Forecast[] | null>(null);

    const generateForecast = async () => {
        setLoading(true);
        setError(null);
        setForecasts(null);

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const dataSummary = shops.map(shop => ({
            shopName: shop.name,
            status: shop.status,
            stock: shop.stock.map(item => ({ name: item.name, quantity: item.quantity, unit: item.unit })),
            recentBookingsCount: shop.bookings.length,
        }));

        const prompt = `As an AI logistics expert for a public distribution system, analyze the following data for multiple ration shops. Data includes current stock and booking history. Forecast the likely demand for each ration item for the next 30 days across the entire system. Provide a brief, actionable insight for each item. Respond ONLY with a valid JSON array of objects. Each object must have these keys: "itemName", "predictedDemand" (as a string with units), and "insight". Do not include markdown formatting.

Data:
${JSON.stringify(dataSummary, null, 2)}`;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            const text = response.text.trim();
            const parsedForecasts = JSON.parse(text);
            setForecasts(parsedForecasts);
        } catch (err) {
            console.error("AI Prediction Error:", err);
            setError("Failed to generate forecast. The AI returned an unexpected format.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="animate-fadeIn">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-4 flex items-center">
                <CpuChipIcon className="w-7 h-7 mr-3" />
                AI Prediction Engine
            </h2>
            <p className="text-gray-400 mb-6">Forecast next month's stock requirements and user demand trends based on historical data.</p>
            
            <Button onClick={generateForecast} disabled={loading}>
                {loading ? 'Analyzing Data...' : 'Generate Demand Forecast'}
            </Button>

            <div className="mt-6">
                {loading && <p className="text-center text-gray-300">AI is processing the data, please wait...</p>}
                {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg">{error}</div>}
                {forecasts && (
                    <div className="space-y-4 animate-fadeIn">
                        <h3 className="text-lg font-semibold text-gray-200">Forecast Results:</h3>
                        {forecasts.map((forecast, index) => (
                            <div key={index} className="bg-white/5 p-4 rounded-lg">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-lg text-cyan-300">{forecast.itemName}</span>
                                    <span className="font-semibold text-gray-200">{forecast.predictedDemand}</span>
                                </div>
                                <p className="text-sm text-gray-400 mt-1">{forecast.insight}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
};

export default Predictions;
