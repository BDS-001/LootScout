import { ModifierConfig } from '../shared/types';
import {
	ModifierConstraints,
	MAX_EFFECT_SHIFT,
	PLAYTIME_CONSTRAINTS,
	REVIEW_CONSTRAINTS,
} from '../constants/modifierConstraints';

type ModifierKey = 'criticalBonus' | 'bonus' | 'penalty' | 'criticalPenalty';
type ModifierField = 'threshold' | 'effect';

interface ValidationIssue {
	message: string;
	fields: Array<{ key: ModifierKey; field: ModifierField }>;
}

const MODIFIER_ORDER: ModifierKey[] = ['criticalBonus', 'bonus', 'penalty', 'criticalPenalty'];

const POSITIVE_EFFECT_KEYS: Set<ModifierKey> = new Set(['criticalBonus', 'bonus']);

const MODIFIER_LABELS: Record<ModifierKey, string> = {
	criticalBonus: 'Critical Bonus',
	bonus: 'Bonus',
	penalty: 'Penalty',
	criticalPenalty: 'Critical Penalty',
};

function hasExpectedEffectDirection(key: ModifierKey, effect: number): boolean {
	if (POSITIVE_EFFECT_KEYS.has(key)) {
		return effect > 0;
	}

	return effect < 0;
}

function isEffectWithinRange(effect: number): boolean {
	return Math.abs(effect) <= MAX_EFFECT_SHIFT;
}

function getActiveModifiersInOrder(config: ModifierConfig) {
	return MODIFIER_ORDER.map((key) => ({ key, modifier: config[key] })).filter(
		({ modifier }) => modifier.active
	);
}

function validateModifiers(config: ModifierConfig, constraints: ModifierConstraints): boolean {
	return getValidationErrors(config, constraints).length === 0;
}

type ActiveModifier = ReturnType<typeof getActiveModifiersInOrder>[number];

function getSingleModifierIssues(
	{ key, modifier }: ActiveModifier,
	constraints: ModifierConstraints
): ValidationIssue[] {
	const { threshold, effect } = modifier;
	const label = MODIFIER_LABELS[key];
	const issues: ValidationIssue[] = [];

	if (threshold < constraints.threshold.min || threshold > constraints.threshold.max) {
		issues.push({
			message: `${label} threshold must be between ${constraints.threshold.min} and ${constraints.threshold.max}`,
			fields: [{ key, field: 'threshold' }],
		});
	}

	if (!hasExpectedEffectDirection(key, effect)) {
		const direction = POSITIVE_EFFECT_KEYS.has(key) ? 'positive' : 'negative';
		issues.push({
			message: `${label} effect must be ${direction}`,
			fields: [{ key, field: 'effect' }],
		});
	}

	if (!isEffectWithinRange(effect)) {
		issues.push({
			message: `${label} effect must be between -${MAX_EFFECT_SHIFT} and +${MAX_EFFECT_SHIFT}`,
			fields: [{ key, field: 'effect' }],
		});
	}

	return issues;
}

function getOrderingIssues(
	prev: ActiveModifier,
	current: ActiveModifier,
	constraints: ModifierConstraints
): ValidationIssue[] {
	const prevLabel = MODIFIER_LABELS[prev.key];
	const label = MODIFIER_LABELS[current.key];
	const issues: ValidationIssue[] = [];

	if (prev.modifier.threshold - current.modifier.threshold < constraints.threshold.step) {
		issues.push({
			message: `${prevLabel} threshold must be higher than ${label} threshold`,
			fields: [
				{ key: prev.key, field: 'threshold' },
				{ key: current.key, field: 'threshold' },
			],
		});
	}

	if (prev.modifier.effect - current.modifier.effect < constraints.effect.step) {
		issues.push({
			message: `${prevLabel} effect must be greater than ${label} effect`,
			fields: [
				{ key: prev.key, field: 'effect' },
				{ key: current.key, field: 'effect' },
			],
		});
	}

	return issues;
}

function getValidationIssues(
	config: ModifierConfig,
	constraints: ModifierConstraints
): ValidationIssue[] {
	const activeModifiers = getActiveModifiersInOrder(config);

	return activeModifiers.flatMap((current, i) => [
		...getSingleModifierIssues(current, constraints),
		...(i > 0 ? getOrderingIssues(activeModifiers[i - 1], current, constraints) : []),
	]);
}

function getValidationErrors(config: ModifierConfig, constraints: ModifierConstraints): string[] {
	return getValidationIssues(config, constraints).map((issue) => issue.message);
}

export interface RowIssues {
	messages: string[];
	threshold: boolean;
	effect: boolean;
}

export type SectionIssues = Partial<Record<ModifierKey, RowIssues>>;

/**
 * Validation problems grouped by the row they belong to. A message is shown under the last
 * row it involves (for ordering errors, the row being compared to the one above it).
 */
function getRowIssues(config: ModifierConfig, constraints: ModifierConstraints): SectionIssues {
	const rows: SectionIssues = {};
	const rowFor = (key: ModifierKey) =>
		(rows[key] ??= { messages: [], threshold: false, effect: false });

	for (const issue of getValidationIssues(config, constraints)) {
		rowFor(issue.fields[issue.fields.length - 1].key).messages.push(issue.message);
		for (const { key, field } of issue.fields) {
			rowFor(key)[field] = true;
		}
	}

	return rows;
}

export function validatePlaytimeModifiers(config: ModifierConfig): boolean {
	return validateModifiers(config, PLAYTIME_CONSTRAINTS);
}

export function getPlaytimeValidationErrors(config: ModifierConfig): string[] {
	return getValidationErrors(config, PLAYTIME_CONSTRAINTS);
}

export function getPlaytimeRowIssues(config: ModifierConfig) {
	return getRowIssues(config, PLAYTIME_CONSTRAINTS);
}

// Steam review_score scale (1-9):
// 1: Overwhelmingly Negative
// 2: Very Negative
// 3: Negative
// 4: Mostly Negative
// 5: Mixed
// 6: Mostly Positive
// 7: Positive
// 8: Very Positive
// 9: Overwhelmingly Positive
export function validateReviewModifiers(config: ModifierConfig): boolean {
	return validateModifiers(config, REVIEW_CONSTRAINTS);
}

export function getReviewValidationErrors(config: ModifierConfig): string[] {
	return getValidationErrors(config, REVIEW_CONSTRAINTS);
}

export function getReviewRowIssues(config: ModifierConfig) {
	return getRowIssues(config, REVIEW_CONSTRAINTS);
}
