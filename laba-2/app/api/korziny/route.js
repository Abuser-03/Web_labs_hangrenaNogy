import { NextResponse } from 'next/server'
import { poluchitKorziny } from '@/lib/korziny'

export async function GET(request) {
  const { searchParams } = new URL(request.url)

  const syryeLimit = Number(searchParams.get('limit') || 6)
  const syryeSkip = Number(searchParams.get('skip') || 0)
  const syrojUserId = searchParams.get('userId') || ''

  const limit = Number.isFinite(syryeLimit)
    ? Math.min(Math.max(Math.trunc(syryeLimit), 1), 50)
    : 6
  const skip = Number.isFinite(syryeSkip)
    ? Math.max(Math.trunc(syryeSkip), 0)
    : 0
  const userId = /^\d+$/.test(syrojUserId) ? syrojUserId : ''

  try {
    const dannye = await poluchitKorziny({ limit, skip, userId })
    return NextResponse.json(dannye)
  } catch {
    return NextResponse.json(
      { message: 'Не удалось загрузить корзины' },
      { status: 500 },
    )
  }
}
