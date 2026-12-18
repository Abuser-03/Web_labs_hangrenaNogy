import { NextResponse } from 'next/server'
import { poluchitKorziny } from '@/lib/korziny'
import { shemaParametrovKorziny } from '@/lib/shemy'

export async function GET(request) {
  const { searchParams } = new URL(request.url)

  const proverka = shemaParametrovKorziny.safeParse({
    limit: searchParams.get('limit') ?? '6',
    skip: searchParams.get('skip') ?? '0',
    userId: searchParams.get('userId') || undefined,
  })

  if (!proverka.success) {
    const oshibki = {}

    for (const vopros of proverka.error.issues) {
      oshibki[String(vopros.path[0] ?? 'form')] = vopros.message
    }

    return NextResponse.json(
      { message: 'Некорректные параметры запроса', oshibki },
      { status: 400 },
    )
  }

  try {
    const dannye = await poluchitKorziny(proverka.data)
    return NextResponse.json(dannye)
  } catch {
    return NextResponse.json(
      { message: 'Не удалось загрузить корзины' },
      { status: 500 },
    )
  }
}
