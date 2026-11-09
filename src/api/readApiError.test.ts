import axios, { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { FRIENDLY_ERROR, FRIENDLY_TIMEOUT } from '../labels'
import { readApiError } from './donationApi'

describe('readApiError', () => {
  it('respeta el error del API', () => {
    const error = new AxiosError('Request failed')
    error.response = {
      data: { error: 'La bodega no responde' },
      status: 502,
      statusText: 'Bad Gateway',
      headers: {},
      config: { headers: axios.AxiosHeaders.from({}) },
    }
    expect(readApiError(error)).toBe('La bodega no responde')
  })

  it('oculta Network Error sin respuesta', () => {
    const error = new AxiosError('Network Error')
    error.code = 'ERR_NETWORK'
    expect(readApiError(error)).toBe(FRIENDLY_ERROR)
  })

  it('muestra timeout amable', () => {
    const error = new AxiosError('timeout of 10000ms exceeded')
    error.code = 'ECONNABORTED'
    expect(readApiError(error)).toBe(FRIENDLY_TIMEOUT)
  })

  it('usa el fallback amable para errores genéricos', () => {
    expect(readApiError(new Error('something broke'))).toBe(FRIENDLY_ERROR)
    expect(readApiError('boom')).toBe(FRIENDLY_ERROR)
  })
})
