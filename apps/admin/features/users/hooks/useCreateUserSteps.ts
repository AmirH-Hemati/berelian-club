import { useState } from "react";

export function useCreateUserSteps(initialStep = 1) {
  const [currentStep, setCurrentStep] = useState(initialStep);

  const nextStep = () => {
    setCurrentStep((step) => step + 1);
  };

  const previousStep = () => {
    setCurrentStep((step) => Math.max(1, step - 1));
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
  };

  return {
    currentStep,
    nextStep,
    previousStep,
    goToStep,
    
  };
}
