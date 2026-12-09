"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/** Gedeelde status van de productpagina: welke foto actief is. */
const Ctx = createContext<{ active: number; setActive: (i: number) => void }>({ active: 0, setActive: () => {} });

export function ProductViewProvider({ children, initial = 0 }: { children: ReactNode; initial?: number }) {
  const [active, setActive] = useState(initial);
  return <Ctx.Provider value={{ active, setActive }}>{children}</Ctx.Provider>;
}

export const useProductView = () => useContext(Ctx);
