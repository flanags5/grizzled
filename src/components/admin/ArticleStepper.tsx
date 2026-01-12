'use client';

import styles from './ArticleStepper.module.css';
import { Check } from 'lucide-react';

interface ArticleStepperProps {
    currentStep: number;
    onStepClick: (step: number) => void;
    maxStepReached: number;
}

const steps = [
    { number: 1, label: 'Name' },
    { number: 2, label: 'Write' },
    { number: 3, label: 'Settings' },
    { number: 4, label: 'Review' },
];

export default function ArticleStepper({ currentStep, onStepClick, maxStepReached }: ArticleStepperProps) {
    return (
        <div className={styles.stepper}>
            {steps.map((step) => {
                const isActive = step.number === currentStep;
                const isCompleted = step.number < currentStep;
                const isClickable = step.number <= maxStepReached;

                return (
                    <button
                        key={step.number}
                        className={`${styles.step} ${isActive ? styles.active : ''} ${isCompleted ? styles.completed : ''} ${!isClickable ? styles.disabled : ''}`}
                        onClick={() => isClickable && onStepClick(step.number)}
                        disabled={!isClickable}
                    >
                        <div className={styles.circle}>
                            {isCompleted ? <Check size={14} /> : step.number}
                        </div>
                        <span className={styles.label}>{step.label}</span>
                        {step.number < steps.length && <div className={styles.line} />}
                    </button>
                );
            })}
        </div>
    );
}
