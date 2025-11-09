import { NextResponse } from 'next/server'

interface MessageResponse {
  message: string
  japaneseMessage: string
}

export async function GET() {
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://backend:8080'
    const apiUrl = `${backendUrl}/api/message`
    
    console.log('[BFF] Requesting backend API:', apiUrl)
    const requestStartTime = Date.now()
    
    const response = await fetch(apiUrl, {
      cache: 'no-store',
    })

    const requestDuration = Date.now() - requestStartTime
    console.log(`[BFF] Backend API response status: ${response.status} (${requestDuration}ms)`)

    if (!response.ok) {
      throw new Error(`Backend API error: ${response.status}`)
    }

    const data: MessageResponse = await response.json()
    console.log('[BFF] Backend API response data:', JSON.stringify(data))
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('[BFF] Error:', error)
    return NextResponse.json(
      {
        message: 'Error fetching data from backend',
        japaneseMessage: 'バックエンドからのデータ取得に失敗しました',
      },
      { status: 500 }
    )
  }
}

