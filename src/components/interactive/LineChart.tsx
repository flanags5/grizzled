'use client';

import { LineChart as RechartsLine, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface LineChartProps {
    data: number[];
    labels: string[];
    title?: string;
    color?: string;
    height?: number;
}

export default function LineChart({
    data,
    labels,
    title,
    color = '#00D4FF',
    height = 300,
}: LineChartProps) {
    // Transform data for Recharts format
    const chartData = data.map((value, index) => ({
        name: labels[index],
        value,
    }));

    return (
        <div className="interactive-component">
            {title && <h4 className="component-title">{title}</h4>}
            <ResponsiveContainer width="100%" height={height}>
                <RechartsLine
                    data={chartData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" opacity={0.3} />
                    <XAxis
                        dataKey="name"
                        stroke="#888"
                        style={{ fontSize: '12px', fontFamily: 'var(--font-sans)' }}
                    />
                    <YAxis
                        stroke="#888"
                        style={{ fontSize: '12px', fontFamily: 'var(--font-sans)' }}
                    />
                    <Tooltip
                        contentStyle={{
                            background: 'rgba(0, 0, 0, 0.8)',
                            border: 'none',
                            borderRadius: '4px',
                            color: '#fff',
                            fontSize: '12px',
                            fontFamily: 'var(--font-sans)',
                        }}
                        cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '5 5' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={3}
                        dot={{ fill: color, r: 5 }}
                        activeDot={{ r: 7, fill: color }}
                        animationDuration={1500}
                        animationEasing="ease-in-out"
                    />
                </RechartsLine>
            </ResponsiveContainer>
        </div>
    );
}
