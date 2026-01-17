#!/usr/bin/env node

/**
 * Test runner con calificación parcial para GitHub Classroom
 * Ejecuta tests de Jest y calcula puntos proporcionales
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuración de ejercicios
const EXERCISES = [
  {
    name: 'Ejercicio 6 - Metadatos',
    testFile: 'tests/ejercicio/6-metadatos.test.js',
    maxScore: 45
  },
  {
    name: 'Ejercicio 7 - Metadatos y Favicon',
    testFile: 'tests/ejercicio/7-metadatos-favicon.test.js',
    maxScore: 55
  }
];

/**
 * Ejecuta un ejercicio y calcula su puntuación
 */
function runExercise(exercise) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📝 ${exercise.name}`);
  console.log(`${'='.repeat(60)}\n`);

  try {
    // Ejecutar Jest con salida JSON
    const result = execSync(
      `npx jest ${exercise.testFile} --json`,
      { encoding: 'utf8' }
    );

    const data = JSON.parse(result);
    const passed = data.numPassedTests || 0;
    const total = data.numTotalTests || 0;
    
    // Calcular puntuación proporcional
    const score = total > 0 ? ((passed / total) * exercise.maxScore).toFixed(2) : 0;
    const percentage = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

    console.log(`✅ Tests aprobados: ${passed}/${total} (${percentage}%)`);
    console.log(`📊 Puntuación: ${score}/${exercise.maxScore} puntos`);

    return {
      name: exercise.name,
      passed,
      total,
      score: parseFloat(score),
      maxScore: exercise.maxScore,
      success: passed === total
    };

  } catch (error) {
    // Jest falla cuando hay tests que no pasan
    try {
      const errorOutput = error.stdout || error.stderr || '';
      const data = JSON.parse(errorOutput);
      const passed = data.numPassedTests || 0;
      const total = data.numTotalTests || 0;
      
      const score = total > 0 ? ((passed / total) * exercise.maxScore).toFixed(2) : 0;
      const percentage = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

      console.log(`⚠️  Tests aprobados: ${passed}/${total} (${percentage}%)`);
      console.log(`📊 Puntuación: ${score}/${exercise.maxScore} puntos`);

      return {
        name: exercise.name,
        passed,
        total,
        score: parseFloat(score),
        maxScore: exercise.maxScore,
        success: false
      };
    } catch (parseError) {
      console.log(`❌ Error ejecutando tests: ${error.message}`);
      return {
        name: exercise.name,
        passed: 0,
        total: 0,
        score: 0,
        maxScore: exercise.maxScore,
        success: false,
        error: error.message
      };
    }
  }
}

/**
 * Función principal
 */
function main() {
  console.log('\n🎓 SISTEMA DE CALIFICACIÓN PARCIAL');
  console.log(`${'='.repeat(60)}\n`);

  const results = EXERCISES.map(exercise => runExercise(exercise));

  // Calcular totales
  const totalPassed = results.reduce((sum, r) => sum + r.passed, 0);
  const totalTests = results.reduce((sum, r) => sum + r.total, 0);
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const totalMaxScore = results.reduce((sum, r) => sum + r.maxScore, 0);
  const allSuccess = results.every(r => r.success);

  // Mostrar resumen
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📈 RESUMEN FINAL`);
  console.log(`${'='.repeat(60)}\n`);

  results.forEach(result => {
    const status = result.success ? '✅' : '⚠️';
    console.log(`${status} ${result.name}: ${result.score}/${result.maxScore} pts (${result.passed}/${result.total} tests)`);
  });

  console.log(`\n${'─'.repeat(60)}`);
  console.log(`🏆 PUNTUACIÓN TOTAL: ${totalScore.toFixed(2)}/${totalMaxScore} puntos`);
  console.log(`📊 Tests totales: ${totalPassed}/${totalTests} aprobados`);
  console.log(`${'─'.repeat(60)}\n`);

  // Guardar resultados en archivo JSON para GitHub Actions
  const outputPath = path.join(process.cwd(), 'test-results.json');
  fs.writeFileSync(outputPath, JSON.stringify({
    exercises: results,
    summary: {
      totalPassed,
      totalTests,
      totalScore: parseFloat(totalScore.toFixed(2)),
      totalMaxScore,
      percentage: parseFloat(((totalScore / totalMaxScore) * 100).toFixed(2))
    }
  }, null, 2));

  console.log(`💾 Resultados guardados en: ${outputPath}\n`);

  // Salir con código 0 solo si todos los tests pasan
  process.exit(allSuccess ? 0 : 1);
}

// Ejecutar si se llama directamente
if (require.main === module) {
  main();
}

module.exports = { runExercise, EXERCISES };
