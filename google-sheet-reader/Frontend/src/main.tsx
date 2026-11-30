/**
 * @file main.tsx
 * @author 배민경
 * @created 2026-11-18
 * @updated 2026-11-30
 * @description
 * React 앱 진입점 (전역 CSS 불러오기, App 컴포넌트 렌더링)
 *
 * @history
 * 20261130 추가: 파일 헤더 주석
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './CSS/index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
