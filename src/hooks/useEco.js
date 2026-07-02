import { useContext } from 'react';
import { EcoRabatContext } from '../context/EcoRabatContext';

export function useEco() {
  const ctx = useContext(EcoRabatContext);
  if (!ctx) throw new Error('useEco must be used within EcoProvider');
  return ctx;
}
