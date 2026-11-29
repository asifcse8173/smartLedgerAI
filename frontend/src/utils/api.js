const API_BASE = import.meta.env.VITE_API_BASE || '/api'

class ApiClient {
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`
    const { headers: requestHeaders = {}, ...requestOptions } = options
    const isFormData = typeof FormData !== 'undefined' && requestOptions.body instanceof FormData
    const headers = {
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...requestHeaders,
    }

    if (isFormData) {
      delete headers['Content-Type']
      delete headers['content-type']
    }

    const config = {
      ...requestOptions,
      headers,
    }

    if (config.body && typeof config.body === 'object' && !isFormData) {
      config.body = JSON.stringify(config.body)
    }

    try {
      const response = await fetch(url, config)
      const responseText = await response.text()
      let data = null

      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText)
        } catch {
          throw new Error(`Server returned invalid JSON (HTTP ${response.status}).`)
        }
      }

      if (!response.ok) {
        throw new Error(data?.message || `HTTP error! status: ${response.status}`)
      }

      return { data }
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please check if the backend is running.')
      }
      throw error
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' })
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, { method: 'POST', body, ...options })
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body })
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' })
  }
}

export const api = new ApiClient()