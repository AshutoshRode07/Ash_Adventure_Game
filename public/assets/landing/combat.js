(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AshCombat = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SWORDS = {
    wooden: { key: 'wooden', name: 'Wooden Sword', damage: 5, price: 0, color: '#8B4513' },
    stone: { key: 'stone', name: 'Stone Sword', damage: 8, price: 50, color: '#808080' },
    iron: { key: 'iron', name: 'Iron Sword', damage: 12, price: 150, color: '#A0A0A0' },
    golden: { key: 'golden', name: 'Golden Sword', damage: 18, price: 300, color: '#FFD700' },
    diamond: { key: 'diamond', name: 'Diamond Sword', damage: 25, price: 600, color: '#00CED1' }
  };

  const ENEMIES = {
    slime: { key: 'slime', name: 'Slime', count: 8, hp: 30, damagePercent: 7, coins: 15 },
    wolf: { key: 'wolf', name: 'Wolf', count: 6, hp: 60, damagePercent: 7, coins: 30 },
    kong: { key: 'kong', name: 'Kong', count: 1, hp: 500, damagePercent: 25, coins: 500 }
  };

  function estimateAverageHits(hp, swordDamage) {
    if (typeof hp !== 'number' || typeof swordDamage !== 'number' || hp <= 0 || swordDamage <= 0) {
      throw new RangeError('HP and swordDamage must be positive numbers.');
    }
    return Math.ceil(hp / (0.75 * swordDamage));
  }

  function formatHits(hits) {
    return `about ${hits} ${hits === 1 ? 'hit' : 'hits'}`;
  }

  function getSwordBreakdown(swordKey) {
    const sword = SWORDS[swordKey] || SWORDS.wooden;
    const slimeHits = estimateAverageHits(ENEMIES.slime.hp, sword.damage);
    const wolfHits = estimateAverageHits(ENEMIES.wolf.hp, sword.damage);
    const kongHits = estimateAverageHits(ENEMIES.kong.hp, sword.damage);

    return {
      sword,
      slimeHits,
      wolfHits,
      kongHits,
      slimeText: formatHits(slimeHits),
      wolfText: formatHits(wolfHits),
      kongText: formatHits(kongHits),
      announcement: `${sword.name} (${sword.damage} damage) selected. Average hits: Slime ${formatHits(slimeHits)}, Wolf ${formatHits(wolfHits)}, Kong ${formatHits(kongHits)}.`
    };
  }

  return {
    SWORDS,
    ENEMIES,
    estimateAverageHits,
    formatHits,
    getSwordBreakdown
  };
});
