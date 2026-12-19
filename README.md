# HolaChino · 西语通 — Aprende Español (A0 → B1)

Aplicación web interactiva de español de España (`es-ES`) diseñada específicamente para hablantes de chino simplificado (`简体中文`), desde principiante total (`A0`) hasta nivel cotidiano independiente (`B1`).

专为中文母语者打造的西班牙语系统学习网站（西班牙本土 `es-ES` 规范），覆盖 **A0 → A1 → A2 → B1** 完整路线图。

## Características principales / 核心功能

- **Plan de estudios ELE completo (MCER)**: 4 cursos (`A0`, `A1`, `A2`, `B1`), 12 unidades, 24 lecciones completas, ~195 palabras esenciales con IPA y guía fonética en chino, y notas culturales de España.
- **Enfoque contrastivo chino ↔ español**: Explicaciones claras de interferencias frecuentes (`ser/estar/hay`, género y concordancia, `gustar`, contraste de pasados, `por/para`, `aunque` sin `pero`, subjuntivo).
- **Voz y pronunciación nativa (gratis, sin API keys)**:
  - Síntesis de voz (`Web Speech API`) en `1.0x` y velocidad lenta `0.7x` en vocabulario, ejemplos y diálogos.
  - Reconocimiento de voz (`SpeechRecognition`) para ejercicios de repetición (*shadowing*) con evaluación palabra por palabra y respaldo de autoevaluación si el navegador no soporta micrófono.
- **8 tipos de ejercicios**: opción múltiple, comprensión auditiva, rellenar huecos (con barra de tildes `á é í ó ú ü ñ ¿ ¡`), ordenar frases, emparejar, dictado, completar diálogos y práctica oral.
- **Laboratorio de fonética**: alfabeto interactivo + 8 pares mínimos diseñados para sinohablantes (`r/rr`, `r/l`, `c-z/s`, `p-t-k / b-d-g`, `j-g/h`, `ñ/n`, acento prosódico, `b=v`).
- **Entrenador de verbos**: 14 verbos esenciales × 7 tiempos verbales (incluyendo `vosotros/as` de España).
- **Repaso espaciado (SRS SM-2)** + cuaderno de errores + racha diaria + XP.
- **Guardado local automático** (`localStorage`) + exportación/importación de copia de seguridad en JSON.

## Desarrollo local / 本地运行

```bash
npm install
npm run dev
```

## Pruebas y build / 测试与构建

```bash
npm run typecheck
npm test
npm run build
```

## Despliegue en producción / 自动部署

Incluye workflow de GitHub Actions (`.github/workflows/deploy.yml`) que verifica tipos, ejecuta las pruebas, compila con `VITE_BASE_PATH` automático y despliega directamente a **GitHub Pages**.
