import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AmbientBackdrop from './components/AmbientBackdrop';
import Step1Welcome from './components/Step1Welcome';
import Step2MindGame from './components/Step2MindGame';
import Step3Celebration from './components/Step3Celebration';
import Step5AudioPrayer from './components/Step5AudioPrayer';
import Step6LoveLetter from './components/Step6LoveLetter';
import Step6Finale from './components/Step6Finale';
import { loadPipelineState, savePipelineState } from './utils/storage';
import { audioManager } from './utils/audioManager';

const Step4VRWorld = lazy(() => import('./components/Step4VRWorld'));

export default function App() {
  const [pipeline, setPipeline] = useState(() => loadPipelineState());

  useEffect(() => {
    savePipelineState(pipeline);
  }, [pipeline]);

  const advanceToStep = (nextStep) => {
    setPipeline((prev) => {
      const unlocked = Math.max(prev.unlockedStep, nextStep);
      const completed = prev.completed || nextStep >= 7;
      return {
        ...prev,
        unlockedStep: completed ? 7 : unlocked,
        currentStep: nextStep,
        completed,
      };
    });
  };

  const jumpInKeepForever = (targetStep) => {
    if (!pipeline.completed) return;
    if (targetStep !== 3 && targetStep !== 4) {
      audioManager.fadeBirthdaySong(0, 0.5, true);
    }
    setPipeline((prev) => ({
      ...prev,
      currentStep: targetStep,
    }));
  };

  const returnToKeepForever = () => {
    audioManager.stopAll();
    setPipeline((prev) => ({
      ...prev,
      currentStep: 7,
    }));
  };

  const handleRevealPromise = (promiseId) => {
    setPipeline((prev) => {
      if (prev.revealedPromises.includes(promiseId)) return prev;
      return {
        ...prev,
        revealedPromises: [...prev.revealedPromises, promiseId],
      };
    });
  };

  const step = pipeline.currentStep;

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#080716] text-[#FAF6F0]">
      {step !== 4 && <AmbientBackdrop warm={step === 5} />}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <Step1Welcome key="step-1" onUnlockNext={() => advanceToStep(2)} />
        )}

        {step === 2 && (
          <Step2MindGame
            key="step-2"
            onUnlockCelebration={() => advanceToStep(3)}
            keepForeverMode={pipeline.completed}
            onReturnKeepForever={returnToKeepForever}
          />
        )}

        {step === 3 && (
          <Step3Celebration
            key="step-3"
            onEnterWorld={() => advanceToStep(4)}
            keepForeverMode={pipeline.completed}
            onReturnKeepForever={returnToKeepForever}
          />
        )}

        {step === 4 && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#060414] text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#F4C464]/30 border-t-[#F4C464]" />
                <p className="mt-4 font-display text-xl text-[#FAF6F0]">
                  Opening Your Starry World...
                </p>
              </div>
            }
          >
            <Step4VRWorld
              key="step-4"
              onUnlockPrayer={() => advanceToStep(5)}
              keepForeverMode={pipeline.completed}
              onReturnKeepForever={returnToKeepForever}
            />
          </Suspense>
        )}

        {step === 5 && (
          <Step5AudioPrayer
            key="step-5"
            onUnlockFinale={() => advanceToStep(6)}
            keepForeverMode={pipeline.completed}
            onReturnKeepForever={returnToKeepForever}
          />
        )}

        {step === 6 && (
          <Step6LoveLetter
            key="step-6"
            onUnlockFinale={() => advanceToStep(7)}
            keepForeverMode={pipeline.completed}
            onReturnKeepForever={returnToKeepForever}
          />
        )}

        {step === 7 && (
          <Step6Finale
            key="step-7"
            revealedPromises={pipeline.revealedPromises}
            onRevealPromise={handleRevealPromise}
            onJumpToStep={jumpInKeepForever}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
