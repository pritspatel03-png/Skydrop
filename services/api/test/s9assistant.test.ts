import { describe, expect, it } from 'vitest';
import { isEmergency } from '../src/services/assistant.js';

describe('S9-FE-03 the assistant never answers an emergency', () => {
  it('spots emergencies and leaves ordinary shopping alone', () => {
    for (const text of ['my father is not breathing', 'call an ambulance', 'I think it is a heart attack', 'SOS', 'she has chest pain', 'he stopped breathing', 'grandpa is not waking up']) expect([text, isEmergency(text)]).toEqual([text, true]);
    for (const text of ['add two bandages', 'where is my order', 'a sosmed charger', 'breathing strips please']) expect([text, isEmergency(text)]).toEqual([text, false]);
  });
});
