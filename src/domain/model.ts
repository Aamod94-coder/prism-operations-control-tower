export interface Project { id: string; total: number; completed: number; due: string; skill: string; budget: number; spent: number; targetDefect: number }
export interface Worker { id: string; skills: string[]; rate: number; hourlyCost: number; available: boolean }
export interface Allocation { workerId: string; projectId: string }
export interface Quality { projectId: string; inspected: number; defective: number }
export interface Portfolio { reference: string; projects: Project[]; workers: Worker[]; allocations: Allocation[]; quality: Quality[]; revision: number; history: Decision[] }
export interface Scenario { id: string; revision: number; donor: string; recipient: string; workerIds: string[] }
export interface Decision { scenario: Scenario; outcome: 'approved' | 'discarded'; at: string; impact?: { beforeDelay: number | null; afterDelay: number | null; beforeSpend: number | null; afterSpend: number | null } }
