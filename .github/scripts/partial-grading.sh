#!/bin/bash

# Script de calificación parcial para GitHub Classroom
# Calcula puntos proporcionales basados en tests aprobados

TEST_FILE=$1
MAX_SCORE=$2

# Ejecutar Jest y capturar resultado JSON
RESULT=$(npx jest "$TEST_FILE" --json --silent 2>/dev/null)

# Extraer número de tests pasados y totales
PASSED=$(echo "$RESULT" | jq -r '.numPassedTests // 0')
TOTAL=$(echo "$RESULT" | jq -r '.numTotalTests // 0')

# Calcular puntos proporcionales
if [ "$TOTAL" -eq 0 ]; then
    SCORE=0
else
    SCORE=$(echo "scale=2; ($PASSED / $TOTAL) * $MAX_SCORE" | bc)
fi

echo "Tests aprobados: $PASSED/$TOTAL"
echo "Puntuación: $SCORE/$MAX_SCORE"

# Salir con código 0 si pasó al menos un test (para que GitHub Actions no falle)
if [ "$PASSED" -gt 0 ]; then
    exit 0
else
    exit 1
fi
