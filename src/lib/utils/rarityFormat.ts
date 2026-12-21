export function formatModifier(bonus: number): string {
	return `${bonus >= 0 ? '+' : ''}${bonus} tier${Math.abs(bonus) === 1 ? '' : 's'}`;
}

export function getModifierClass(bonus: number): string {
	if (bonus < 0) return 'modifier-negative';
	if (bonus > 0) return 'modifier-positive';
	return 'modifier-neutral';
}

export function getRarityClass(rarityName: string): string {
	return `rarity-${rarityName.toLowerCase()}`;
}
