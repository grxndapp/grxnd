export function calculateLevel(score: number) {
   let currentLevel = 1;
   let remainingPoints = Math.max(0, score);

   while (true) {
      const pointsRequired = Math.min(
         Math.ceil(currentLevel / 10) * 500,
         2500
      );

      if (remainingPoints < pointsRequired) {
         return {
         currentLevel,
         nextLevel: currentLevel + 1,
         pointsTillNextLevel: pointsRequired - remainingPoints,
         pointsRequired,
         currentLevelPoints: remainingPoints,
         progress: (remainingPoints / pointsRequired) * 100,
         };
      }

      remainingPoints -= pointsRequired;
      currentLevel++;
   }
}