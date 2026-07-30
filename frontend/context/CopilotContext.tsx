"use client";

import { createContext, useContext, useState } from "react";

type CopilotContextType = {
  prompt: string;
  setPrompt: (prompt: string) => void;
};

const CopilotContext =
  createContext<CopilotContextType | null>(null);

export function CopilotProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prompt, setPrompt] = useState("");

  return (
    <CopilotContext.Provider
      value={{
        prompt,
        setPrompt,
      }}
    >
      {children}
    </CopilotContext.Provider>
  );
}

export function useCopilot() {
  const context = useContext(CopilotContext);

  if (!context) {
    throw new Error(
      "useCopilot must be used inside CopilotProvider"
    );
  }

  return context;
}