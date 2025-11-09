'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface MessageResponse {
  message: string
  japaneseMessage: string
}

export default function Home() {
  const [data, setData] = useState<MessageResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/bff/message')
      if (!response.ok) {
        throw new Error('APIリクエストに失敗しました')
      }
      const result: MessageResponse = await response.json()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>BFF Application</h1>
        <p className={styles.description}>
          Spring Boot バックエンドと Next.js フロントエンドの統合
        </p>

        <div className={styles.card}>
          {loading && <p className={styles.loading}>読み込み中...</p>}
          {error && (
            <div className={styles.error}>
              <p>エラー: {error}</p>
              <button onClick={fetchData} className={styles.button}>
                再試行
              </button>
            </div>
          )}
          {data && !loading && !error && (
            <div className={styles.success}>
              <h2>バックエンドからのレスポンス</h2>
              <p className={styles.message}>{data.message}</p>
              <p className={styles.message}>{data.japaneseMessage}</p>
              <button onClick={fetchData} className={styles.button}>
                更新
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

