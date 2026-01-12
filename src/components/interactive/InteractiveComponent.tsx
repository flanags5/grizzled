'use client';

import LineChart from './LineChart';
import BarChart from './BarChart';

interface InteractiveComponentProps {
    type: string;
    props: any;
}

const COMPONENT_MAP: Record<string, React.ComponentType<any>> = {
    LineChart,
    BarChart,
};

export default function InteractiveComponent({ type, props }: InteractiveComponentProps) {
    const Component = COMPONENT_MAP[type];

    if (!Component) {
        return (
            <div style={{ padding: '20px', background: '#f4f4f4', borderRadius: '8px', margin: '20px 0' }}>
                <p style={{ color: '#888', margin: 0 }}>
                    Component type "{type}" not found
                </p>
            </div>
        );
    }

    return <Component {...props} />;
}
