import { test, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { parse } from '@babel/parser'
import babelTraverse from '@babel/traverse'

// Une variable oubliée ne casse ni la compilation ni les autres tests : la page plante seulement à l'écran.
const traverse = babelTraverse.default || babelTraverse
const RACINE = new URL('../src/', import.meta.url)
const connus = new Set([...Object.getOwnPropertyNames(globalThis), ...'window document navigator localStorage sessionStorage location history self caches indexedDB Notification Image Audio FileReader DOMParser XMLSerializer HTMLElement Element Node MediaRecorder SpeechSynthesisUtterance speechSynthesis SpeechRecognition webkitSpeechRecognition AudioContext webkitAudioContext OffscreenCanvas createImageBitmap ResizeObserver IntersectionObserver MutationObserver CSS getComputedStyle matchMedia requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback alert confirm prompt open scrollTo addEventListener removeEventListener dispatchEvent PushManager ServiceWorkerRegistration screen innerWidth innerHeight devicePixelRatio visualViewport Path2D NodeFilter HTMLCanvasElement HTMLInputElement HTMLTextAreaElement HTMLButtonElement KeyboardEvent MouseEvent CustomEvent PopStateEvent StorageEvent InputEvent clients skipWaiting registration arguments undefined'.split(' ')])

test('aucune variable utilisée sans être définie', () => {
  const fautes = []
  for (const f of readdirSync(RACINE, { recursive: true }).map(String).filter((x) => /\.jsx?$/.test(x))) {
    const ast = parse(readFileSync(new URL(f, RACINE), 'utf8'), { sourceType: 'module', plugins: ['jsx'] })
    traverse(ast, { Program(p) { for (const [nom, n] of Object.entries(p.scope.globals)) if (!connus.has(nom) && !/^__\w+__$/.test(nom) && !(n.type === 'JSXIdentifier' && /^[a-z]/.test(nom))) fautes.push(`${f}:${n.loc.start.line} ${nom}`) } })
  }
  expect(fautes).toEqual([])
})
