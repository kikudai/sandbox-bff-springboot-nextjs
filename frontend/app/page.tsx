'use client'

import { useState } from 'react'
import styles from './page.module.css'

interface MessageResponse {
  message: string
  japaneseMessage: string
}

interface ApiResult {
  data: MessageResponse | null
  loading: boolean
  error: string | null
  responseTime: number | null
}

export default function Home() {
  const [bffResult, setBffResult] = useState<ApiResult>({
    data: null,
    loading: false,
    error: null,
    responseTime: null,
  })

  const [directResult, setDirectResult] = useState<ApiResult>({
    data: null,
    loading: false,
    error: null,
    responseTime: null,
  })

  const fetchViaBff = async () => {
    setBffResult((prev: ApiResult) => ({ ...prev, loading: true, error: null }))
    const startTime = Date.now()
    
    try {
      const response = await fetch('/api/bff/message')
      const responseTime = Date.now() - startTime
      
      if (!response.ok) {
        throw new Error(`APIリクエストに失敗しました: ${response.status}`)
      }
      const result: MessageResponse = await response.json()
      setBffResult({
        data: result,
        loading: false,
        error: null,
        responseTime,
      })
    } catch (err) {
      const responseTime = Date.now() - startTime
      setBffResult({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : 'エラーが発生しました',
        responseTime,
      })
    }
  }

  const fetchDirect = async () => {
    setDirectResult((prev: ApiResult) => ({ ...prev, loading: true, error: null }))
    const startTime = Date.now()
    
    try {
      // 直接バックエンドAPIを呼び出し
      const backendUrl = 'http://localhost:8082'
      const response = await fetch(`${backendUrl}/api/message`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const responseTime = Date.now() - startTime
      
      if (!response.ok) {
        throw new Error(`APIリクエストに失敗しました: ${response.status}`)
      }
      const result: MessageResponse = await response.json()
      setDirectResult({
        data: result,
        loading: false,
        error: null,
        responseTime,
      })
    } catch (err) {
      const responseTime = Date.now() - startTime
      setDirectResult({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : 'エラーが発生しました',
        responseTime,
      })
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>BFF Application</h1>
        <p className={styles.description}>
          BFF経由と直接呼び出しの比較
        </p>

        <div className={styles.comparison}>
          {/* BFF経由のセクション */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>BFF経由</h2>
              <span className={styles.badge}>推奨</span>
            </div>
            <p className={styles.cardDescription}>
              フロントエンド → Next.js BFF → バックエンド
            </p>
            <p className={styles.endpoint}>
              <strong>エンドポイント:</strong> <code>/api/bff/message</code>
            </p>

            {bffResult.loading && (
              <p className={styles.loading}>読み込み中...</p>
            )}
            {bffResult.error && (
              <div className={styles.error}>
                <p>エラー: {bffResult.error}</p>
                <button onClick={fetchViaBff} className={styles.button}>
                  再試行
                </button>
              </div>
            )}
            {bffResult.data && !bffResult.loading && !bffResult.error && (
              <div className={styles.success}>
                <div className={styles.responseInfo}>
                  <span className={styles.responseTime}>
                    レスポンス時間: {bffResult.responseTime}ms
                  </span>
                </div>
                <p className={styles.message}>{bffResult.data.message}</p>
                <p className={styles.message}>{bffResult.data.japaneseMessage}</p>
                <button onClick={fetchViaBff} className={styles.button}>
                  更新
                </button>
              </div>
            )}
            {!bffResult.data && !bffResult.loading && !bffResult.error && (
              <button onClick={fetchViaBff} className={styles.button}>
                リクエスト送信
              </button>
            )}
          </div>

          {/* 直接呼び出しのセクション */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>直接呼び出し</h2>
              <span className={styles.badgeWarning}>非推奨</span>
            </div>
            <p className={styles.cardDescription}>
              フロントエンド → バックエンド（直接）
            </p>
            <p className={styles.endpoint}>
              <strong>エンドポイント:</strong> <code>http://localhost:8082/api/message</code>
            </p>

            {directResult.loading && (
              <p className={styles.loading}>読み込み中...</p>
            )}
            {directResult.error && (
              <div className={styles.error}>
                <p>エラー: {directResult.error}</p>
                <button onClick={fetchDirect} className={styles.button}>
                  再試行
                </button>
              </div>
            )}
            {directResult.data && !directResult.loading && !directResult.error && (
              <div className={styles.success}>
                <div className={styles.responseInfo}>
                  <span className={styles.responseTime}>
                    レスポンス時間: {directResult.responseTime}ms
                  </span>
                </div>
                <p className={styles.message}>{directResult.data.message}</p>
                <p className={styles.message}>{directResult.data.japaneseMessage}</p>
                <button onClick={fetchDirect} className={styles.button}>
                  更新
                </button>
              </div>
            )}
            {!directResult.data && !directResult.loading && !directResult.error && (
              <button onClick={fetchDirect} className={styles.button}>
                リクエスト送信
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

