import { QUESTIONS } from "./questionBank.js";
import { generateDynamicQuestions } from "./questionGenerators.js";

export const STATIC_QUESTIONS = QUESTIONS;
export const GENERATED_QUESTIONS = generateDynamicQuestions();
export const ALL_QUESTIONS = Object.freeze([...STATIC_QUESTIONS, ...GENERATED_QUESTIONS]);

