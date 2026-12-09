import { headers } from 'next/headers'
import GraphicStorefront from '@/components/graphic-storefront'

const NIGERIA_COUNTRY_CODE = 'NG'

export default async function Page() {
  const country = (await headers()).get('x-vercel-ip-country')

  return <GraphicStorefront showUsd={country !== NIGERIA_COUNTRY_CODE} />
}
