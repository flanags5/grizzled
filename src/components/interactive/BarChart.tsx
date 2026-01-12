'use client';

import { BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface BarChartProps {
    data: number[];
    labels: string[];
    title?: string;
    color?: string;
    height?: number;
}

export default function BarChart({
    data,
    labels,
    title,
    color = '#00D4FF',
    height = 300,
}: BarChartProps) {
    // Transform data for Recharts format
    const chartData = data.map((value, index) => ({
        name: labels[index],
        value,
    }));

    return (
        <div className="interactive-component">
            {title && <h4 className="component-title">{title}</h4>}
            <ResponsiveContainer width="100%" height={height}>
                <RechartsBar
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
                        cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                    />
                    <Bar
                        dataKey="value"
                        fill={color}
                        radius={[4, 4, 0, 0]}
                        animationDuration={1500}
                        animationEasing="ease-in-out"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={color} opacity={0.8 + (index * 0.04)} />
                        ))}
                    </Bar>
                </RechartsBar>
            </ResponsiveContainer>
        </div>
    );
}
