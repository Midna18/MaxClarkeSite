import { useState } from 'react';
import './tabSet.css';

type Tab = {
    label: string;
    content: React.ReactNode;
};

type TabbedWidgetProps = {
    tabs: Tab[];
};

export function TabbedWidget({ tabs }: TabbedWidgetProps) {
    const [active, setActive] = useState(0);

    if (tabs.length === 0) return null;

    return (
        <div className="tabbed-widget">
            <div className="tabbed-widget-bar" role="tablist">
                {tabs.map((tab, i) => (
                    <button
                        key={i}
                        role="tab"
                        aria-selected={active === i}
                        className={`tabbed-widget-btn ${active === i ? 'active' : ''}`}
                        onClick={() => setActive(i)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            <div className="tabbed-widget-content" role="tabpanel">
                {tabs[active].content}
            </div>
        </div>
    );
}

export default TabbedWidget;